import { TimeAxis } from './ChartParts'
import { StatusBar } from './StatusBar'
import { StatusLegend } from './StatusLegend'
import type { EquipmentMetrics } from './types'

export function StatusTimeline({ metrics }: { metrics: EquipmentMetrics }) {
  const from = Date.parse(metrics.from)
  const to = Date.parse(metrics.to)

  return (
    <div>
      <StatusBar label="狀態時間軸，詳細內容請看下方的狀態紀錄" from={from} to={to} segments={metrics.segments} />
      <TimeAxis from={from} to={to} />
      <StatusLegend />
    </div>
  )
}
