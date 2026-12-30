import { formatDateTime } from '../../utils/format'
import { ChartTooltip, TimeAxis } from './ChartParts'
import { percentOf, valueTicks } from './timeScale'
import type { Readings } from './types'
import { usePlotPointer } from './usePlotPointer'

/** 相隔超過三個時段沒有資料就斷開，不畫出不存在的數值。 */
const GAP_INTERVALS = 3

interface Point {
  time: number
  value: number
}

interface ReadingChartProps {
  title: string
  field: 'temperature' | 'pressure'
  readings: Readings
}

export function ReadingChart({ title, field, readings }: ReadingChartProps) {
  const { ratio, handlers } = usePlotPointer()
  const from = Date.parse(readings.from)
  const to = Date.parse(readings.to)
  const points = readings.items.flatMap<Point>((item) => {
    const value = item[field]
    return value === null ? [] : [{ time: Date.parse(item.time), value }]
  })
  const latest = points.at(-1)
  if (!latest) return <p className="empty-note">這段時間沒有{title}資料。</p>

  const ticks = valueTicks(points.map(({ value }) => value))
  const low = ticks[0]
  const high = ticks[ticks.length - 1]
  const x = (point: Point) => percentOf(point.time, from, to)
  const y = (value: number) => 100 - ((value - low) / (high - low)) * 100

  const gap = GAP_INTERVALS * readings.intervalSeconds * 1_000
  const path = points
    .map((point, index) => {
      const connected = index > 0 && point.time - points[index - 1].time <= gap
      const position = `${x(point)} ${y(point.value)}`
      return connected ? `L${position}` : `M${position}L${position}`
    })
    .join('')

  const pointed = ratio === null ? undefined : nearest(points, from + ratio * (to - from))

  return (
    <figure className="reading-chart">
      <figcaption>
        <span>{title}</span>
        <span className="reading-chart__latest">最近一筆 {latest.value}</span>
      </figcaption>
      <div className="reading-chart__body">
        <div className="value-axis" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} style={{ top: `${y(tick)}%` }}>
              {tick}
            </span>
          ))}
        </div>
        <div className="reading-chart__plot" role="img" aria-label={`${title}折線圖，詳細數值請看下方表格`} {...handlers}>
          {ticks.map((tick) => (
            <span key={tick} className="grid-line" style={{ top: `${y(tick)}%` }} />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={path} vectorEffect="non-scaling-stroke" />
          </svg>
          {pointed && (
            <>
              <span className="crosshair" style={{ left: `${x(pointed)}%` }} />
              <span className="chart-dot" style={{ left: `${x(pointed)}%`, top: `${y(pointed.value)}%` }} />
              <ChartTooltip position={x(pointed)}>
                <strong>{pointed.value}</strong>
                <span>{formatDateTime(pointed.time)}</span>
              </ChartTooltip>
            </>
          )}
        </div>
        <TimeAxis from={from} to={to} />
      </div>
    </figure>
  )
}

function nearest(points: Point[], time: number): Point {
  return points.reduce((best, point) => (Math.abs(point.time - time) < Math.abs(best.time - time) ? point : best))
}
