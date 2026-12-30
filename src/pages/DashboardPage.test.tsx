import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { json, pageOf, renderApp, stubApi } from '../test/renderApp'
import { alarm, equipment } from '../test/samples'

const DASHBOARD = {
  equipmentTotal: 2,
  statusCounts: { RUN: 1, IDLE: 0, DOWN: 1, UNKNOWN: 0 },
  openAlarmCount: 1,
  acknowledgedAlarmCount: 0,
  lotsInProcess: 6,
  lotsOnHold: 2,
  recentStatusChanges: [
    { equipmentId: 'ETCH-01', previousStatus: 'RUN', newStatus: 'DOWN', startedAt: '2026-05-15T02:00:00Z' },
  ],
  messageQuality: {
    since: '2026-05-15T01:00:00Z',
    storedCount: 1200,
    delayedCount: 3,
    rejectedCount: 1,
    recentRejections: [{ receivedAt: '2026-05-15T02:00:00Z', reason: 'INVALID_JSON', topic: 'fabpulse/line/LINE-01' }],
  },
}

test('顯示狀態數量、產線、警報、狀態變化與訊息', async () => {
  stubApi({
    'GET /api/v1/dashboard': () => json(DASHBOARD),
    'GET /api/v1/equipment': () =>
      json(pageOf([equipment({ currentStatus: 'DOWN', unresolvedAlarmCount: 1 }), equipment({ equipmentId: 'PVD-01', lineId: 'LINE-02' })])),
    'GET /api/v1/alarms': () => json(pageOf([alarm()])),
  })
  renderApp('/')

  expect(await screen.findByRole('link', { name: /停機\s*1\s*50%/ })).toHaveAttribute('href', '/equipment?status=DOWN')
  const line = await screen.findByRole('region', { name: 'LINE-01' })
  expect(within(line).getByRole('link', { name: /ETCH-01.*停機.*警報 1/ })).toBeVisible()
  expect(screen.getByRole('region', { name: 'LINE-02' })).toHaveTextContent('PVD-01')
  expect(await screen.findByRole('link', { name: 'ETCH-01 設備停機' })).toBeVisible()
  expect(screen.getByText('待確認 1，處理中 0')).toBeVisible()
  expect(screen.getByText('由運行轉為停機')).toBeVisible()
  expect(screen.getByRole('region', { name: '批次' })).toHaveTextContent('生產中6扣留中，等待判定2')
  expect(screen.getByText('1,200')).toBeVisible()
  expect(screen.getByText('不是有效的 JSON')).toBeVisible()
})

test('一個區塊失敗時，其他區塊照常顯示', async () => {
  stubApi({
    'GET /api/v1/dashboard': () => new Response('', { status: 500 }),
    'GET /api/v1/equipment': () => json(pageOf([equipment()])),
    'GET /api/v1/alarms': () => json(pageOf([])),
  })
  renderApp('/')

  expect(await screen.findByRole('region', { name: 'LINE-01' })).toBeVisible()
  expect(await screen.findByText('目前沒有未解除的警報。')).toBeVisible()
  expect(screen.getAllByRole('alert')).toHaveLength(4)
})
