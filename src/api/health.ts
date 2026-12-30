import type { ComponentStatus, SystemHealth } from '../types/health'

const TIMEOUT_MS = 8_000

interface HealthResponse {
  status: string
  components?: Partial<Record<string, { status?: string }>>
}

function isHealthResponse(body: unknown): body is HealthResponse {
  return typeof body === 'object' && body !== null && typeof (body as HealthResponse).status === 'string'
}

function toComponentStatus(status: string | undefined): ComponentStatus {
  return status === 'UP' || status === 'DOWN' ? status : 'UNKNOWN'
}

export async function fetchSystemHealth(signal: AbortSignal): Promise<SystemHealth> {
  const response = await fetch('/actuator/health', {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  })

  // 後端有元件異常時回 503，但內容仍是有效的健康狀態；代理伺服器的錯誤頁則不是
  const body: unknown = response.ok || response.status === 503 ? await response.json() : null
  if (!isHealthResponse(body)) {
    throw new Error(`Unexpected health response: ${response.status}`)
  }
  return {
    database: toComponentStatus(body.components?.db?.status),
    mqtt: toComponentStatus(body.components?.mqtt?.status),
  }
}
