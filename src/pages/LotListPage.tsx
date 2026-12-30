import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { Pagination } from '../components/Pagination'
import { SelectField } from '../components/SelectField'
import { useAllEquipment } from '../features/equipment/queries'
import { LotStatusLabel } from '../features/lots/LotStatusLabel'
import { StepTimer } from '../features/lots/StepTimer'
import { UNFINISHED, useLots } from '../features/lots/queries'
import { DISPOSITION_LABELS, HOLD_REASON_LABELS, LOT_STATUS_LABELS, LOT_STATUSES, type Lot } from '../features/lots/types'
import { useFilterParams } from '../hooks/useFilterParams'
import { formatDateTime, startOfDay } from '../utils/format'

export function LotListPage() {
  const { text, option, page, update, clear } = useFilterParams()
  // 沒有選擇時只看還沒結束的
  const status = option('status', ['all', ...LOT_STATUSES])
  const equipmentId = text('equipmentId')
  const materialLotId = text('materialLotId')
  const keyword = text('keyword')
  const fromDate = text('from')
  const toDate = text('to')

  const equipment = useAllEquipment()
  const lots = useLots({
    status: status === undefined ? UNFINISHED : status === 'all' ? undefined : [status],
    equipmentId,
    materialLotId,
    keyword,
    from: startOfDay(fromDate),
    to: startOfDay(toDate, 1),
    page,
  })

  const knownIds = equipment.data?.items.map((item) => item.equipmentId) ?? []
  const equipmentIds = equipmentId && !knownIds.includes(equipmentId) ? [equipmentId, ...knownIds] : knownIds
  const filtered = Boolean(status || equipmentId || materialLotId || keyword || fromDate || toDate)
  const dateName = equipmentId ? '加工日期' : '投片日期'

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    update({ keyword: String(new FormData(event.currentTarget).get('keyword')).trim() })
  }

  return (
    <>
      <PageHeading title="批次" />
      {materialLotId && <p className="summary">只顯示用過原料 {materialLotId} 的批次。</p>}
      <div className="filters">
        {/* 網址的關鍵字改變時重新帶入輸入框 */}
        <form key={keyword} className="search" role="search" onSubmit={search}>
          <label className="field">
            <span>搜尋批次編號</span>
            <input name="keyword" type="search" maxLength={50} defaultValue={keyword} />
          </label>
          <button type="submit">搜尋</button>
        </form>
        <SelectField
          label="狀態"
          value={status ?? ''}
          options={[
            ['', '還沒結束'],
            ...LOT_STATUSES.map((value) => [value, LOT_STATUS_LABELS[value]] as const),
            ['all', '全部'],
          ]}
          onChange={(value) => update({ status: value })}
        />
        <SelectField
          label="經過的設備"
          value={equipmentId}
          options={[['', '全部'], ...equipmentIds.map((id) => [id, id] as const)]}
          onChange={(value) => update({ equipmentId: value })}
        />
        <label className="field">
          <span>{dateName}（起）</span>
          <input type="date" value={fromDate} max={toDate || undefined} onChange={(event) => update({ from: event.target.value })} />
        </label>
        <label className="field">
          <span>{dateName}（迄）</span>
          <input type="date" value={toDate} min={fromDate || undefined} onChange={(event) => update({ to: event.target.value })} />
        </label>
        {filtered && (
          <button type="button" className="button--plain" onClick={clear}>
            清除條件
          </button>
        )}
      </div>

      <section className="panel" aria-label="批次">
        <DataView
          query={lots}
          isEmpty={(data) => data.totalItems === 0}
          empty={filtered ? '沒有符合條件的批次。' : '目前沒有生產中的批次。'}
        >
          {(data) => (
            <>
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">批次</th>
                    <th scope="col">狀態</th>
                    <th scope="col">目前步驟</th>
                    <th scope="col">說明</th>
                    <th scope="col">最後進度</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((lot) => (
                    <tr key={lot.lotId}>
                      <th scope="row">
                        <Link to={`/lots/${encodeURIComponent(lot.lotId)}`}>{lot.lotId}</Link>
                        <span className="soft">{lot.waferCount} 片</span>
                      </th>
                      <td data-label="狀態">
                        <LotStatusLabel status={lot.status} />
                      </td>
                      <td data-label="目前步驟">
                        <span>
                          {lot.currentStepName}
                          <span className="soft">
                            第 {lot.currentStepNo} 步，共 {lot.totalSteps} 步
                          </span>
                        </span>
                      </td>
                      <td data-label="說明">
                        <Note lot={lot} />
                      </td>
                      <td data-label="最後進度" className="nowrap">
                        {formatDateTime(lot.lastProgressAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination label="批次分頁" data={data} onChange={(next) => update({ page: String(next) })} />
            </>
          )}
        </DataView>
      </section>
    </>
  )
}

function Note({ lot }: { lot: Lot }) {
  if (lot.holdReason) {
    return (
      <span>
        {HOLD_REASON_LABELS[lot.holdReason]}
        {lot.disposition && `，判定${DISPOSITION_LABELS[lot.disposition]}`}
        <span className="soft">{lot.holdMessage}</span>
      </span>
    )
  }
  if (lot.stepDueAt) {
    return <StepTimer lot={lot} compact />
  }
  if (lot.queueDeadline) {
    return <span>最晚 {formatDateTime(lot.queueDeadline)} 開始</span>
  }
  return lot.reworkCount > 0 ? `重工過 ${lot.reworkCount} 次` : '沒有'
}
