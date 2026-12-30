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
  standardMinutes: 18,
  equipmentId: 'WET-01',
  usedRecipe: 'WET-TEST',
  startedAt: '2026-05-15T01:57:00Z',
  endedAt: '2026-05-15T02:00:00Z',
  dueAt: '2026-05-15T01:57:18Z',
  waitedSeconds: 180,
  materialLotId: null,
}

const PENDING: LotStep = {
  stepNo: 11,
  name: '閘極氧化',
  recipe: 'FURN-GATEOX',
  maxQueueMinutes: 10,
  standardMinutes: 449,
  equipmentId: null,
  usedRecipe: null,
  startedAt: null,
  endedAt: null,
  dueAt: null,
  waitedSeconds: null,
  materialLotId: null,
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
      current = lot({ status: 'CLOSED', disposition: 'SCRAP', disposedBy: 'operator-01', disposedAt: '2026-05-15T03:00:00Z', dispositionNote: '配方錯誤' })
      return json(current)
    },
  })
  renderApp('/lots/LOT-1')

  expect(await screen.findByText('WET-TEST，應為 WET-PREGATE')).toBeVisible()
  expect(screen.getByRole('row', { name: /11. 閘極氧化.*還沒開始.*上限 10 分.*7 小時 29 分/ })).toBeVisible()
  expect(screen.getByText('3 分（超時 2 分 42 秒）')).toBeVisible()
  expect(screen.getByText('簡化的示範流程，真實的 1 小時在這裡是 1 分')).toBeVisible()

  await userEvent.click(screen.getByRole('button', { name: '判定批次' }))
  const dialog = screen.getByRole('dialog', { name: '判定批次' })
  await userEvent.type(within(dialog).getByLabelText('處理人員'), 'operator-01')
  await userEvent.selectOptions(within(dialog).getByLabelText('判定結果'), '報廢')
  await userEvent.type(within(dialog).getByLabelText('判定說明'), '配方錯誤')
  await userEvent.click(within(dialog).getByRole('button', { name: '判定批次' }))

  expect(await screen.findByText('LOT-1：已判定為報廢。')).toBeVisible()
  expect(await screen.findByText(/operator-01 於 .* 判定為\s*報廢。配方錯誤/)).toBeVisible()
  expect(screen.queryByRole('button', { name: '判定批次' })).not.toBeInTheDocument()
  expect(bodies).toEqual([{ disposition: 'SCRAP', disposedBy: 'operator-01', note: '配方錯誤' }])
})

test('重工後回到曝光等待，並留下紀錄', async () => {
  let current = lot({ holdReason: 'MATERIAL_BLOCKED', holdMessage: '用了停用的原料 PR-1' })
  stubApi({
    'GET /api/v1/lots/LOT-1': () => json(current),
    'GET /api/v1/lots/LOT-1/steps': () => json([{ ...DONE, stepNo: 4, name: '淺溝槽曝光', materialLotId: 'PR-1' }]),
    'GET /api/v1/lots/LOT-1/reworks': () =>
      json([
        {
          stepNo: 4,
          stepName: '淺溝槽曝光',
          holdReason: 'MATERIAL_BLOCKED',
          operator: 'operator-01',
          note: '換新的光阻',
          reworkedAt: '2026-05-15T03:00:00Z',
        },
      ]),
    'POST /api/v1/lots/LOT-1/dispose': () => {
      current = lot({ status: 'WAITING', currentStepNo: 4, holdReason: null, holdMessage: null, heldAt: null, reworkCount: 1 })
      return json(current)
    },
  })
  renderApp('/lots/LOT-1')

  expect(await screen.findByRole('link', { name: '光阻 PR-1' })).toHaveAttribute('href', '/materials?keyword=PR-1')
  await userEvent.click(screen.getByRole('button', { name: '判定批次' }))
  const dialog = screen.getByRole('dialog', { name: '判定批次' })
  await userEvent.type(within(dialog).getByLabelText('處理人員'), 'operator-01')
  await userEvent.selectOptions(within(dialog).getByLabelText('判定結果'), '重工')
  await userEvent.type(within(dialog).getByLabelText('判定說明'), '換新的光阻')
  await userEvent.click(within(dialog).getByRole('button', { name: '判定批次' }))

  expect(await screen.findByText('LOT-1：已送回重新曝光。')).toBeVisible()
  expect(await screen.findByRole('row', { name: /4. 淺溝槽曝光 用了停用的原料 換新的光阻 operator-01/ })).toBeVisible()
  expect(screen.queryByText(/^扣留原因/)).not.toBeInTheDocument()
})

test('可以只看用過某批原料的批次', async () => {
  const requests = stubApi({
    'GET /api/v1/equipment': () => json(pageOf([equipment()])),
    'GET /api/v1/lots': () => json(pageOf([lot()])),
  })
  renderApp('/lots?status=all&materialLotId=PR-1')

  expect(await screen.findByText('只顯示用過原料 PR-1 的批次。')).toBeVisible()
  expect(requests).toContain('GET /api/v1/lots?materialLotId=PR-1&page=0&size=20')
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

test('加工中的批次顯示倒數，人員投的批次快完成或超時時在每一頁提醒', async () => {
  const now = Date.now()
  const processing = (lotId: string, elapsedSeconds: number) =>
    lot({
      lotId,
      status: 'PROCESSING',
      currentStepNo: 5,
      currentStepName: '淺溝槽蝕刻',
      queueDeadline: null,
      holdReason: null,
      holdMessage: null,
      heldAt: null,
      releasedBy: 'operator-01',
      equipmentId: 'ETCH-01',
      lastProgressAt: new Date(now - elapsedSeconds * 1_000).toISOString(),
      stepDueAt: new Date(now + (116 - elapsedSeconds) * 1_000).toISOString(),
      stepStandardMinutes: 116,
    })
  stubApi({
    'GET /api/v1/equipment': () => json(pageOf([equipment()])),
    'GET /api/v1/lots': () => json(pageOf([processing('chip-1', 10), processing('chip-2', 100), processing('chip-3', 140)])),
  })
  renderApp('/lots')

  expect(await screen.findByText(/^剩 1 分 4\d 秒$/)).toBeVisible()
  expect(screen.getByText(/^快完成，剩 1\d 秒$/)).toBeVisible()
  expect(screen.getByText(/^超過 2\d 秒，還沒出站$/)).toBeVisible()
  expect(screen.getByText(/第 5 步（淺溝槽蝕刻）\s*快完成/)).toHaveTextContent('chip-2')
  expect(screen.getByText(/第 5 步（淺溝槽蝕刻）\s*超時，還沒出站/)).toHaveTextContent('chip-3')
})
