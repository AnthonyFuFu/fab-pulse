import { MutationCache, QueryClient } from '@tanstack/react-query'
import { SESSION_KEY, SIGNED_OUT } from '../features/session/queries'
import { ApiError } from './client'

/** 統計圖表的查詢較重，更新慢一點。 */
export const STATISTICS_INTERVAL_MS = 15_000

export function createQueryClient() {
  const queryClient: QueryClient = new QueryClient({
    mutationCache: new MutationCache({
      // 登入過期或後端重新啟動，改回未登入，操作的對話框會先要求登入
      onError: (error) => {
        if (error instanceof ApiError && error.status === 401) queryClient.setQueryData(SESSION_KEY, SIGNED_OUT)
      },
    }),
    defaultOptions: {
      queries: {
        // 後端已經明確拒絕的請求，重試也不會成功
        retry: (failures, error) => failures < 1 && !(error instanceof ApiError && error.status < 500),
      },
    },
  })
  return queryClient
}
