import { PageHeading } from '../components/PageHeading'
import { StatusRow, type StatusTone } from '../components/StatusRow'
import { useSystemHealth, type SystemHealthState } from '../hooks/useSystemHealth'
import type { ComponentStatus, SystemHealth } from '../types/health'

interface StatusView {
  tone: StatusTone
  label: string
}

interface PageView {
  summary: string
  backend: StatusView
  database: StatusView
  mqtt: StatusView
}

const CHECKING: StatusView = { tone: 'unknown', label: '檢查中' }
const NORMAL: StatusView = { tone: 'ok', label: '正常' }
const UNREACHABLE: StatusView = { tone: 'error', label: '無法連線' }
const UNCONFIRMED: StatusView = { tone: 'unknown', label: '無法確認' }

const COMPONENT_VIEWS: Record<ComponentStatus, StatusView> = {
  UP: NORMAL,
  DOWN: UNREACHABLE,
  UNKNOWN: UNCONFIRMED,
}

function summarize({ database, mqtt }: SystemHealth): string {
  if (database === 'UP' && mqtt === 'UP') return '所有服務都正常。'

  const problems: string[] = []
  if (database === 'DOWN') problems.push('後端連不上資料庫，請確認 PostgreSQL 已經啟動。')
  if (mqtt === 'DOWN') problems.push('後端連不上 MQTT Broker，暫時收不到設備訊息。')
  return problems.join('') || '後端沒有回報完整的狀態。'
}

function describe(state: SystemHealthState): PageView {
  switch (state.phase) {
    case 'loading':
      return { summary: '正在檢查各項服務。', backend: CHECKING, database: CHECKING, mqtt: CHECKING }
    case 'error':
      return {
        summary: '連不上後端服務，請確認後端已經啟動。',
        backend: UNREACHABLE,
        database: UNCONFIRMED,
        mqtt: UNCONFIRMED,
      }
    case 'success':
      return {
        summary: summarize(state.health),
        backend: NORMAL,
        database: COMPONENT_VIEWS[state.health.database],
        mqtt: COMPONENT_VIEWS[state.health.mqtt],
      }
  }
}

export function SystemStatusPage() {
  const { state, recheck } = useSystemHealth()
  const { summary, backend, database, mqtt } = describe(state)

  return (
    <>
      <PageHeading title="系統狀態" />
      <p className="summary" role="status">
        {summary}
      </p>
      <ul className="status-list">
        <StatusRow name="後端服務" description="Spring Boot" {...backend} />
        <StatusRow name="資料庫" description="PostgreSQL" {...database} />
        <StatusRow name="設備訊息" description="MQTT Broker" {...mqtt} />
      </ul>
      <div className="check-bar">
        <p>
          {state.phase === 'loading'
            ? '每 10 秒自動檢查'
            : `上次檢查 ${state.checkedAt.toLocaleTimeString('zh-TW', { hour12: false })}，每 10 秒自動檢查`}
        </p>
        <button type="button" onClick={recheck} disabled={state.phase === 'loading'}>
          重新檢查
        </button>
      </div>
    </>
  )
}
