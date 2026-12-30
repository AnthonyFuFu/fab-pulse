import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getJson, withQuery } from '../../api/client'
import { STATISTICS_INTERVAL_MS } from '../../api/queryClient'
import type { Page } from '../../types/page'
import { useLiveInterval } from '../live/useLiveInterval'
import type {
  Equipment,
  EquipmentEvent,
  EquipmentMetrics,
  EquipmentStatus,
  EventType,
  Readings,
  StatusRecord,
  TimeRange,
} from './types'

const BASE = '/api/v1/equipment'

/** 後端允許的每頁上限；產線現況與設備選單一次取完。 */
const MAX_PAGE_SIZE = 100

const RANGE_MS: Record<TimeRange, number> = { '24h': 86_400_000, '7d': 7 * 86_400_000 }

export interface EquipmentFilter {
  status?: EquipmentStatus
  lineId?: string
  keyword?: string
  sort?: string
  /** 從 1 開始。 */
  page?: number
  size?: number
}

export function useEquipmentList({ page = 1, size = 20, ...filter }: EquipmentFilter) {
  const params = { ...filter, page: page - 1, size }
  return useQuery({
    queryKey: ['equipment', 'list', params],
    queryFn: ({ signal }) => getJson<Page<Equipment>>(withQuery(BASE, params), signal),
    placeholderData: keepPreviousData,
    refetchInterval: useLiveInterval(),
  })
}

export function useAllEquipment() {
  return useEquipmentList({ size: MAX_PAGE_SIZE })
}

export function useLines() {
  return useQuery({
    queryKey: ['lines'],
    queryFn: ({ signal }) => getJson<string[]>('/api/v1/lines', signal),
    staleTime: Infinity,
  })
}

export function useEquipment(equipmentId: string) {
  return useQuery({
    queryKey: ['equipment', 'detail', equipmentId],
    queryFn: ({ signal }) => getJson<Equipment>(pathOf(equipmentId), signal),
    refetchInterval: useLiveInterval(),
  })
}

export function useMetrics(equipmentId: string, range: TimeRange) {
  return useQuery({
    queryKey: ['equipment', 'metrics', equipmentId, range],
    queryFn: ({ signal }) =>
      getJson<EquipmentMetrics>(withQuery(`${pathOf(equipmentId)}/metrics`, { from: startOf(range) }), signal),
    refetchInterval: STATISTICS_INTERVAL_MS,
  })
}

export function useReadings(equipmentId: string, range: TimeRange) {
  return useQuery({
    queryKey: ['equipment', 'readings', equipmentId, range],
    queryFn: ({ signal }) =>
      getJson<Readings>(withQuery(`${pathOf(equipmentId)}/readings`, { from: startOf(range) }), signal),
    refetchInterval: STATISTICS_INTERVAL_MS,
  })
}

export function useStatusHistory(equipmentId: string, page: number) {
  return useQuery({
    queryKey: ['equipment', 'history', equipmentId, page],
    queryFn: ({ signal }) =>
      getJson<Page<StatusRecord>>(
        withQuery(`${pathOf(equipmentId)}/status-history`, { page: page - 1, size: 10 }),
        signal,
      ),
    placeholderData: keepPreviousData,
    refetchInterval: useLiveInterval(),
  })
}

export function useEvents(equipmentId: string, eventType: EventType | '', page: number) {
  return useQuery({
    queryKey: ['equipment', 'events', equipmentId, eventType, page],
    queryFn: ({ signal }) =>
      getJson<Page<EquipmentEvent>>(
        withQuery(`${pathOf(equipmentId)}/events`, { eventType, page: page - 1, size: 10 }),
        signal,
      ),
    placeholderData: keepPreviousData,
    refetchInterval: useLiveInterval(),
  })
}

function pathOf(equipmentId: string): string {
  return `${BASE}/${encodeURIComponent(equipmentId)}`
}

export function startOf(range: TimeRange): string {
  return new Date(Date.now() - RANGE_MS[range]).toISOString()
}
