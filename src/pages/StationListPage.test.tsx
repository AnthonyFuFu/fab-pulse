import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { json, pageOf, renderApp, stubApi } from '../test/renderApp'
import { alarm, lot, STATIONS } from '../test/samples'

const stations = () => json(STATIONS)

test('先列值班人員，再列負責人與其他組別，並能直接撥號', async () => {
  stubApi({ 'GET /api/v1/stations': stations })
  renderApp('/stations')

  expect(await screen.findByText(/目前是日班 A 組/)).toBeVisible()
  const people = within(screen.getByRole('region', { name: '氧化爐管' })).getAllByRole('listitem')
  expect(people.map((person) => person.querySelector('strong')?.textContent)).toEqual(['廖美惠', '曾冠霖', '賴明哲'])
  expect(within(people[0]).getByText('值班中')).toBeVisible()
  expect(within(people[0]).getByRole('link', { name: '打給廖美惠，分機 6402' })).toHaveAttribute('href', 'tel:6402')
  expect(within(people[1]).getByText('負責人')).toBeVisible()

  await userEvent.selectOptions(screen.getByLabelText('站點'), '蝕刻')
  expect(screen.queryByRole('region', { name: '氧化爐管' })).not.toBeInTheDocument()
  expect(screen.getByText('還沒有設定負責的員工。')).toBeVisible()
})

test('警報與扣留的批次旁邊列出要找的人', async () => {
  stubApi({
    'GET /api/v1/stations': stations,
    'GET /api/v1/alarms': () => json(pageOf([alarm({ equipmentId: 'FURN-01' })])),
  })
  const page = renderApp('/alarms')
  expect(await screen.findByRole('link', { name: '打給廖美惠，分機 6402' })).toBeVisible()
  page.unmount()

  stubApi({
    'GET /api/v1/stations': stations,
    'GET /api/v1/lots/LOT-1': () => json(lot()),
    'GET /api/v1/lots/LOT-1/steps': () => json([]),
  })
  renderApp('/lots/LOT-1')
  const contacts = within(await screen.findByRole('region', { name: '有狀況找誰' }))
  expect(await contacts.findByText('廖美惠')).toBeVisible()
  expect(contacts.getByText('曾冠霖')).toBeVisible()
  expect(contacts.queryByText('賴明哲')).not.toBeInTheDocument()
  expect(contacts.getByRole('link', { name: '氧化爐管站的全部人員' })).toHaveAttribute('href', '/stations?station=FURN')
})
