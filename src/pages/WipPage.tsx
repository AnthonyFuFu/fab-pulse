import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { ShareBar } from '../components/ShareBar'
import { LineChart } from '../features/equipment/LineChart'
import { RangePicker } from '../features/equipment/RangePicker'
import type { TimeRange } from '../features/equipment/types'
import { useWip, type Wip } from '../features/wip/queries'
import { formatDuration } from '../utils/format'

export function WipPage() {
  const [range, setRange] = useState<TimeRange>('24h')
  const wip = useWip(range)

  return (
    <>
      <PageHeading title="在製品（WIP）" />
      <p className="summary">已經投片、還沒完成的批次。包含等待判定的扣留批次。</p>

      <section className="panel" aria-labelledby="release-title">
        <div className="panel__heading">
          <h2 id="release-title">投片建議</h2>
          <span>只供參考，系統不控制投片</span>
        </div>
        <DataView query={wip}>{({ release }) => <ReleaseAdvice release={release} />}</DataView>
      </section>

      <RangePicker value={range} onChange={setRange} />

      <section className="panel" aria-labelledby="flow-title">
        <div className="panel__heading">
          <h2 id="flow-title">在製量與生產週期</h2>
        </div>
        <DataView query={wip}>{(data) => <Flow wip={data} />}</DataView>
      </section>

      <section className="panel" aria-labelledby="group-title">
        <div className="panel__heading">
          <h2 id="group-title">各站在製量</h2>
          <span>依製程順序，利用率是加工批次的時間</span>
        </div>
        <DataView query={wip} isEmpty={(data) => data.groups.length === 0} empty="還沒有登記任何設備種類。">
          {(data) => <GroupTable wip={data} />}
        </DataView>
      </section>
    </>
  )
}

function ReleaseAdvice({ release }: { release: Wip['release'] }) {
  return (
    <p className="advice">
      <span className={release.advised ? 'lot-status lot-status--completed' : 'lot-status lot-status--hold'}>
        {release.advised ? '可以投片' : '暫停投片'}
      </span>
      <span>{release.reason}</span>
    </p>
  )
}

function Flow({ wip }: { wip: Wip }) {
  return (
    <>
      <dl className="figures">
        <Figure name="目前在製" note={`等待 ${wip.waiting}，加工 ${wip.processing}，扣留 ${wip.onHold}`}>
          {wip.waiting + wip.processing + wip.onHold} 批
        </Figure>
        <Figure name="平均在製">{wip.averageWip.toFixed(1)} 批</Figure>
        <Figure name="完成">{wip.completedLots} 批</Figure>
        <Figure name="平均生產週期" note={wip.averageProcessSeconds === null ? undefined : `其中加工 ${formatDuration(wip.averageProcessSeconds)}`}>
          {wip.averageCycleSeconds === null ? '沒有紀錄' : formatDuration(wip.averageCycleSeconds)}
        </Figure>
      </dl>
      {wip.littleCycleSeconds !== null && (
        <p className="soft flow-note">
          用 Little&apos;s Law 推算的週期是 {formatDuration(wip.littleCycleSeconds)}（平均在製量 ÷ 產出速率）；比實際的平均週期長很多時，代表有批次卡在產線上，或在製量正在增加。
        </p>
      )}
      <LineChart
        title="在製批數"
        from={Date.parse(wip.from)}
        to={Date.parse(wip.to)}
        points={wip.trend.map(({ time, lots }) => ({ time: Date.parse(time), value: lots }))}
        gapMs={Infinity}
        detail="目前與平均的數量請看上方文字"
      />
    </>
  )
}

function Figure({ name, note, children }: { name: string; note?: string; children: ReactNode }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>
        {children}
        {note && <small>{note}</small>}
      </dd>
    </div>
  )
}

function GroupTable({ wip }: { wip: Wip }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th scope="col">站別</th>
          <th scope="col">可用設備</th>
          <th scope="col">等待</th>
          <th scope="col">加工中</th>
          <th scope="col">扣留</th>
          <th scope="col">利用率</th>
        </tr>
      </thead>
      <tbody>
        {wip.groups.map((group) => (
          <tr key={group.code}>
            <th scope="row">
              <Link to={`/equipment?keyword=${encodeURIComponent(`${group.code}-`)}`}>{group.name}</Link>
              {group.name === wip.release.bottleneckGroup && <span className="soft">瓶頸站</span>}
            </th>
            <td data-label="可用設備">
              <span className={group.available === 0 ? 'form-error' : undefined}>
                {group.available} 台，共 {group.equipmentTotal} 台
              </span>
            </td>
            <td data-label="等待">{group.waiting} 批</td>
            <td data-label="加工中">{group.processing} 批</td>
            <td data-label="扣留">{group.onHold} 批</td>
            <td data-label="利用率">
              <ShareBar part={group.utilization} whole={1} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
