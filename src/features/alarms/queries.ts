import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getJson, postJson, withQuery } from '../../api/client'
import type { Page } from '../../types/page'
import { useLiveInterval } from '../live/useLiveInterval'
import type { Alarm, AlarmSeverity, AlarmStatus, AlarmType } from './types'

const BASE = '/api/v1/alarms'

export const UNRESOLVED: AlarmStatus[] = ['OPEN', 'ACKNOWLEDGED']

export interface AlarmFilter {
  equipmentId?: string
  status?: AlarmStatus[]
  severity?: AlarmSeverity
  alarmType?: AlarmType
  from?: string
  to?: string
  /** 從 1 開始。 */
  page?: number
  size?: number
}

export function useAlarms({ page = 1, size = 20, status, ...filter }: AlarmFilter) {
  const params = { ...filter, status: status?.join(','), page: page - 1, size }
  return useQuery({
    queryKey: ['alarms', params],
    queryFn: ({ signal }) => getJson<Page<Alarm>>(withQuery(BASE, params), signal),
    placeholderData: keepPreviousData,
    refetchInterval: useLiveInterval(),
  })
}

export type AlarmAction =
  | { kind: 'acknowledge'; operator: string }
  | { kind: 'resolve'; operator: string; note: string }

export function useAlarmAction(alarmId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (action: AlarmAction) =>
      action.kind === 'acknowledge'
        ? postJson<Alarm>(`${BASE}/${alarmId}/acknowledge`, { acknowledgedBy: action.operator })
        : postJson<Alarm>(`${BASE}/${alarmId}/resolve`, { resolvedBy: action.operator, resolutionNote: action.note }),
    // 失敗也要更新，因為常見的原因是別人已經先處理了
    onSettled: () => {
      for (const key of ['alarms', 'dashboard', 'equipment']) {
        void queryClient.invalidateQueries({ queryKey: [key] })
      }
    },
  })
}
