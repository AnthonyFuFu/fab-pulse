import { formatDateTime, formatDuration } from '../../utils/format'
import { ChartTooltip } from './ChartParts'
import { percentOf } from './timeScale'
import { STATUS_LABELS, type StatusSegment } from './types'
import { usePlotPointer } from './usePlotPointer'

interface StatusBarProps {
  label: string
  from: number
  to: number
  segments: StatusSegment[]
}

/** 一台設備的狀態時間軸；指到的那一段顯示狀態與時間。 */
export function StatusBar({ label, from, to, segments }: StatusBarProps) {
  const { ratio, handlers } = usePlotPointer()
  const pointedAt = ratio === null ? null : from + ratio * (to - from)
  const pointed =
    pointedAt === null
      ? undefined
      : segments.find(({ startedAt, endedAt }) => Date.parse(startedAt) <= pointedAt && pointedAt <= Date.parse(endedAt))

  return (
    <div className="timeline" role="img" aria-label={label} {...handlers}>
      <div className="timeline__bar">
        {segments.map(({ status, startedAt, endedAt }) => {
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
  )
}
