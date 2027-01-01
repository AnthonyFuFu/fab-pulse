const TIMEOUT_MS = 8_000

/** 後端明確拒絕的請求；message 是可以直接顯示給使用者的說明。 */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type QueryValue = string | number | undefined

export function withQuery(path: string, params: Record<string, QueryValue>): string {
  const search = new URLSearchParams()
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(name, String(value))
  }
  const text = search.toString()
  return text ? `${path}?${text}` : path
}

export function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  return request<T>(path, { signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]) })
}

export function postJson<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(path, init)
  if (response.ok) return (response.status === 204 ? undefined : await response.json()) as T

  // 4xx 的說明由後端提供；5xx 可能是代理伺服器的錯誤頁，不顯示內容
  const problem: unknown = response.status < 500 ? await response.json().catch(() => null) : null
  // 正式站限制操作的頻率，在到達後端之前就被擋下，不會有後端的說明
  const fallback = response.status === 429 ? '操作太頻繁，請稍後再試。' : '後端暫時無法處理，請稍後再試。'
  throw new ApiError(response.status, readDetail(problem) ?? fallback)
}

function readDetail(problem: unknown): string | undefined {
  if (typeof problem !== 'object' || problem === null) return undefined
  const { detail } = problem as { detail?: unknown }
  return typeof detail === 'string' ? detail : undefined
}

export function describeError(error: unknown): string {
  return error instanceof ApiError ? error.message : '連不上後端服務，請確認後端已經啟動。'
}
