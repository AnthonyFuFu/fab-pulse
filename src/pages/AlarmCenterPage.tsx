import { useState } from 'react'
import { Link } from 'react-router'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { Pagination } from '../components/Pagination'
import { SelectField } from '../components/SelectField'
import { AlarmActionDialog } from '../features/alarms/AlarmActionDialog'
import { UNRESOLVED, useAlarms } from '../features/alarms/queries'
import { SeverityLabel } from '../features/alarms/SeverityLabel'
import {
  ALARM_SEVERITIES,
  ALARM_STATUS_LABELS,
  ALARM_STATUSES,
  ALARM_TYPE_LABELS,
  ALARM_TYPES,
  SEVERITY_LABELS,
  type Alarm,
} from '../features/alarms/types'
import { useAllEquipment } from '../features/equipment/queries'
import { OnDuty } from '../features/stations/OnDuty'
import { useFilterParams } from '../hooks/useFilterParams'
import { formatDateTime, startOfDay, toDateInput } from '../utils/format'

export function AlarmCenterPage() {
  const { text, option, page, update, clear } = useFilterParams()
  const [selected, setSelected] = useState<Alarm | null>(null)
  const [notice, setNotice] = useState('')

  const equipmentId = text('equipmentId')
  // 沒有選擇時只看還需要處理的
  const status = option('status', ['all', ...ALARM_STATUSES])
  const severity = option('severity', ALARM_SEVERITIES)
  const alarmType = option('alarmType', ALARM_TYPES)
  const fromDate = text('from')
  const toDate = text('to')

  const equipment = useAllEquipment()
  const alarms = useAlarms({
    equipmentId,
    status: status === undefined ? UNRESOLVED : status === 'all' ? undefined : [status],
    severity,
    alarmType,
    from: startOfDay(fromDate),
    to: startOfDay(toDate, 1),
    page,
  })

  const knownIds = equipment.data?.items.map((item) => item.equipmentId) ?? []
  const equipmentIds = equipmentId && !knownIds.includes(equipmentId) ? [equipmentId, ...knownIds] : knownIds
  const filtered = Boolean(equipmentId || status || severity || alarmType || fromDate || toDate)

  return (
    <>
      <PageHeading title="警報中心" />
      <div className="filters">
        <SelectField
          label="處理狀態"
          value={status ?? ''}
          options={[
            ['', '未解除'],
            ...ALARM_STATUSES.map((value) => [value, ALARM_STATUS_LABELS[value]] as const),
            ['all', '全部'],
          ]}
          onChange={(value) => update({ status: value })}
        />
        <SelectField
          label="設備"
          value={equipmentId}
          options={[['', '全部'], ...equipmentIds.map((id) => [id, id] as const)]}
          onChange={(value) => update({ equipmentId: value })}
        />
        <SelectField
          label="嚴重程度"
          value={severity ?? ''}
          options={[['', '全部'], ...ALARM_SEVERITIES.map((value) => [value, SEVERITY_LABELS[value]] as const)]}
          onChange={(value) => update({ severity: value })}
        />
        <SelectField
          label="警報類型"
          value={alarmType ?? ''}
          options={[['', '全部'], ...ALARM_TYPES.map((value) => [value, ALARM_TYPE_LABELS[value]] as const)]}
          onChange={(value) => update({ alarmType: value })}
        />
        <label className="field">
          <span>建立日期（起）</span>
          <input type="date" value={fromDate} max={toDate || undefined} onChange={(event) => update({ from: event.target.value })} />
        </label>
        <label className="field">
          <span>建立日期（迄）</span>
          <input type="date" value={toDate} min={fromDate || undefined} onChange={(event) => update({ to: event.target.value })} />
        </label>
        {filtered && (
          <button type="button" className="button--plain" onClick={clear}>
            清除條件
          </button>
        )}
      </div>

      <p className={notice ? 'notice' : undefined} role="status">
        {notice}
      </p>

      <section className="panel" aria-label="警報">
        <DataView
          query={alarms}
          isEmpty={(data) => data.totalItems === 0}
          empty={filtered ? '沒有符合條件的警報。' : '目前沒有未解除的警報。'}
        >
          {(data) => (
            <>
              <table className="data-table data-table--alarms">
                <thead>
                  <tr>
                    <th scope="col">警報</th>
                    <th scope="col">嚴重程度</th>
                    <th scope="col">設備</th>
                    <th scope="col">建立時間</th>
                    <th scope="col">處理狀態</th>
                    <th scope="col">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((alarm) => (
                    <tr key={alarm.id}>
                      <th scope="row">
                        {ALARM_TYPE_LABELS[alarm.alarmType]}
                        <span className="soft">
                          {alarm.message}
                          {alarm.alarmCode && `（${alarm.alarmCode}）`}
                        </span>
                        {alarm.alarmType === 'PROCESS_OUT_OF_CONTROL' && (
                          <Link to={affectedLots(alarm)}>當天經過的批次</Link>
                        )}
                        {alarm.alarmType === 'PROCESS_OVERTIME' && alarm.status !== 'RESOLVED' && (
                          <Link to={`/lots?status=PROCESSING&equipmentId=${encodeURIComponent(alarm.equipmentId)}`}>還沒出站的批次</Link>
                        )}
                      </th>
                      <td data-label="嚴重程度">
                        <SeverityLabel severity={alarm.severity} />
                      </td>
                      <td data-label="設備">
                        <span>
                          <Link to={`/equipment/${encodeURIComponent(alarm.equipmentId)}`}>{alarm.equipmentId}</Link>
                          {alarm.status !== 'RESOLVED' && <OnDuty equipmentId={alarm.equipmentId} />}
                        </span>
                      </td>
                      <td data-label="建立時間" className="nowrap">{formatDateTime(alarm.openedAt)}</td>
                      <td data-label="處理狀態">
                        <span>
                          {ALARM_STATUS_LABELS[alarm.status]}
                          <Handling alarm={alarm} />
                        </span>
                      </td>
                      <td data-label="操作">
                        {alarm.status !== 'RESOLVED' && (
                          <button
                            type="button"
                            className="button--plain"
                            onClick={() => setSelected(alarm)}
                            aria-label={`${alarm.status === 'OPEN' ? '確認' : '解除'} ${alarm.equipmentId} ${ALARM_TYPE_LABELS[alarm.alarmType]}`}
                          >
                            {alarm.status === 'OPEN' ? '確認' : '解除'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination label="警報分頁" data={data} onChange={(next) => update({ page: String(next) })} />
            </>
          )}
        </DataView>
      </section>

      {selected && (
        <AlarmActionDialog
          alarm={selected}
          onClose={() => setSelected(null)}
          onDone={(message) => {
            setSelected(null)
            setNotice(message)
          }}
        />
      )}
    </>
  )
}

/** 數值異常時加工的晶圓可能受影響，連到當天經過這台設備的批次。 */
function affectedLots({ equipmentId, openedAt }: Alarm): string {
  const date = toDateInput(openedAt)
  return `/lots?${new URLSearchParams({ status: 'all', equipmentId, from: date, to: date })}`
}

function Handling({ alarm }: { alarm: Alarm }) {
  if (alarm.status === 'RESOLVED') {
    const operator = alarm.resolvedBy === 'system' ? '系統自動解除' : alarm.resolvedBy
    return (
      <span className="soft">
        {operator}，{alarm.resolvedAt && formatDateTime(alarm.resolvedAt)}
        {alarm.resolutionNote && <br />}
        {alarm.resolutionNote}
      </span>
    )
  }
  if (alarm.status === 'ACKNOWLEDGED') {
    return (
      <span className="soft">
        {alarm.acknowledgedBy}，{alarm.acknowledgedAt && formatDateTime(alarm.acknowledgedAt)}
      </span>
    )
  }
  return null
}
