import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import type { Monitoring } from '../features/monitoring/queries'
import { json, renderApp, stubApi } from '../test/renderApp'

const MONITORING: Monitoring = {
  from: '2026-05-15T00:00:00Z',
  to: '2026-05-15T02:00:00Z',
  intervalSeconds: 3_600,
  equipment: [
    {
      equipmentId: 'ETCH-01',
      segments: [
        { status: 'RUN', startedAt: '2026-05-15T00:00:00Z', endedAt: '2026-05-15T01:30:00Z' },
        { status: 'DOWN', startedAt: '2026-05-15T01:30:00Z', endedAt: '2026-05-15T02:00:00Z' },
      ],
    },
  ],
  intervals: [
    { time: '2026-05-15T00:00:00Z', completedSteps: 40, completedLots: 2, heldLots: 0, alarms: 0 },
    { time: '2026-05-15T01:00:00Z', completedSteps: 30, completedLots: 1, heldLots: 1, alarms: 0 },
  ],
}

test('顯示每台設備的運行比例與各時段的產出', async () => {
  const requests = stubApi({ 'GET /api/v1/monitoring': () => json(MONITORING) })
  renderApp('/monitoring')

  const row = (await screen.findByRole('link', { name: 'ETCH-01' })).closest('li')!
  expect(within(row).getByText('75%')).toBeVisible()
  expect(screen.getByText('共 70 步')).toBeVisible()
  expect(screen.getByText('共 3 批')).toBeVisible()
  expect(screen.getByText('共 0 筆')).toBeVisible()
  expect(requests).toContain('GET /api/v1/monitoring?hours=6')

  await userEvent.selectOptions(screen.getByLabelText('時間範圍'), '最近 1 小時')
  expect(requests).toContain('GET /api/v1/monitoring?hours=1')
})
