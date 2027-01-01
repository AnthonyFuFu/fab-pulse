import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { json, pageOf, renderApp, stubApi } from '../../test/renderApp'
import { alarm } from '../../test/samples'

const EMPLOYEE = { employeeId: 'E101', name: '陳柏翰' }

test('從頁首登入與登出，密碼錯誤時說明', async () => {
  const bodies: unknown[] = []
  stubApi({
    'GET /api/v1/session': () => json({ employee: null }),
    'POST /api/v1/session/login': (_url, init) => {
      const body = JSON.parse(String(init?.body)) as { password: string }
      bodies.push(body)
      return body.password === 'right' ? json({ employee: EMPLOYEE }) : json({ detail: '員工編號或密碼不正確。' }, 401)
    },
    'POST /api/v1/session/logout': () => new Response(null, { status: 204 }),
  })
  renderApp('/stations')

  await userEvent.click(await screen.findByRole('button', { name: '登入' }))
  const dialog = within(screen.getByRole('dialog', { name: '登入' }))
  await userEvent.type(dialog.getByLabelText('員工編號'), ' E101')
  await userEvent.type(dialog.getByLabelText('密碼'), 'wrong')
  await userEvent.click(dialog.getByRole('button', { name: '登入' }))
  expect(await dialog.findByRole('alert')).toHaveTextContent('員工編號或密碼不正確。')

  await userEvent.clear(dialog.getByLabelText('密碼'))
  await userEvent.type(dialog.getByLabelText('密碼'), 'right')
  await userEvent.click(dialog.getByRole('button', { name: '登入' }))
  expect(await screen.findByText('陳柏翰')).toBeVisible()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(bodies[1]).toEqual({ employeeId: 'E101', password: 'right' })

  await userEvent.click(screen.getByRole('button', { name: '登出' }))
  expect(await screen.findByRole('button', { name: '登入' })).toBeVisible()
})

test('登入過期時先登入，再回到原本的操作', async () => {
  let signedIn = false
  stubApi({
    'GET /api/v1/session': () => json({ employee: EMPLOYEE }),
    'GET /api/v1/alarms': () => json(pageOf([alarm()])),
    'POST /api/v1/session/login': () => {
      signedIn = true
      return json({ employee: EMPLOYEE })
    },
    'POST /api/v1/alarms/7/acknowledge': () =>
      signedIn ? json(alarm({ status: 'ACKNOWLEDGED' })) : json({ detail: '請先登入再操作。' }, 401),
  })
  renderApp('/alarms')

  await screen.findByText('陳柏翰')
  await userEvent.click(await screen.findByRole('button', { name: '確認 ETCH-01 設備停機' }))
  expect(screen.getByText('處理人員：E101 陳柏翰')).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: '確認警報' }))

  const login = within(await screen.findByRole('dialog', { name: '登入' }))
  await userEvent.type(login.getByLabelText('員工編號'), 'E101')
  await userEvent.type(login.getByLabelText('密碼'), 'right')
  await userEvent.click(login.getByRole('button', { name: '登入' }))

  await userEvent.click(await screen.findByRole('button', { name: '確認警報' }))
  expect(await screen.findByText('ETCH-01 設備停機：已確認，狀態改為處理中。')).toBeVisible()
})
