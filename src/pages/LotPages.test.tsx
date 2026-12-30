import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import type { LotStep } from '../features/lots/types'
import { json, pageOf, renderApp, stubApi } from '../test/renderApp'
import { alarm, equipment, lot } from '../test/samples'

const DONE: LotStep = {
  stepNo: 10,
  name: '閘極氧化前清洗',
  recipe: 'WET-PREGATE',
  maxQueueMinutes: null,
  equipmentId: 'WET-01',
  usedRecipe: 'WET-TEST',
  startedAt: '2026-05-15T01:57:00Z',
  endedAt: '2026-05-15T02:00:00Z',
  waitedSeconds: 180,
}

const PENDING: LotStep = {
  stepNo: 11,
  name: '閘極氧化',
  recipe: 'FURN-GATEOX',
  maxQueueMinutes: 10,
  equipmentId: null,
  usedRecipe: null,
  startedAt: null,
  endedAt: null,
  waitedSeconds: null,
}

test('預設列出還沒結束的批次，並說明扣留原因與等待期限', async () => {
  const requests = stubApi({
    'GET /api/v1/equipment': () => json(pageOf([equipment()])),
    'GET /api/v1/lots': () => json(pageOf([lot(), lot({ lotId: 'LOT-2', status: 'WAITING', holdReason: null, holdMessage: null })])),
  })
  renderApp('/lots')

  expect(await screen.findByRole('link', { name: 'LOT-1' })).toHaveAttribute('href', '/lots/LOT-1')
  expect(screen.getByText('等待超過時限')).toBeVisible()
  expect(screen.getByText(/^最晚 .* 開始$/)).toBeVisible()
  expect(requests).toContain('GET /api/v1/lots?status=HOLD,WAITING,PROCESSING&page=0&size=20')
})

test('判定扣留的批次', async () => {
  let current = lot()
  const bodies: unknown[] = []
  stubApi({
    'GET /api/v1/lots/LOT-1': () => json(current),
    'GET /api/v1/lots/LOT-1/steps': () => json([DONE, PENDING]),
    'POST /api/v1/lots/LOT-1/dispose': (_url, init) => {
      bodies.push(JSON.parse(String(init?.body)))
      current = lot({ status: 'CLOSED', disposition: 'REWORK', disposedBy: 'operator-01', disposedAt: '2026-05-15T03:00:00Z', dispositionNote: '重新清洗' })
      return json(current)
    },
  })
  renderApp('/lots/LOT-1')

  expect(await screen.findByText('WET-TEST，應為 WET-PREGATE')).toBeVisible()
  expect(screen.getByRole('row', { name: /11. 閘極氧化.*還沒開始.*上限 10 分/ })).toBeVisible()

  await userEvent.click(screen.getByRole('button', { name: '判定批次' }))
  const dialog = screen.getByRole('dialog', { name: '判定批次' })
  await userEvent.type(within(dialog).getByLabelText('處理人員'), 'operator-01')
  await userEvent.selectOptions(within(dialog).getByLabelText('判定結果'), '重工')
  await userEvent.type(within(dialog).getByLabelText('判定說明'), '重新清洗')
  await userEvent.click(within(dialog).getByRole('button', { name: '判定批次' }))

  expect(await screen.findByText('LOT-1：已判定為重工。')).toBeVisible()
  expect(await screen.findByText(/operator-01 於 .* 判定為\s*重工。重新清洗/)).toBeVisible()
  expect(screen.queryByRole('button', { name: '判定批次' })).not.toBeInTheDocument()
  expect(bodies).toEqual([{ disposition: 'REWORK', disposedBy: 'operator-01', note: '重新清洗' }])
})

test('找不到批次時說明', async () => {
  stubApi({})
  renderApp('/lots/NOPE')

  expect(await screen.findByText('找不到這個批次，請回批次列表重新選擇。')).toBeVisible()
})

test('超出管制界限的警報可以查當天經過的批次', async () => {
  stubApi({
    'GET /api/v1/equipment': () => json(pageOf([equipment()])),
    'GET /api/v1/alarms': () => json(pageOf([alarm({ alarmType: 'PROCESS_OUT_OF_CONTROL', openedAt: '2026-05-15T04:00:00Z' })])),
  })
  renderApp('/alarms')

  expect(await screen.findByRole('link', { name: '當天經過的批次' })).toHaveAttribute(
    'href',
    '/lots?status=all&equipmentId=ETCH-01&from=2026-05-15&to=2026-05-15',
  )
})
