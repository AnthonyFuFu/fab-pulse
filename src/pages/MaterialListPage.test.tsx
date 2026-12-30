import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import type { Material } from '../features/materials/types'
import { json, pageOf, renderApp, stubApi } from '../test/renderApp'

const GOOD: Material = {
  materialLotId: 'PR-2',
  firstUsedAt: '2026-05-15T01:00:00Z',
  blockedAt: null,
  blockedBy: null,
  blockReason: null,
  lotCount: 3,
  unfinishedLotCount: 2,
}

const BLOCKED: Material = {
  ...GOOD,
  blockedAt: '2026-05-15T03:00:00Z',
  blockedBy: 'operator-01',
  blockReason: '供應商通知不合格',
  unfinishedLotCount: 2,
}

test('停用原料後說明原因，並可查看用過的批次', async () => {
  let current = GOOD
  const bodies: unknown[] = []
  stubApi({
    'GET /api/v1/materials': () => json(pageOf([current])),
    'POST /api/v1/materials/PR-2/block': (_url, init) => {
      bodies.push(JSON.parse(String(init?.body)))
      current = BLOCKED
      return json(current)
    },
  })
  renderApp('/materials')

  expect(await screen.findByRole('link', { name: '3 個批次' })).toHaveAttribute('href', '/lots?status=all&materialLotId=PR-2')
  await userEvent.click(screen.getByRole('button', { name: '停用 PR-2' }))
  const dialog = screen.getByRole('dialog', { name: '停用原料' })
  expect(within(dialog).getByText(/還在生產的 2 個批次會被扣留/)).toBeVisible()
  await userEvent.type(within(dialog).getByLabelText('處理人員'), 'operator-01')
  await userEvent.type(within(dialog).getByLabelText('停用原因'), '供應商通知不合格')
  await userEvent.click(within(dialog).getByRole('button', { name: '停用原料' }))

  expect(await screen.findByText('PR-2：已停用。')).toBeVisible()
  expect(await screen.findByText('供應商通知不合格')).toBeVisible()
  expect(screen.queryByRole('button', { name: '停用 PR-2' })).not.toBeInTheDocument()
  expect(bodies).toEqual([{ blockedBy: 'operator-01', reason: '供應商通知不合格' }])
})

test('篩選條件來自網址', async () => {
  const requests = stubApi({ 'GET /api/v1/materials': () => json(pageOf([])) })
  renderApp('/materials?blocked=true&keyword=PR')

  expect(await screen.findByText('沒有符合條件的原料。')).toBeVisible()
  expect(requests).toContain('GET /api/v1/materials?blocked=true&keyword=PR&page=0&size=20')
})
