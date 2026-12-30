import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import type { Wip } from '../features/wip/queries'
import { json, renderApp, stubApi } from '../test/renderApp'

const WIP: Wip = {
  from: '2026-05-14T02:00:00Z',
  to: '2026-05-15T02:00:00Z',
  waiting: 3,
  processing: 2,
  onHold: 1,
  averageWip: 5.25,
  completedLots: 12,
  averageCycleSeconds: 5_400,
  averageProcessSeconds: 2_880,
  littleCycleSeconds: 37_800,
  release: { advised: false, bottleneckGroup: '濕式清洗', bottleneckWip: 4, limit: 3, reason: '瓶頸站「濕式清洗」有 4 批，超過上限 3 批，降下來之前不要投片。' },
  groups: [{ code: 'WET', name: '濕式清洗', equipmentTotal: 1, available: 0, waiting: 3, processing: 1, onHold: 0, utilization: 0.725 }],
  trend: [
    { time: '2026-05-14T02:00:00Z', lots: 4 },
    { time: '2026-05-15T02:00:00Z', lots: 6 },
  ],
}

test('顯示投片建議、週期與瓶頸站', async () => {
  const requests = stubApi({ 'GET /api/v1/wip': () => json(WIP) })
  renderApp('/wip')

  expect(await screen.findByText('暫停投片')).toBeVisible()
  expect(screen.getByText(/有 4 批，超過上限 3 批/)).toBeVisible()
  expect(screen.getByText('等待 3，加工 2，扣留 1')).toBeVisible()
  expect(screen.getByText(/推算的週期是 10 小時 30 分/)).toBeVisible()
  expect(screen.getByRole('row', { name: /濕式清洗\s*瓶頸站 0 台，共 1 台 3 批 1 批 0 批 72.5%/ })).toBeVisible()

  await userEvent.click(screen.getByRole('radio', { name: '最近 7 天' }))
  expect(requests.filter((request) => request.startsWith('GET /api/v1/wip'))).toHaveLength(2)
})

test('沒有完成的批次時不顯示推算的週期', async () => {
  stubApi({ 'GET /api/v1/wip': () => json({ ...WIP, completedLots: 0, averageCycleSeconds: null, averageProcessSeconds: null, littleCycleSeconds: null }) })
  renderApp('/wip')

  expect(await screen.findByText('沒有紀錄')).toBeVisible()
  expect(screen.queryByText(/推算的週期/)).not.toBeInTheDocument()
})
