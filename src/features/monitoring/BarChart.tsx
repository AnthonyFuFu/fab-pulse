import { formatDateTime } from '../../utils/format'
import { ChartTooltip, TimeAxis } from '../equipment/ChartParts'
import { percentOf, valueTicks } from '../equipment/timeScale'
import { usePlotPointer } from '../equipment/usePlotPointer'

interface BarChartProps {
  title: string
  unit: string
  from: number
  to: number
  intervalMs: number
  bars: { time: number; value: number }[]
}

/** 每個時段一根長條；最後一段還在進行，所以比較窄。 */
export function BarChart({ title, unit, from, to, intervalMs, bars }: BarChartProps) {
  const { ratio, handlers } = usePlotPointer()
  const total = bars.reduce((sum, { value }) => sum + value, 0)
  // 數量都是整數；全部是 0 時仍畫出 0 到 1 的刻度
  const ticks = valueTicks([0, ...bars.map(({ value }) => value)]).filter(Number.isInteger)
  const high = ticks[ticks.length - 1]
  const pointedAt = ratio === null ? null : from + ratio * (to - from)
  const pointed = pointedAt === null ? undefined : bars.find(({ time }) => time <= pointedAt && pointedAt < time + intervalMs)

  return (
    <figure className="reading-chart">
      <figcaption>
        <span>{title}</span>
        <span className="reading-chart__latest">
          共 {total.toLocaleString('zh-TW')} {unit}
        </span>
      </figcaption>
      <div className="reading-chart__body">
        <div className="value-axis" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} style={{ top: `${100 - (tick / high) * 100}%` }}>
              {tick}
            </span>
          ))}
        </div>
        <div className="reading-chart__plot" role="img" aria-label={`${title}長條圖，詳細數值請看下方表格`} {...handlers}>
          {ticks.map((tick) => (
            <span key={tick} className="grid-line" style={{ top: `${100 - (tick / high) * 100}%` }} />
          ))}
          {bars.map((bar) => {
            const start = percentOf(bar.time, from, to)
            return (
              <span
                key={bar.time}
                className={bar === pointed ? 'bar bar--pointed' : 'bar'}
                style={{
                  left: `${start}%`,
                  width: `${percentOf(bar.time + intervalMs, from, to) - start}%`,
                  height: `${(bar.value / high) * 100}%`,
                }}
              />
            )
          })}
          {pointed && (
            <ChartTooltip position={percentOf(pointed.time + intervalMs / 2, from, to)}>
              <strong>
                {pointed.value} {unit}
              </strong>
              <span>
                {formatDateTime(pointed.time)} 至 {formatDateTime(Math.min(pointed.time + intervalMs, to))}
              </span>
            </ChartTooltip>
          )}
        </div>
        <TimeAxis from={from} to={to} />
      </div>
    </figure>
  )
}
