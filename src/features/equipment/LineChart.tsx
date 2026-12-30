import { formatDateTime } from '../../utils/format'
import { ChartTooltip, TimeAxis } from './ChartParts'
import { percentOf, valueTicks } from './timeScale'
import { usePlotPointer } from './usePlotPointer'

export interface Point {
  time: number
  value: number
}

interface LineChartProps {
  title: string
  from: number
  to: number
  points: Point[]
  /** 相隔超過這麼久沒有資料就斷開，不畫出不存在的數值。 */
  gapMs: number
  /** 折線圖下方要有表格或文字，不能只靠圖表達。 */
  detail: string
}

export function LineChart({ title, from, to, points, gapMs, detail }: LineChartProps) {
  const { ratio, handlers } = usePlotPointer()
  const latest = points.at(-1)
  if (!latest) return <p className="empty-note">這段時間沒有{title}資料。</p>

  const ticks = valueTicks(points.map(({ value }) => value))
  const low = ticks[0]
  const high = ticks[ticks.length - 1]
  const x = (point: Point) => percentOf(point.time, from, to)
  const y = (value: number) => 100 - ((value - low) / (high - low)) * 100

  const path = points
    .map((point, index) => {
      const connected = index > 0 && point.time - points[index - 1].time <= gapMs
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
        <div className="reading-chart__plot" role="img" aria-label={`${title}折線圖，${detail}`} {...handlers}>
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
