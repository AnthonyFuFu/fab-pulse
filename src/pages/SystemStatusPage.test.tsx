import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { json, pageOf, renderApp } from '../test/renderApp'

function health(db: string, mqtt: string) {
  return {
    status: db === 'UP' && mqtt === 'UP' ? 'UP' : 'DOWN',
    components: { db: { status: db }, mqtt: { status: mqtt } },
  }
}

/** 每一頁都會查詢人員投的批次與登入的員工，另外回應，只留下健康檢查讓測試控制。 */
function stubFetch() {
  const fetchMock = vi.fn<typeof fetch>()
  vi.stubGlobal('fetch', (path: string, init?: RequestInit) =>
    path.startsWith('/actuator/health')
      ? fetchMock(path, init)
      : Promise.resolve(json(path.startsWith('/api/v1/lots') ? pageOf([]) : { employee: null })),
  )
  return fetchMock
}

test('等待回應時顯示檢查中', () => {
  stubFetch().mockReturnValue(new Promise(() => {}))
  renderApp('/system')

  expect(screen.getAllByText('檢查中')).toHaveLength(3)
  expect(screen.getByRole('button', { name: '重新檢查' })).toBeDisabled()
})

test('所有服務都正常', async () => {
  stubFetch().mockResolvedValue(json(health('UP', 'UP')))
  renderApp('/system')

  expect(await screen.findByText('所有服務都正常。')).toBeVisible()
  expect(screen.getAllByText('正常')).toHaveLength(3)
})

test('後端回 503 時仍能分辨是資料庫異常', async () => {
  stubFetch().mockResolvedValue(json(health('DOWN', 'UP'), 503))
  renderApp('/system')

  expect(await screen.findByText(/後端連不上資料庫/)).toBeVisible()
  expect(screen.getAllByText('正常')).toHaveLength(2)
  expect(screen.getByText('無法連線')).toBeVisible()
})

test('資料庫與 MQTT 都異常時兩個原因都說明', async () => {
  stubFetch().mockResolvedValue(json(health('DOWN', 'DOWN'), 503))
  renderApp('/system')

  expect(await screen.findByText(/後端連不上資料庫.*後端連不上 MQTT Broker/)).toBeVisible()
  expect(screen.getAllByText('無法連線')).toHaveLength(2)
})

test('代理伺服器回錯誤頁時視為連不上後端', async () => {
  stubFetch().mockResolvedValue(new Response('<html>502</html>', { status: 502 }))
  renderApp('/system')

  expect(await screen.findByText(/連不上後端服務/)).toBeVisible()
  expect(screen.getAllByText('無法確認')).toHaveLength(2)
})

test('後端恢復後按重新檢查會更新畫面', async () => {
  stubFetch()
    .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    .mockResolvedValue(json(health('UP', 'UP')))
  renderApp('/system')
  await screen.findByText(/連不上後端服務/)

  await userEvent.click(screen.getByRole('button', { name: '重新檢查' }))

  expect(await screen.findByText('所有服務都正常。')).toBeVisible()
})
