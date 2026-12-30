import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { Pagination } from '../components/Pagination'
import { SelectField } from '../components/SelectField'
import { useEquipmentList, useLines } from '../features/equipment/queries'
import { StatusLabel } from '../features/equipment/StatusLabel'
import { EQUIPMENT_STATUSES, STATUS_LABELS } from '../features/equipment/types'
import { useFilterParams } from '../hooks/useFilterParams'
import { formatAgo, formatDateTime } from '../utils/format'

const SORTS = [
  ['', '設備代碼'],
  ['lineId,asc', '產線'],
  ['currentStatus,asc', '狀態'],
  ['lastReceivedAt,desc', '最近回報'],
] as const

export function EquipmentListPage() {
  const { text, option, page, update, clear } = useFilterParams()
  const status = option('status', EQUIPMENT_STATUSES)
  const sort = option('sort', SORTS.map(([value]) => value))
  const lineId = text('lineId')
  const keyword = text('keyword')
  const lines = useLines()
  const equipment = useEquipmentList({ status, lineId, keyword, sort, page })
  const filtered = Boolean(status || lineId || keyword)

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    update({ keyword: String(new FormData(event.currentTarget).get('keyword')).trim() })
  }

  return (
    <>
      <PageHeading title="設備列表" />
      <div className="filters">
        {/* 網址的關鍵字改變時（例如上一頁或清除），重新帶入輸入框 */}
        <form key={keyword} className="search" role="search" onSubmit={search}>
          <label className="field">
            <span>搜尋代碼或名稱</span>
            <input name="keyword" type="search" maxLength={100} defaultValue={keyword} />
          </label>
          <button type="submit">搜尋</button>
        </form>
        <SelectField
          label="產線"
          value={lineId}
          options={[['', '全部'], ...(lines.data ?? (lineId ? [lineId] : [])).map((line) => [line, line] as const)]}
          onChange={(value) => update({ lineId: value })}
        />
        <SelectField
          label="狀態"
          value={status ?? ''}
          options={[['', '全部'], ...EQUIPMENT_STATUSES.map((value) => [value, STATUS_LABELS[value]] as const)]}
          onChange={(value) => update({ status: value })}
        />
        <SelectField label="排序" value={sort ?? ''} options={SORTS} onChange={(value) => update({ sort: value })} />
      </div>

      <section className="panel" aria-label="設備">
        <DataView
          query={equipment}
          isEmpty={(data) => data.totalItems === 0}
          empty={
            filtered ? (
              <>
                <p>沒有符合條件的設備。</p>
                <button type="button" className="button--plain" onClick={clear}>
                  清除條件
                </button>
              </>
            ) : (
              '還沒有登記任何設備。'
            )
          }
        >
          {(data) => (
            <>
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">設備</th>
                    <th scope="col">產線</th>
                    <th scope="col">狀態</th>
                    <th scope="col">最後回報</th>
                    <th scope="col" className="number">
                      未解除警報
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.equipmentId}>
                      <th scope="row">
                        <Link to={`/equipment/${encodeURIComponent(item.equipmentId)}`}>{item.equipmentId}</Link>
                        <span className="soft">{item.name}</span>
                      </th>
                      <td data-label="產線">{item.lineId}</td>
                      <td data-label="狀態">
                        <StatusLabel status={item.currentStatus} />
                      </td>
                      <td data-label="最後回報">
                        {item.lastReceivedAt ? (
                          <time dateTime={item.lastReceivedAt} title={formatDateTime(item.lastReceivedAt)}>
                            {formatAgo(item.lastReceivedAt, equipment.dataUpdatedAt)}
                          </time>
                        ) : (
                          '尚未回報'
                        )}
                      </td>
                      <td data-label="未解除警報" className="number">
                        {item.unresolvedAlarmCount > 0 ? (
                          <Link
                            to={`/alarms?equipmentId=${encodeURIComponent(item.equipmentId)}`}
                            aria-label={`${item.equipmentId} 有 ${item.unresolvedAlarmCount} 筆未解除警報`}
                          >
                            {item.unresolvedAlarmCount}
                          </Link>
                        ) : (
                          0
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination label="設備分頁" data={data} onChange={(next) => update({ page: String(next) })} />
            </>
          )}
        </DataView>
      </section>
    </>
  )
}
