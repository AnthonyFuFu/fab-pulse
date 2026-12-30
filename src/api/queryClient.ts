import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './client'

/** 即時資料每 5 秒更新一次；分頁切到背景時會暫停。 */
export const LIVE_INTERVAL_MS = 5_000

/** 統計圖表的查詢較重，更新慢一點。 */
export const STATISTICS_INTERVAL_MS = 15_000

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // 後端已經明確拒絕的請求，重試也不會成功
        retry: (failures, error) => failures < 1 && !(error instanceof ApiError && error.status < 500),
      },
    },
  })
}
