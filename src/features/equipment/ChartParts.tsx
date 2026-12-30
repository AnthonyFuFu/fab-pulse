import type { ReactNode } from 'react'
import { timeTicks } from './timeScale'

export function TimeAxis({ from, to }: { from: number; to: number }) {
  const ticks = timeTicks(from, to)
  return (
    <div className={ticks.length > 5 ? 'time-axis time-axis--crowded' : 'time-axis'} aria-hidden="true">
      {ticks.map(({ position, label }) => (
        <span key={position} style={{ left: `${position}%` }}>
          {label}
        </span>
      ))}
    </div>
  )
}

/** 靠近右邊時往左展開，不會超出畫面。 */
export function ChartTooltip({ position, children }: { position: number; children: ReactNode }) {
  const side = position > 50 ? 'left' : 'right'
  return (
    <div className={`chart-tooltip chart-tooltip--${side}`} style={{ left: `${position}%` }}>
      {children}
    </div>
  )
}
