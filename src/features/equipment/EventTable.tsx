import { useState } from 'react'
import { DataView } from '../../components/DataView'
import { Pagination } from '../../components/Pagination'
import { SelectField } from '../../components/SelectField'
import { formatDateTime, formatDuration } from '../../utils/format'
import { useEvents } from './queries'
import { EVENT_TYPE_LABELS, EVENT_TYPES, STATUS_LABELS, type EquipmentEvent, type EventType } from './types'

const DATA_LABELS: Record<string, string> = {
  temperature: '溫度',
  pressure: '壓力',
  alarmCode: '代碼',
  message: '說明',
  lotId: '批次',
  stepNo: '步驟',
  recipe: '配方',
}

export function EventTable({ equipmentId }: { equipmentId: string }) {
  const [eventType, setEventType] = useState<EventType | ''>('')
  const [page, setPage] = useState(1)
  const events = useEvents(equipmentId, eventType, page)

  function changeType(value: string) {
    setEventType(EVENT_TYPES.find((type) => type === value) ?? '')
    setPage(1)
  }

  return (
    <section className="panel" aria-labelledby="event-title">
      <div className="panel__heading">
        <h2 id="event-title">設備事件</h2>
        <SelectField
          label="類型"
          value={eventType}
          options={[['', '全部'], ...EVENT_TYPES.map((type) => [type, EVENT_TYPE_LABELS[type]] as const)]}
          onChange={changeType}
        />
      </div>
      <DataView query={events} isEmpty={(data) => data.totalItems === 0} empty="沒有這類事件。">
        {(data) => (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">發生時間</th>
                  <th scope="col">類型</th>
                  <th scope="col">回報狀態</th>
                  <th scope="col">內容</th>
                  <th scope="col">送達</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((event) => (
                  <tr key={event.eventId}>
                    <th scope="row">{formatDateTime(event.occurredAt)}</th>
                    <td data-label="類型">{EVENT_TYPE_LABELS[event.eventType]}</td>
                    <td data-label="回報狀態">{event.reportedStatus ? STATUS_LABELS[event.reportedStatus] : '沒有'}</td>
                    <td data-label="內容">{describeData(event)}</td>
                    <td data-label="送達">{describeDelivery(event)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination label="設備事件分頁" data={data} onChange={setPage} />
          </>
        )}
      </DataView>
    </section>
  )
}

function describeData({ payload }: EquipmentEvent): string {
  const entries = Object.entries(payload.data ?? {})
  if (entries.length === 0) return '沒有'
  return entries
    .map(([name, value]) => `${DATA_LABELS[name] ?? name} ${typeof value === 'object' ? JSON.stringify(value) : String(value)}`)
    .join('，')
}

function describeDelivery({ occurredAt, receivedAt, processingStatus }: EquipmentEvent): string {
  const seconds = (Date.parse(receivedAt) - Date.parse(occurredAt)) / 1_000
  const delay = seconds < 1 ? '即時' : `晚 ${formatDuration(seconds)}`
  return processingStatus === 'STALE' ? `${delay}，較舊的事件，沒有更新狀態` : delay
}
