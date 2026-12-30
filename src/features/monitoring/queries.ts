import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getJson, withQuery } from '../../api/client'
import { STATISTICS_INTERVAL_MS } from '../../api/queryClient'
import type { StatusSegment } from '../equipment/types'

export interface MonitoringInterval {
  time: string
  completedSteps: number
  completedLots: number
  heldLots: number
  alarms: number
}

export interface EquipmentTimeline {
  equipmentId: string
  segments: StatusSegment[]
}

export interface Monitoring {
  from: string
  to: string
  intervalSeconds: number
  equipment: EquipmentTimeline[]
  intervals: MonitoringInterval[]
}

export function useMonitoring(hours: string) {
  return useQuery({
    queryKey: ['monitoring', hours],
    queryFn: ({ signal }) => getJson<Monitoring>(withQuery('/api/v1/monitoring', { hours }), signal),
    placeholderData: keepPreviousData,
    refetchInterval: STATISTICS_INTERVAL_MS,
  })
}
