import { act, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { FakeEventSource } from '../../test/FakeEventSource'
import { json, pageOf, renderApp, stubApi } from '../../test/renderApp'
import { alarm, equipment } from '../../test/samples'

const LOST = /即時更新中斷，正在重新連線/

afterEach(() => vi.useRealTimers())

function stubAlarmList() {
  const alarms = [alarm()]
  const requests = stubApi({
    'GET /api/v1/equipment': () => json(pageOf([equipment()])),
    'GET /api/v1/alarms': () => json(pageOf(alarms)),
  })
  return { alarms, countRequests: () => requests.filter((request) => request.includes('/alarms')).length }
}

test('收到警報通知後立刻更新畫面，連續的通知只查詢一次', async () => {
  const { alarms, countRequests } = stubAlarmList()
  renderApp('/alarms')
  await screen.findByText(/真空壓力低於門檻/)
  expect(FakeEventSource.latest().url).toBe('/api/v1/stream')

  alarms.unshift(alarm({ id: 8, equipmentId: 'CVD-01', message: '腔體溫度過高' }))
  act(() => {
    FakeEventSource.latest().push('connected')
    FakeEventSource.latest().push('alarm')
    FakeEventSource.latest().push('alarm')
  })

  expect(await screen.findByText(/腔體溫度過高/)).toBeVisible()
  expect(countRequests()).toBe(2)
})

test('連線中斷時提示，恢復後補查錯過的資料', async () => {
  const { countRequests } = stubAlarmList()
  renderApp('/alarms')
  await screen.findByText(/真空壓力低於門檻/)
  act(() => FakeEventSource.latest().push('connected'))
  expect(screen.queryByText(LOST)).not.toBeInTheDocument()

  act(() => FakeEventSource.latest().fail(0))
  expect(screen.getByText(LOST)).toBeVisible()

  act(() => FakeEventSource.latest().push('connected'))
  expect(screen.queryByText(LOST)).not.toBeInTheDocument()
  expect(FakeEventSource.instances).toHaveLength(1)
  await waitFor(() => expect(countRequests()).toBe(2))
})

test('伺服器拒絕連線時，過幾秒重新建立連線', () => {
  vi.useFakeTimers()
  stubAlarmList()
  const { unmount } = renderApp('/alarms')

  act(() => FakeEventSource.latest().fail(FakeEventSource.CLOSED))
  expect(FakeEventSource.instances).toHaveLength(1)
  act(() => vi.advanceTimersByTime(3_000))
  expect(FakeEventSource.instances).toHaveLength(2)

  unmount()
  expect(FakeEventSource.latest().readyState).toBe(FakeEventSource.CLOSED)
})

test('分頁切到背景時中斷，回來時重新連線', () => {
  stubAlarmList()
  renderApp('/alarms')
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
  expect(FakeEventSource.latest().readyState).toBe(FakeEventSource.CLOSED)
  expect(FakeEventSource.instances).toHaveLength(1)

  hidden.mockReturnValue(false)
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
  expect(FakeEventSource.instances).toHaveLength(2)
})
