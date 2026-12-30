import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getJson, postJson, withQuery } from '../../api/client'
import type { Page } from '../../types/page'
import { useLiveInterval } from '../live/useLiveInterval'
import type { Material } from './types'

const BASE = '/api/v1/materials'

export interface MaterialFilter {
  blocked?: 'true' | 'false'
  keyword?: string
  /** 從 1 開始。 */
  page: number
}

export function useMaterials({ page, ...filter }: MaterialFilter) {
  const params = { ...filter, page: page - 1, size: 20 }
  return useQuery({
    queryKey: ['materials', 'list', params],
    queryFn: ({ signal }) => getJson<Page<Material>>(withQuery(BASE, params), signal),
    placeholderData: keepPreviousData,
    refetchInterval: useLiveInterval(),
  })
}

export function useBlockMaterial(materialLotId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: { blockedBy: string; reason: string }) =>
      postJson<Material>(`${BASE}/${encodeURIComponent(materialLotId)}/block`, request),
    // 失敗也要更新，因為常見的原因是別人已經先停用了
    onSettled: () => {
      for (const key of ['materials', 'lots', 'dashboard', 'wip']) {
        void queryClient.invalidateQueries({ queryKey: [key] })
      }
    },
  })
}
