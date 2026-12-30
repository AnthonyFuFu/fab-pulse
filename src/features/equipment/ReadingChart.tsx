import { LineChart } from './LineChart'
import type { Readings } from './types'

const GAP_INTERVALS = 3

interface ReadingChartProps {
  title: string
  field: 'temperature' | 'pressure'
  readings: Readings
}

export function ReadingChart({ title, field, readings }: ReadingChartProps) {
  const points = readings.items.flatMap((item) => {
    const value = item[field]
    return value === null ? [] : [{ time: Date.parse(item.time), value }]
  })
  return (
    <LineChart
      title={title}
      from={Date.parse(readings.from)}
      to={Date.parse(readings.to)}
      points={points}
      gapMs={GAP_INTERVALS * readings.intervalSeconds * 1_000}
      detail="詳細數值請看下方表格"
    />
  )
}
