import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { describeError } from '../api/client'
import { formatDateTime } from '../utils/format'

interface DataViewProps<T> {
  query: UseQueryResult<T>
  isEmpty?: (data: T) => boolean
  empty?: ReactNode
  children: (data: T) => ReactNode
}

/** 所有資料區塊共用的四種狀態：載入中、失敗、沒有資料、正常。 */
export function DataView<T>({ query, isEmpty, empty, children }: DataViewProps<T>) {
  if (query.isPending) {
    return (
      <p className="data-state" role="status">
        載入中
      </p>
    )
  }

  if (query.data === undefined) {
    return (
      <div className="data-state data-state--error" role="alert">
        <p>{describeError(query.error)}</p>
        <button type="button" className="button--plain" onClick={() => void query.refetch()} disabled={query.isFetching}>
          重試
        </button>
      </div>
    )
  }

  return (
    <>
      {query.isError && (
        <p className="stale-note" role="status">
          更新失敗，目前顯示 {formatDateTime(query.dataUpdatedAt)} 的資料。{describeError(query.error)}
        </p>
      )}
      {isEmpty?.(query.data) ? <div className="data-state">{empty}</div> : children(query.data)}
    </>
  )
}
