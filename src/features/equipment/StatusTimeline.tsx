import { formatDateTime, formatDuration } from '../../utils/format'
import { ChartTooltip, TimeAxis } from './ChartParts'
import { percentOf } from './timeScale'
import { EQUIPMENT_STATUSES, STATUS_LABELS, type EquipmentMetrics } from './types'
import { StatusLabel } from './StatusLabel'
import { usePlotPointer } from './usePlotPointer'

export function StatusTimeline({ metrics }: { metrics: EquipmentMetrics }) {
  const { ratio, handlers } = usePlotPointer()
  const from = Date.parse(metrics.from)
  const to = Date.parse(metrics.to)
  const pointedAt = ratio === null ? null : from + ratio * (to - from)
  const pointed =
    pointedAt === null
      ? undefined
      : metrics.segments.find(({ startedAt, endedAt }) => Date.parse(startedAt) <= pointedAt && pointedAt <= Date.parse(endedAt))

  return (
    <div>
      <div className="timeline" role="img" aria-label="狀態時間軸，詳細內容請看下方的狀態紀錄" {...handlers}>
        <div className="timeline__bar">
          {metrics.segments.map(({ status, startedAt, endedAt }) => {
            const start = percentOf(Date.parse(startedAt), from, to)
            return (
              <span
                key={startedAt}
                className={`timeline__segment status-fill--${status.toLowerCase()}`}
                style={{ left: `${start}%`, width: `${percentOf(Date.parse(endedAt), from, to) - start}%` }}
              />
            )
          })}
        </div>
        {pointed && ratio !== null && (
          <ChartTooltip position={ratio * 100}>
            <strong>{STATUS_LABELS[pointed.status]}</strong>
            <span>{formatDuration((Date.parse(pointed.endedAt) - Date.parse(pointed.startedAt)) / 1_000)}</span>
            <span>
              {formatDateTime(pointed.startedAt)} 至 {formatDateTime(pointed.endedAt)}
            </span>
          </ChartTooltip>
        )}
      </div>
      <TimeAxis from={from} to={to} />
      <ul className="legend">
        {EQUIPMENT_STATUSES.map((status) => (
          <li key={status}>
            <StatusLabel status={status} />
          </li>
        ))}
      </ul>
    </div>
  )
}
