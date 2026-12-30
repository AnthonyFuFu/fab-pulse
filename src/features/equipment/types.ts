export const EQUIPMENT_STATUSES = ['RUN', 'IDLE', 'DOWN', 'UNKNOWN'] as const
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number]

export const STATUS_LABELS: Record<EquipmentStatus, string> = {
  RUN: '運行',
  IDLE: '閒置',
  DOWN: '停機',
  UNKNOWN: '不明',
}

export interface Equipment {
  equipmentId: string
  name: string
  lineId: string
  location: string | null
  currentStatus: EquipmentStatus
  lastEventAt: string | null
  lastReceivedAt: string | null
  unresolvedAlarmCount: number
}

export interface StatusRecord {
  previousStatus: EquipmentStatus
  newStatus: EquipmentStatus
  startedAt: string
  endedAt: string | null
}

export const EVENT_TYPES = [
  'STATUS_CHANGED',
  'METRIC_REPORTED',
  'HEARTBEAT',
  'ALARM_RAISED',
  'ALARM_CLEARED',
  'LOT_STARTED',
  'LOT_COMPLETED',
] as const
export type EventType = (typeof EVENT_TYPES)[number]

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  STATUS_CHANGED: '狀態改變',
  METRIC_REPORTED: '感測數值',
  HEARTBEAT: '定期回報',
  ALARM_RAISED: '設備警報',
  ALARM_CLEARED: '設備警報解除',
  LOT_STARTED: '批次開始',
  LOT_COMPLETED: '批次完成',
}

export interface EquipmentEvent {
  eventId: string
  eventType: EventType
  reportedStatus: EquipmentStatus | null
  occurredAt: string
  receivedAt: string
  processingStatus: 'APPLIED' | 'STALE'
  payload: { data?: Record<string, unknown> | null }
}

export interface StatusSegment {
  status: EquipmentStatus
  startedAt: string
  endedAt: string
}

/** 依 SEMI E10 分類的秒數；失聯不屬於 E10 的分類。 */
export interface E10Times {
  productiveSeconds: number
  standbySeconds: number
  engineeringSeconds: number
  scheduledDownSeconds: number
  unscheduledDownSeconds: number
  unknownSeconds: number
}

export interface EquipmentMetrics {
  from: string
  to: string
  runSeconds: number
  idleSeconds: number
  downSeconds: number
  unknownSeconds: number
  statusChangeCount: number
  downCount: number
  averageRecoverySeconds: number | null
  averageAcknowledgeSeconds: number | null
  e10: E10Times
  segments: StatusSegment[]
}

export interface Reading {
  time: string
  temperature: number | null
  pressure: number | null
}

export interface Readings {
  from: string
  to: string
  intervalSeconds: number
  items: Reading[]
}

export const TIME_RANGES = ['24h', '7d'] as const
export type TimeRange = (typeof TIME_RANGES)[number]

export const TIME_RANGE_LABELS: Record<TimeRange, string> = { '24h': '最近 24 小時', '7d': '最近 7 天' }
