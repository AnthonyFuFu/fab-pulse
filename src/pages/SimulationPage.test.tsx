import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { json, pageOf, renderApp, stubApi } from '../test/renderApp'
import { equipment, lot } from '../test/samples'

const RELEASED = lot({
  lotId: '我的晶片',
  status: 'WAITING',
  currentStepNo: 1,
  currentStepName: '爐管前清洗',
  holdReason: null,
  holdMessage: null,
  heldAt: null,
  releasedBy: 'operator-01',
})

test('投片後前往批次頁看進度', async () => {
  const bodies: unknown[] = []
  const requests = stubApi({
    'GET /api/v1/equipment': () => json(pageOf([equipment()])),
    'GET /api/v1/lots': () => json(pageOf([])),
    'GET /api/v1/lots/%E6%88%91%E7%9A%84%E6%99%B6%E7%89%87': () => json(RELEASED),
    'POST /api/v1/lots': (_url, init) => {
      bodies.push(JSON.parse(String(init?.body)))
      return json(RELEASED, 201)
    },
  })
  renderApp('/simulation')

  expect(await screen.findByText(/還沒有投過批次/)).toBeVisible()
  expect(requests).toContain('GET /api/v1/lots?released=true&page=0&size=20')
  await userEvent.click(screen.getByRole('button', { name: '投片' }))
  const dialog = screen.getByRole('dialog', { name: '投片' })
  await userEvent.type(within(dialog).getByLabelText('處理人員'), 'operator-01')
  await userEvent.type(within(dialog).getByLabelText('批次名稱'), '我的晶片')
  await userEvent.click(within(dialog).getByRole('button', { name: '投片' }))

  expect(await screen.findByRole('heading', { name: '我的晶片' })).toBeVisible()
  expect(await screen.findByText('等待設備，準備做第 1 步（爐管前清洗）')).toBeVisible()
  expect(bodies).toEqual([{ lotId: '我的晶片', releasedBy: 'operator-01' }])
})

test('完成的批次顯示花費的時間', async () => {
  const completed = { ...RELEASED, status: 'COMPLETED' as const, currentStepNo: 16, completedAt: '2026-05-15T01:06:00Z' }
  stubApi({ 'GET /api/v1/lots': () => json(pageOf([completed])) })
  renderApp('/simulation')

  expect(await screen.findByText('16 步全部完成，花了 6 分')).toBeVisible()
  expect(screen.getByRole('img', { name: '完成 16 步，共 16 步' })).toBeVisible()
})

test('對選擇的設備製造狀況，模擬器沒有啟動時說明', async () => {
  let running = true
  const requests = stubApi({
    'GET /api/v1/equipment': () => json(pageOf([equipment(), equipment({ equipmentId: 'CMP-01' })])),
    'GET /api/v1/lots': () => json(pageOf([])),
    'POST /simulator/scenarios/equipment-down': () => (running ? json({}) : new Response('Bad Gateway', { status: 502 })),
  })
  renderApp('/simulation')

  await userEvent.selectOptions(await screen.findByLabelText('設備'), await screen.findByRole('option', { name: 'CMP-01' }))
  await userEvent.click(screen.getByRole('button', { name: '設備停機' }))
  expect(await screen.findByText('已送出：CMP-01 設備停機。')).toBeVisible()
  expect(requests).toContain('POST /simulator/scenarios/equipment-down?equipmentId=CMP-01')

  running = false
  await userEvent.click(screen.getByRole('button', { name: '設備停機' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('模擬器沒有回應，請確認模擬器已經啟動。')
})
