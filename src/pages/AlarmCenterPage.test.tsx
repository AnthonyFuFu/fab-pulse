import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import type { Alarm } from '../features/alarms/types'
import { json, pageOf, renderApp, stubApi } from '../test/renderApp'
import { alarm, equipment } from '../test/samples'

function stubAlarms(initial: Alarm, rejection?: Response) {
  let current = initial
  const bodies: unknown[] = []
  const change = (changes: Partial<Alarm>) => (_url: URL, init?: RequestInit) => {
    bodies.push(JSON.parse(String(init?.body)))
    if (rejection) return rejection
    current = { ...current, ...changes }
    return json(current)
  }
  const requests = stubApi({
    'GET /api/v1/equipment': () => json(pageOf([equipment()])),
    'GET /api/v1/alarms': (url) => {
      const statuses = url.searchParams.get('status')?.split(',')
      return json(pageOf(!statuses || statuses.includes(current.status) ? [current] : []))
    },
    'POST /api/v1/alarms/7/acknowledge': change({
      status: 'ACKNOWLEDGED',
      acknowledgedBy: 'operator-01',
      acknowledgedAt: '2026-05-15T02:05:00Z',
    }),
    'POST /api/v1/alarms/7/resolve': change({ status: 'RESOLVED' }),
  })
  return { requests, bodies }
}

test('確認警報後變成處理中，再解除就從清單消失', async () => {
  const { requests, bodies } = stubAlarms(alarm())
  renderApp('/alarms')
  expect(await screen.findByText(/真空壓力低於門檻/)).toBeVisible()
  expect(requests).toContain('GET /api/v1/alarms?status=OPEN,ACKNOWLEDGED&page=0&size=20')

  await userEvent.click(screen.getByRole('button', { name: '確認 ETCH-01 設備停機' }))
  const dialog = screen.getByRole('dialog', { name: '確認警報' })
  await userEvent.type(within(dialog).getByLabelText('處理人員'), 'operator-01')
  await userEvent.click(within(dialog).getByRole('button', { name: '確認警報' }))

  expect(await screen.findByText('ETCH-01 設備停機：已確認，狀態改為處理中。')).toBeVisible()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

  await userEvent.click(await screen.findByRole('button', { name: '解除 ETCH-01 設備停機' }))
  expect(screen.getByLabelText('處理人員')).toHaveValue('operator-01')
  await userEvent.type(screen.getByLabelText('處理說明'), '已更換真空幫浦')
  await userEvent.click(screen.getByRole('button', { name: '解除警報' }))

  expect(await screen.findByText('目前沒有未解除的警報。')).toBeVisible()
  expect(bodies).toEqual([
    { acknowledgedBy: 'operator-01' },
    { resolvedBy: 'operator-01', resolutionNote: '已更換真空幫浦' },
  ])
})

test('後端拒絕時在對話框說明原因', async () => {
  stubAlarms(alarm({ status: 'ACKNOWLEDGED' }), json({ detail: '設備 ETCH-01 還沒恢復，不能解除警報。' }, 409))
  renderApp('/alarms')

  await userEvent.click(await screen.findByRole('button', { name: '解除 ETCH-01 設備停機' }))
  await userEvent.type(screen.getByLabelText('處理人員'), 'operator-01')
  await userEvent.type(screen.getByLabelText('處理說明'), '測試')
  await userEvent.click(screen.getByRole('button', { name: '解除警報' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('設備 ETCH-01 還沒恢復，不能解除警報。')
  await userEvent.click(screen.getByRole('button', { name: '取消' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('網站只開放查看時說明不能處理警報', async () => {
  stubAlarms(alarm(), new Response('Forbidden', { status: 403 }))
  renderApp('/alarms')

  await userEvent.click(await screen.findByRole('button', { name: '確認 ETCH-01 設備停機' }))
  await userEvent.type(screen.getByLabelText('處理人員'), 'operator-01')
  await userEvent.click(screen.getByRole('button', { name: '確認警報' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('目前的網路只能查看，不能處理警報、批次或借用設備。')
})

test('依設備、狀態、嚴重程度與日期篩選', async () => {
  const { requests } = stubAlarms(alarm())
  renderApp('/alarms?equipmentId=ETCH-01&severity=CRITICAL&from=2026-05-15&to=2026-05-15')
  await screen.findByText(/真空壓力低於門檻/)

  const from = new Date('2026-05-15T00:00:00').toISOString()
  const to = new Date('2026-05-16T00:00:00').toISOString()
  expect(requests).toContain(
    `GET /api/v1/alarms?equipmentId=ETCH-01&severity=CRITICAL&from=${from}&to=${to}&status=OPEN,ACKNOWLEDGED&page=0&size=20`,
  )

  await userEvent.selectOptions(screen.getByLabelText('處理狀態'), '已解除')
  expect(await screen.findByText('沒有符合條件的警報。')).toBeVisible()

  await userEvent.click(screen.getByRole('button', { name: '清除條件' }))
  await waitFor(() => expect(screen.getByLabelText('設備')).toHaveValue(''))
  expect(await screen.findByText(/真空壓力低於門檻/)).toBeVisible()
})
