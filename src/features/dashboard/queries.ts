import { useQuery } from '@tanstack/react-query'
import { getJson } from '../../api/client'
import type { EquipmentStatus } from '../equipment/types'
import { useLiveInterval } from '../live/useLiveInterval'

export type RejectionReason =
  | 'INVALID_JSON'
  | 'INVALID_FIELD'
  | 'TOPIC_MISMATCH'
  | 'UNKNOWN_EQUIPMENT'
  | 'UNSTORABLE_CONTENT'

export const REJECTION_LABELS: Record<RejectionReason, string> = {
  INVALID_JSON: '不是有效的 JSON',
  INVALID_FIELD: '欄位缺少或內容無效',
  TOPIC_MISMATCH: '內容與來源不一致',
  UNKNOWN_EQUIPMENT: '設備沒有登記',
  UNSTORABLE_CONTENT: '內容無法保存',
}

export interface Dashboard {
  equipmentTotal: number
  statusCounts: Record<EquipmentStatus, number>
  openAlarmCount: number
  acknowledgedAlarmCount: number
  lotsInProcess: number
  lotsOnHold: number
  recentStatusChanges: {
    equipmentId: string
    previousStatus: EquipmentStatus
    newStatus: EquipmentStatus
    startedAt: string
  }[]
  messageQuality: {
    since: string
    storedCount: number
    delayedCount: number
    rejectedCount: number
    recentRejections: { receivedAt: string; reason: RejectionReason; topic: string }[]
  }
}

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: ({ signal }) => getJson<Dashboard>('/api/v1/dashboard', signal),
    refetchInterval: useLiveInterval(),
  })
}
