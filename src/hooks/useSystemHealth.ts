import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchSystemHealth } from '../api/health'
import type { SystemHealth } from '../types/health'

const QUERY_KEY = ['system-health']

const REFRESH_INTERVAL_MS = 10_000

export type SystemHealthState =
  | { phase: 'loading' }
  | { phase: 'error'; checkedAt: Date }
  | { phase: 'success'; health: SystemHealth; checkedAt: Date }

/** 每 10 秒檢查一次；recheck 會立刻重新開始。 */
export function useSystemHealth() {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: QUERY_KEY,
    queryFn: ({ signal }) => fetchSystemHealth(signal),
    refetchInterval: REFRESH_INTERVAL_MS,
    retry: false,
  })

  let state: SystemHealthState = { phase: 'loading' }
  if (query.isError) state = { phase: 'error', checkedAt: new Date(query.errorUpdatedAt) }
  else if (query.isSuccess) state = { phase: 'success', health: query.data, checkedAt: new Date(query.dataUpdatedAt) }

  return { state, recheck: () => void queryClient.resetQueries({ queryKey: QUERY_KEY }) }
}
