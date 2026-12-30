import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { SystemStatusPage } from './SystemStatusPage'

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function health(db: string, mqtt: string) {
  return {
    status: db === 'UP' && mqtt === 'UP' ? 'UP' : 'DOWN',
    components: { db: { status: db }, mqtt: { status: mqtt } },
  }
}

function stubFetch() {
  const fetchMock = vi.fn<typeof fetch>()
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

test('等待回應時顯示檢查中', () => {
  stubFetch().mockReturnValue(new Promise(() => {}))
  render(<SystemStatusPage />)

  expect(screen.getAllByText('檢查中')).toHaveLength(3)
  expect(screen.getByRole('button', { name: '重新檢查' })).toBeDisabled()
})

test('所有服務都正常', async () => {
  stubFetch().mockResolvedValue(json(health('UP', 'UP')))
  render(<SystemStatusPage />)

  expect(await screen.findByText('所有服務都正常。')).toBeVisible()
  expect(screen.getAllByText('正常')).toHaveLength(3)
})

test('後端回 503 時仍能分辨是資料庫異常', async () => {
  stubFetch().mockResolvedValue(json(health('DOWN', 'UP'), 503))
  render(<SystemStatusPage />)

  expect(await screen.findByText(/後端連不上資料庫/)).toBeVisible()
  expect(screen.getAllByText('正常')).toHaveLength(2)
  expect(screen.getByText('無法連線')).toBeVisible()
})

test('資料庫與 MQTT 都異常時兩個原因都說明', async () => {
  stubFetch().mockResolvedValue(json(health('DOWN', 'DOWN'), 503))
  render(<SystemStatusPage />)

  expect(await screen.findByText(/後端連不上資料庫.*後端連不上 MQTT Broker/)).toBeVisible()
  expect(screen.getAllByText('無法連線')).toHaveLength(2)
})

test('代理伺服器回錯誤頁時視為連不上後端', async () => {
  stubFetch().mockResolvedValue(new Response('<html>502</html>', { status: 502 }))
  render(<SystemStatusPage />)

  expect(await screen.findByText(/連不上後端服務/)).toBeVisible()
  expect(screen.getAllByText('無法確認')).toHaveLength(2)
})

test('後端恢復後按重新檢查會更新畫面', async () => {
  stubFetch()
    .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    .mockResolvedValue(json(health('UP', 'UP')))
  render(<SystemStatusPage />)
  await screen.findByText(/連不上後端服務/)

  await userEvent.click(screen.getByRole('button', { name: '重新檢查' }))

  expect(await screen.findByText('所有服務都正常。')).toBeVisible()
})
