import { useState } from 'react'
import { DataView } from '../../components/DataView'
import { Pagination } from '../../components/Pagination'
import { formatDateTime, formatDuration } from '../../utils/format'
import { useStatusHistory } from './queries'
import { StatusLabel } from './StatusLabel'

export function StatusHistoryTable({ equipmentId }: { equipmentId: string }) {
  const [page, setPage] = useState(1)
  const history = useStatusHistory(equipmentId, page)

  return (
    <section className="panel" aria-labelledby="history-title">
      <div className="panel__heading">
        <h2 id="history-title">狀態紀錄</h2>
      </div>
      <DataView query={history} isEmpty={(data) => data.totalItems === 0} empty="還沒有狀態紀錄。">
        {(data) => (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">狀態</th>
                  <th scope="col">開始</th>
                  <th scope="col">結束</th>
                  <th scope="col">持續時間</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map(({ newStatus, startedAt, endedAt }) => (
                  <tr key={`${startedAt}-${newStatus}`}>
                    <th scope="row">
                      <StatusLabel status={newStatus} />
                    </th>
                    <td data-label="開始">{formatDateTime(startedAt)}</td>
                    <td data-label="結束">{endedAt ? formatDateTime(endedAt) : '目前'}</td>
                    <td data-label="持續時間">
                      {formatDuration(((endedAt ? Date.parse(endedAt) : history.dataUpdatedAt) - Date.parse(startedAt)) / 1_000)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination label="狀態紀錄分頁" data={data} onChange={setPage} />
          </>
        )}
      </DataView>
    </section>
  )
}
