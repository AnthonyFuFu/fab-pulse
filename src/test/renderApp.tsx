import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import { createQueryClient } from '../api/queryClient'
import { App } from '../app/App'
import { LiveUpdatesProvider } from '../features/live/LiveUpdates'

/** 從指定的網址打開整個網站。 */
export function renderApp(path: string) {
  const queryClient = createQueryClient()
  queryClient.setDefaultOptions({ queries: { retry: false } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <LiveUpdatesProvider>
          <App />
        </LiveUpdatesProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

export function pageOf<T>(items: T[], totalPages = items.length ? 1 : 0) {
  return { items, page: 0, size: 20, totalItems: items.length, totalPages }
}

type Handler = (url: URL, init?: RequestInit) => Response | Promise<Response>

/** 預設已經登入，沒有設定站點；測試可以用自己的回應取代。 */
const DEFAULTS: Record<string, Handler> = {
  'GET /api/v1/session': () => json({ employee: { employeeId: 'E101', name: '陳柏翰' } }),
  'GET /api/v1/stations': () => json({ shift: { team: 'A', endsAt: '2026-05-15T11:00:00Z' }, stations: [] }),
}

/** 用「方法 路徑」對應回應；沒有列出的路徑回 404。 */
export function stubApi(handlers: Record<string, Handler>) {
  const requests: string[] = []
  const responses = { ...DEFAULTS, ...handlers }
  vi.stubGlobal('fetch', async (path: string, init?: RequestInit) => {
    const url = new URL(path, 'http://localhost')
    const key = `${init?.method ?? 'GET'} ${url.pathname}`
    requests.push(`${key}${decodeURIComponent(url.search)}`)
    return responses[key]?.(url, init) ?? json({ detail: '找不到資料' }, 404)
  })
  return requests
}
