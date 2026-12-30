import { formatDuration, formatPercent } from '../../utils/format'
import { StatusLabel } from './StatusLabel'
import type { EquipmentMetrics } from './types'

export function TimeStatistics({ metrics }: { metrics: EquipmentMetrics }) {
  const { runSeconds, idleSeconds, downSeconds, unknownSeconds } = metrics
  const total = runSeconds + idleSeconds + downSeconds + unknownSeconds
  const times = [
    { status: 'RUN', seconds: runSeconds },
    { status: 'IDLE', seconds: idleSeconds },
    { status: 'DOWN', seconds: downSeconds },
    { status: 'UNKNOWN', seconds: unknownSeconds },
  ] as const

  return (
    <>
      <dl className="figures">
        {times.map(({ status, seconds }) => (
          <div key={status}>
            <dt>
              <StatusLabel status={status} />
            </dt>
            <dd>
              {formatDuration(seconds)}
              <small>{formatPercent(seconds, total)}</small>
            </dd>
          </div>
        ))}
      </dl>
      <dl className="figures figures--minor">
        <div>
          <dt>狀態改變</dt>
          <dd>{metrics.statusChangeCount} 次</dd>
        </div>
        <div>
          <dt>停機</dt>
          <dd>{metrics.downCount} 次</dd>
        </div>
        <div>
          <dt>平均恢復時間</dt>
          <dd>{average(metrics.averageRecoverySeconds)}</dd>
        </div>
        <div>
          <dt>平均確認警報時間</dt>
          <dd>{average(metrics.averageAcknowledgeSeconds)}</dd>
        </div>
      </dl>
    </>
  )
}

function average(seconds: number | null): string {
  return seconds === null ? '沒有紀錄' : formatDuration(seconds)
}
