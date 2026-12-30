import { Link } from 'react-router'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { SelectField } from '../components/SelectField'
import { TimeAxis } from '../features/equipment/ChartParts'
import { StatusBar } from '../features/equipment/StatusBar'
import { StatusLegend } from '../features/equipment/StatusLegend'
import type { StatusSegment } from '../features/equipment/types'
import { BarChart } from '../features/monitoring/BarChart'
import { useMonitoring, type Monitoring } from '../features/monitoring/queries'
import { useFilterParams } from '../hooks/useFilterParams'
import { formatDateTime, formatPercent } from '../utils/format'

const HOURS = ['1', '6', '24'] as const

const CHARTS = [
  { field: 'completedSteps', title: '完成的加工步驟', unit: '步' },
  { field: 'completedLots', title: '完成的批次', unit: '批' },
  { field: 'heldLots', title: '被扣留的批次', unit: '批' },
  { field: 'alarms', title: '新的警報', unit: '筆' },
] as const

export function MonitoringPage() {
  const { option, update } = useFilterParams()
  const hours = option('hours', HOURS) ?? '6'
  const monitoring = useMonitoring(hours)

  return (
    <>
      <PageHeading title="監控" />
      <p className="summary">全廠設備與生產隨時間的變化，每 15 秒更新一次。</p>
      <div className="filters">
        <SelectField
          label="時間範圍"
          value={hours}
          options={HOURS.map((value) => [value, `最近 ${value} 小時`] as const)}
          onChange={(value) => update({ hours: value })}
        />
      </div>

      <section className="panel" aria-labelledby="timeline-title">
        <div className="panel__heading">
          <h2 id="timeline-title">設備狀態時間軸</h2>
          <span>右邊是運行時間的比例</span>
        </div>
        <DataView query={monitoring} isEmpty={(data) => data.equipment.length === 0} empty="還沒有登記任何設備。">
          {(data) => <Timelines monitoring={data} />}
        </DataView>
      </section>

      <section className="panel" aria-labelledby="output-title">
        <div className="panel__heading">
          <h2 id="output-title">生產與異常</h2>
        </div>
        <DataView query={monitoring}>{(data) => <Charts monitoring={data} />}</DataView>
      </section>
    </>
  )
}

function Timelines({ monitoring }: { monitoring: Monitoring }) {
  const from = Date.parse(monitoring.from)
  const to = Date.parse(monitoring.to)
  return (
    <>
      <ul className="timeline-list">
        {monitoring.equipment.map(({ equipmentId, segments }) => {
          const running = formatPercent(runningMs(segments), to - from)
          return (
            <li key={equipmentId}>
              <Link to={`/equipment/${encodeURIComponent(equipmentId)}`}>{equipmentId}</Link>
              <StatusBar label={`${equipmentId} 的狀態時間軸`} from={from} to={to} segments={segments} />
              <span className="timeline-list__share">{running}</span>
            </li>
          )
        })}
        <li aria-hidden="true">
          <span />
          <TimeAxis from={from} to={to} />
          <span />
        </li>
      </ul>
      <StatusLegend />
    </>
  )
}

function runningMs(segments: StatusSegment[]): number {
  return segments
    .filter(({ status }) => status === 'RUN')
    .reduce((sum, { startedAt, endedAt }) => sum + Date.parse(endedAt) - Date.parse(startedAt), 0)
}

function Charts({ monitoring }: { monitoring: Monitoring }) {
  const { intervals, intervalSeconds } = monitoring
  return (
    <>
      <div className="charts">
        {CHARTS.map(({ field, title, unit }) => (
          <BarChart
            key={field}
            title={title}
            unit={unit}
            from={Date.parse(monitoring.from)}
            to={Date.parse(monitoring.to)}
            intervalMs={intervalSeconds * 1_000}
            bars={intervals.map((interval) => ({ time: Date.parse(interval.time), value: interval[field] }))}
          />
        ))}
      </div>
      <details className="reading-table">
        <summary>用表格查看（每 {intervalSeconds / 60} 分鐘一筆）</summary>
        <div className="reading-table__scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">開始時間</th>
                <th scope="col">步驟</th>
                <th scope="col">完成</th>
                <th scope="col">扣留</th>
                <th scope="col">警報</th>
              </tr>
            </thead>
            <tbody>
              {intervals.toReversed().map((interval) => (
                <tr key={interval.time}>
                  <td>{formatDateTime(interval.time)}</td>
                  {CHARTS.map(({ field }) => (
                    <td key={field}>{interval[field]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  )
}
