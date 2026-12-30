import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getJson, postJson, withQuery } from '../../api/client'
import type { Page } from '../../types/page'
import { useLiveInterval } from '../live/useLiveInterval'
import type { Disposition, Lot, LotStatus, LotStep, Rework } from './types'

const BASE = '/api/v1/lots'

export const UNFINISHED: LotStatus[] = ['HOLD', 'WAITING', 'PROCESSING']

export interface LotFilter {
  status?: LotStatus[]
  equipmentId?: string
  materialLotId?: string
  keyword?: string
  /** 只列出人員投的批次。 */
  released?: 'true'
  from?: string
  to?: string
  /** 從 1 開始。 */
  page: number
}

export function useLots({ page, status, ...filter }: LotFilter) {
  const params = { ...filter, status: status?.join(','), page: page - 1, size: 20 }
  return useQuery({
    queryKey: ['lots', 'list', params],
    queryFn: ({ signal }) => getJson<Page<Lot>>(withQuery(BASE, params), signal),
    placeholderData: keepPreviousData,
    refetchInterval: useLiveInterval(),
  })
}

export function useLot(lotId: string) {
  return useQuery({
    queryKey: ['lots', 'detail', lotId],
    queryFn: ({ signal }) => getJson<Lot>(pathOf(lotId), signal),
    refetchInterval: useLiveInterval(),
  })
}

export function useLotSteps(lotId: string) {
  return useQuery({
    queryKey: ['lots', 'steps', lotId],
    queryFn: ({ signal }) => getJson<LotStep[]>(`${pathOf(lotId)}/steps`, signal),
    refetchInterval: useLiveInterval(),
  })
}

/** 沒有重工過的批次不需要查詢。 */
export function useReworks(lotId: string, enabled: boolean) {
  return useQuery({
    queryKey: ['lots', 'reworks', lotId],
    queryFn: ({ signal }) => getJson<Rework[]>(`${pathOf(lotId)}/reworks`, signal),
    enabled,
  })
}

export function useReleaseLot() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: { lotId: string; releasedBy: string }) => postJson<Lot>(BASE, request),
    onSuccess: () => {
      for (const key of ['lots', 'dashboard', 'wip']) {
        void queryClient.invalidateQueries({ queryKey: [key] })
      }
    },
  })
}

export function useDisposeLot(lotId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (decision: { disposition: Disposition; disposedBy: string; note: string }) =>
      postJson<Lot>(`${pathOf(lotId)}/dispose`, decision),
    // 失敗也要更新，因為常見的原因是別人已經先判定了
    onSettled: () => {
      for (const key of ['lots', 'materials', 'dashboard']) {
        void queryClient.invalidateQueries({ queryKey: [key] })
      }
    },
  })
}

function pathOf(lotId: string): string {
  return `${BASE}/${encodeURIComponent(lotId)}`
}
