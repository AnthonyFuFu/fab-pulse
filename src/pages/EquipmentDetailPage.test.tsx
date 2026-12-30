import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { json, pageOf, renderApp, stubApi } from '../test/renderApp'
import { equipment } from '../test/samples'

const FROM = '2026-05-15T00:00:00Z'
const TO = '2026-05-16T00:00:00Z'

function stubDetail() {
  return stubApi({
    'GET /api/v1/equipment/ETCH-01': () => json(equipment()),
    'GET /api/v1/equipment/ETCH-01/metrics': () =>
      json({
        from: FROM,
        to: TO,
        runSeconds: 64_800,
        idleSeconds: 0,
        downSeconds: 21_600,
        unknownSeconds: 0,
        statusChangeCount: 2,
        downCount: 1,
        averageRecoverySeconds: 21_600,
        averageAcknowledgeSeconds: null,
        e10: { productiveSeconds: 3600, standbySeconds: 0, engineeringSeconds: 1800, scheduledDownSeconds: 0, unscheduledDownSeconds: 600, unknownSeconds: 0 },
        segments: [
          { status: 'DOWN', startedAt: FROM, endedAt: '2026-05-15T06:00:00Z' },
          { status: 'RUN', startedAt: '2026-05-15T06:00:00Z', endedAt: TO },
        ],
      }),
    'GET /api/v1/equipment/ETCH-01/readings': () =>
      json({
        from: FROM,
        to: TO,
        intervalSeconds: 720,
        items: [
          { time: '2026-05-15T01:00:00Z', temperature: 65.5, pressure: null },
          { time: '2026-05-15T01:12:00Z', temperature: 66.5, pressure: null },
        ],
      }),
    'GET /api/v1/equipment/ETCH-01/status-history': () =>
      json(pageOf([{ previousStatus: 'DOWN', newStatus: 'RUN', startedAt: '2026-05-15T06:00:00Z', endedAt: null }])),
    'GET /api/v1/equipment/ETCH-01/events': () =>
      json(
        pageOf([
          {
            eventId: 'e1',
            eventType: 'METRIC_REPORTED',
            reportedStatus: 'RUN',
            occurredAt: '2026-05-15T01:00:00Z',
            receivedAt: '2026-05-15T01:01:30Z',
            processingStatus: 'STALE',
            payload: { data: { temperature: 65.5 } },
          },
        ]),
      ),
  })
}

test('顯示時間統計、感測數值、狀態紀錄與事件', async () => {
  stubDetail()
  renderApp('/equipment/ETCH-01')

  expect(await screen.findByText('蝕刻機 1 號')).toBeVisible()
  const times = await screen.findByRole('region', { name: '運行與停機時間' })
  expect(await within(times).findByText('18 小時')).toHaveTextContent('75%')
  expect(within(times).getByText('平均確認警報時間').nextSibling).toHaveTextContent('沒有紀錄')
  expect(await screen.findByRole('img', { name: /溫度折線圖/ })).toBeVisible()
  expect(screen.getByText('這段時間沒有壓力資料。')).toBeVisible()
  expect(await screen.findByText('目前')).toBeVisible()
  expect(await screen.findByText('晚 1 分 30 秒，較舊的事件，沒有更新狀態')).toBeVisible()
})

test('切換統計範圍與事件類型會重新查詢', async () => {
  const requests = stubDetail()
  renderApp('/equipment/ETCH-01')
  await screen.findByText('蝕刻機 1 號')

  await userEvent.click(screen.getByLabelText('最近 7 天'))
  await waitFor(() => expect(requests.filter((request) => request.includes('/metrics'))).toHaveLength(2))

  await userEvent.selectOptions(screen.getByLabelText('類型'), '狀態改變')
  await waitFor(() =>
    expect(requests).toContain('GET /api/v1/equipment/ETCH-01/events?eventType=STATUS_CHANGED&page=0&size=10'),
  )
})

test('設備不存在時說明並可以回列表', async () => {
  stubApi({})
  renderApp('/equipment/NOPE-01')

  expect(await screen.findByText('找不到這台設備，請回設備列表重新選擇。')).toBeVisible()
  expect(screen.getByRole('link', { name: '回設備列表' })).toHaveAttribute('href', '/equipment')
})
