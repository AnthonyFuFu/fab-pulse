import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { EventTable } from '../features/equipment/EventTable'
import { useEquipment, useMetrics, useReadings } from '../features/equipment/queries'
import { E10Statistics } from '../features/equipment/E10Statistics'
import { RangePicker } from '../features/equipment/RangePicker'
import { ReadingChart } from '../features/equipment/ReadingChart'
import { StatusHistoryTable } from '../features/equipment/StatusHistoryTable'
import { StatusLabel } from '../features/equipment/StatusLabel'
import { StatusTimeline } from '../features/equipment/StatusTimeline'
import { TimeStatistics } from '../features/equipment/TimeStatistics'
import { StationContacts } from '../features/stations/StationContacts'
import type { Equipment, Readings, TimeRange } from '../features/equipment/types'
import { formatDateTime, formatDuration } from '../utils/format'

export function EquipmentDetailPage() {
  const { equipmentId = '' } = useParams()
  // 換一台設備時全部重新開始，不留下前一台的頁碼與篩選
  return <EquipmentDetail key={equipmentId} equipmentId={equipmentId} />
}

function EquipmentDetail({ equipmentId }: { equipmentId: string }) {
  const [range, setRange] = useState<TimeRange>('24h')
  const equipment = useEquipment(equipmentId)
  const missing = equipment.error instanceof ApiError && equipment.error.status === 404

  return (
    <>
      <Link className="back-link" to="/equipment">
        回設備列表
      </Link>
      <PageHeading title={equipmentId}>{equipment.data && <StatusLabel status={equipment.data.currentStatus} />}</PageHeading>

      {missing ? (
        <div className="panel data-state">找不到這台設備，請回設備列表重新選擇。</div>
      ) : (
        <>
          <section className="panel" aria-label="設備資訊">
            <DataView query={equipment}>
              {(data) => <EquipmentInfo equipment={data} />}
            </DataView>
          </section>
          <StationContacts isResponsible={(station) => station.equipmentIds.includes(equipmentId)} />
          <RangeStatistics equipmentId={equipmentId} range={range} onRangeChange={setRange} />
          <StatusHistoryTable equipmentId={equipmentId} />
          <EventTable equipmentId={equipmentId} />
        </>
      )}
    </>
  )
}

function EquipmentInfo({ equipment }: { equipment: Equipment }) {
  const { equipmentId, name, lineId, location, lastReceivedAt, unresolvedAlarmCount } = equipment
  return (
    <dl className="figures figures--info">
      <Info name="名稱">{name}</Info>
      <Info name="產線">{lineId}</Info>
      <Info name="位置">{location ?? '未設定'}</Info>
      <Info name="最後回報">
        {lastReceivedAt ? formatDateTime(lastReceivedAt) : '尚未回報'}
      </Info>
      <Info name="未解除警報">
        {unresolvedAlarmCount > 0 ? (
          <Link to={`/alarms?equipmentId=${encodeURIComponent(equipmentId)}`}>{unresolvedAlarmCount} 筆</Link>
        ) : (
          '沒有'
        )}
      </Info>
      <Info name="加工過的批次">
        <Link to={`/lots?status=all&equipmentId=${encodeURIComponent(equipmentId)}`}>查看</Link>
      </Info>
    </dl>
  )
}

function Info({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{children}</dd>
    </div>
  )
}

interface RangeStatisticsProps {
  equipmentId: string
  range: TimeRange
  onRangeChange: (range: TimeRange) => void
}

/** 上方選擇的時間範圍，同時套用到統計、時間軸與感測數值。 */
function RangeStatistics({ equipmentId, range, onRangeChange }: RangeStatisticsProps) {
  const metrics = useMetrics(equipmentId, range)
  const readings = useReadings(equipmentId, range)

  return (
    <>
      <RangePicker value={range} onChange={onRangeChange} />

      <section className="panel" aria-labelledby="time-title">
        <div className="panel__heading">
          <h2 id="time-title">運行與停機時間</h2>
        </div>
        <DataView query={metrics}>
          {(data) => (
            <>
              <TimeStatistics metrics={data} />
              <StatusTimeline metrics={data} />
            </>
          )}
        </DataView>
      </section>

      <section className="panel" aria-labelledby="e10-title">
        <div className="panel__heading">
          <h2 id="e10-title">時間用途</h2>
          <span>依 SEMI E10 分類</span>
        </div>
        <DataView query={metrics}>{(data) => <E10Statistics times={data.e10} />}</DataView>
        <Link className="panel__more" to={`/loans?equipmentId=${encodeURIComponent(equipmentId)}`}>
          這台設備的借用紀錄
        </Link>
      </section>

      <section className="panel" aria-labelledby="reading-title">
        <div className="panel__heading">
          <h2 id="reading-title">感測數值</h2>
          {readings.data && <span>每點為 {formatDuration(readings.data.intervalSeconds)}的平均</span>}
        </div>
        <DataView query={readings} isEmpty={(data) => data.items.length === 0} empty="這段時間沒有感測數值。">
          {(data) => (
            <>
              <div className="charts">
                <ReadingChart title="溫度" field="temperature" readings={data} />
                <ReadingChart title="壓力" field="pressure" readings={data} />
              </div>
              <ReadingTable readings={data} />
            </>
          )}
        </DataView>
      </section>
    </>
  )
}

function ReadingTable({ readings }: { readings: Readings }) {
  return (
    <details className="reading-table">
      <summary>用表格看數值</summary>
      <div className="reading-table__scroll" tabIndex={0} role="region" aria-label="感測數值表格">
        <table>
          <thead>
            <tr>
              <th scope="col">時間</th>
              <th scope="col">溫度</th>
              <th scope="col">壓力</th>
            </tr>
          </thead>
          <tbody>
            {readings.items.toReversed().map(({ time, temperature, pressure }) => (
              <tr key={time}>
                <td>{formatDateTime(time)}</td>
                <td>{temperature ?? '沒有資料'}</td>
                <td>{pressure ?? '沒有資料'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
