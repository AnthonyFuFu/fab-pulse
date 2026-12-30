import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import type { LoanLog } from '../features/loans/types'
import { json, pageOf, renderApp, stubApi } from '../test/renderApp'
import { loan } from '../test/samples'

const DEPARTMENTS = [
  { code: 'ETCH', name: '蝕刻部', equipmentIds: ['ETCH-01'] },
  { code: 'RD', name: '研發部', equipmentIds: [] },
]

const USAGE = {
  equipmentSeconds: 1_000_000,
  engineeringSeconds: 30_000,
  maintenanceSeconds: 10_000,
  departments: [{ department: '研發部', loanCount: 2, seconds: 30_000 }],
}

const IMPACT = { equipmentId: 'ETCH-01', groupName: '蝕刻', otherAvailable: 0, lotsWaiting: 2 }

const LOGS: LoanLog[] = [{ action: 'REQUEST', operator: 'engineer-01', note: null, actedAt: '2026-05-14T01:00:00Z' }]

test('申請借用，並提醒會讓整站停下來', async () => {
  const bodies: Record<string, unknown>[] = []
  stubApi({
    'GET /api/v1/loans': () => json(pageOf([loan({ status: 'IN_USE', overdue: true })])),
    'GET /api/v1/loan-usage': () => json(USAGE),
    'GET /api/v1/departments': () => json(DEPARTMENTS),
    'GET /api/v1/equipment/ETCH-01/loan-impact': () => json(IMPACT),
    'GET /api/v1/loans/3': () => json(loan()),
    'GET /api/v1/loans/3/logs': () => json(LOGS),
    'POST /api/v1/loans': (_url, init) => {
      bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>)
      return json(loan(), 201)
    },
  })
  renderApp('/loans')

  expect(await screen.findByText('逾期未還')).toBeVisible()
  expect(screen.getByText('3%')).toBeVisible()

  await userEvent.click(screen.getByRole('button', { name: '申請借用' }))
  const dialog = within(screen.getByRole('dialog', { name: '申請借用' }))
  await userEvent.type(dialog.getByLabelText('處理人員'), 'engineer-01')
  await userEvent.selectOptions(dialog.getByLabelText('設備'), 'ETCH-01')
  expect(await dialog.findByText(/這一站會停下來/)).toBeVisible()
  // 管理這台設備的部門不需要申請
  expect(dialog.queryByRole('option', { name: '蝕刻部' })).not.toBeInTheDocument()
  await userEvent.selectOptions(dialog.getByLabelText('借用部門'), '研發部')
  await userEvent.selectOptions(dialog.getByLabelText('用途'), '製程開發')
  await userEvent.type(dialog.getByLabelText('要做的事'), '蝕刻深度實驗')
  await userEvent.click(dialog.getByRole('button', { name: '申請借用' }))

  expect(await screen.findByRole('heading', { name: 'ETCH-01 借用' })).toBeVisible()
  expect(bodies).toHaveLength(1)
  expect(bodies[0]).toMatchObject({ equipmentId: 'ETCH-01', departmentCode: 'RD', purpose: 'PROCESS_DEVELOPMENT', requestedBy: 'engineer-01' })
  expect(Date.parse(String(bodies[0].plannedEnd)) - Date.parse(String(bodies[0].plannedStart))).toBe(4 * 3_600_000)
})

test('核准後顯示下一步的操作', async () => {
  let current = loan()
  stubApi({
    'GET /api/v1/loans/3': () => json(current),
    'GET /api/v1/loans/3/logs': () => json(LOGS),
    'GET /api/v1/equipment/ETCH-01/loan-impact': () => json({ ...IMPACT, otherAvailable: 2 }),
    'POST /api/v1/loans/3/actions': () => {
      current = loan({ status: 'APPROVED' })
      return json(current)
    },
  })
  renderApp('/loans/3')

  expect(await screen.findByText('申請借用，engineer-01')).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: '核准' }))
  const dialog = within(screen.getByRole('dialog', { name: '核准' }))
  expect(await dialog.findByText(/借走後還有 2 台蝕刻設備可以生產/)).toBeVisible()
  await userEvent.type(dialog.getByLabelText('處理人員'), 'manager-01')
  await userEvent.click(dialog.getByRole('button', { name: '核准' }))

  expect(await screen.findByText('已完成：核准。')).toBeVisible()
  expect(await screen.findByRole('button', { name: '開始使用' })).toBeVisible()
  expect(screen.queryByRole('button', { name: '退回' })).not.toBeInTheDocument()
})

test('後端拒絕時顯示原因，已結束的借用沒有操作', async () => {
  stubApi({
    'GET /api/v1/loans/3': () => json(loan({ status: 'APPROVED' })),
    'GET /api/v1/loans/3/logs': () => json(LOGS),
    'POST /api/v1/loans/3/actions': () => json({ detail: '設備正在加工批次 LOT-1，完成後才能開始使用。' }, 409),
    'GET /api/v1/loans/4': () => json(loan({ id: 4, status: 'RETURNED' })),
    'GET /api/v1/loans/4/logs': () => json(LOGS),
  })
  const { unmount } = renderApp('/loans/3')
  await userEvent.click(await screen.findByRole('button', { name: '開始使用' }))
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.type(dialog.getByLabelText('處理人員'), 'engineer-01')
  await userEvent.click(dialog.getByRole('button', { name: '開始使用' }))
  expect(await dialog.findByRole('alert')).toHaveTextContent('設備正在加工批次 LOT-1')
  unmount()

  renderApp('/loans/4')
  expect(await screen.findByText('已歸還')).toBeVisible()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

test('找不到借用時說明', async () => {
  stubApi({})
  renderApp('/loans/999')

  expect(await screen.findByText('找不到這筆借用，請回借用紀錄重新選擇。')).toBeVisible()
})
