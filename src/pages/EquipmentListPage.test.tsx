import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { json, pageOf, renderApp, stubApi } from '../test/renderApp'
import { equipment } from '../test/samples'

const DEVICES = [
  equipment({ unresolvedAlarmCount: 2, currentStatus: 'DOWN' }),
  equipment({ equipmentId: 'CMP-01', name: '化學機械研磨機 1 號', lastReceivedAt: null, currentStatus: 'UNKNOWN' }),
]

function stubEquipment() {
  return stubApi({
    'GET /api/v1/lines': () => json(['LINE-01', 'LINE-02']),
    'GET /api/v1/equipment': (url) => {
      const status = url.searchParams.get('status')
      return json(pageOf(DEVICES.filter((item) => !status || item.currentStatus === status)))
    },
  })
}

test('列出設備的狀態、回報時間與警報數', async () => {
  stubEquipment()
  renderApp('/equipment')

  const row = (await screen.findByRole('link', { name: 'ETCH-01' })).closest('tr')!
  expect(within(row).getByText('停機')).toBeVisible()
  expect(within(row).getByRole('link', { name: 'ETCH-01 有 2 筆未解除警報' })).toHaveAttribute(
    'href',
    '/alarms?equipmentId=ETCH-01',
  )
  expect(screen.getByText('尚未回報')).toBeVisible()
  expect(document.title).toBe('設備列表 | FabPulse')
})

test('選擇狀態後只顯示符合的設備', async () => {
  const requests = stubEquipment()
  renderApp('/equipment?page=3')
  await screen.findByRole('link', { name: 'CMP-01' })
  expect(requests).toContain('GET /api/v1/equipment?page=2&size=20')

  await userEvent.selectOptions(screen.getByLabelText('狀態'), '停機')

  await waitFor(() => expect(screen.queryByRole('link', { name: 'CMP-01' })).not.toBeInTheDocument())
  expect(screen.getByRole('link', { name: 'ETCH-01' })).toBeVisible()
  expect(requests).toContain('GET /api/v1/equipment?status=DOWN&page=0&size=20')
})

test('沒有符合的設備時可以清除條件', async () => {
  const requests = stubEquipment()
  renderApp('/equipment?status=IDLE')
  expect(await screen.findByText('沒有符合條件的設備。')).toBeVisible()

  await userEvent.click(screen.getByRole('button', { name: '清除條件' }))
  expect(await screen.findByRole('link', { name: 'ETCH-01' })).toBeVisible()

  await userEvent.type(screen.getByLabelText('搜尋代碼或名稱'), '研磨{Enter}')
  await waitFor(() => expect(requests).toContain('GET /api/v1/equipment?keyword=研磨&page=0&size=20'))
})

test('網址裡不存在的狀態會忽略', async () => {
  const requests = stubEquipment()
  renderApp('/equipment?status=BROKEN&page=abc')

  await screen.findByRole('link', { name: 'ETCH-01' })
  expect(requests).toContain('GET /api/v1/equipment?page=0&size=20')
})

test('載入中與失敗都有說明，重試後恢復', async () => {
  let healthy = false
  stubApi({
    'GET /api/v1/lines': () => json([]),
    'GET /api/v1/equipment': () =>
      healthy ? json(pageOf(DEVICES)) : new Response('<html>502</html>', { status: 502 }),
  })
  renderApp('/equipment')
  expect(screen.getByText('載入中')).toBeVisible()
  expect(await screen.findByRole('alert')).toHaveTextContent('後端暫時無法處理，請稍後再試。')

  healthy = true
  await userEvent.click(screen.getByRole('button', { name: '重試' }))

  expect(await screen.findByRole('link', { name: 'ETCH-01' })).toBeVisible()
})
