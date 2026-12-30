import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getJson, withQuery } from '../../api/client'
import { startOf } from '../equipment/queries'
import type { TimeRange } from '../equipment/types'
import { useLiveInterval } from '../live/useLiveInterval'

export interface WipGroup {
  code: string
  name: string
  equipmentTotal: number
  available: number
  waiting: number
  processing: number
  onHold: number
  /** 0 到 1。 */
  utilization: number
}

export interface Wip {
  from: string
  to: string
  waiting: number
  processing: number
  onHold: number
  averageWip: number
  completedLots: number
  averageCycleSeconds: number | null
  averageProcessSeconds: number | null
  littleCycleSeconds: number | null
  release: {
    advised: boolean
    bottleneckGroup: string | null
    bottleneckWip: number
    limit: number
    reason: string
  }
  groups: WipGroup[]
  trend: { time: string; lots: number }[]
}

export function useWip(range: TimeRange) {
  return useQuery({
    queryKey: ['wip', range],
    queryFn: ({ signal }) => getJson<Wip>(withQuery('/api/v1/wip', { from: startOf(range) }), signal),
    placeholderData: keepPreviousData,
    refetchInterval: useLiveInterval(),
  })
}
