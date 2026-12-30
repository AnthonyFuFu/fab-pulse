export const ALARM_STATUSES = ['OPEN', 'ACKNOWLEDGED', 'RESOLVED'] as const
export type AlarmStatus = (typeof ALARM_STATUSES)[number]

export const ALARM_STATUS_LABELS: Record<AlarmStatus, string> = {
  OPEN: '待確認',
  ACKNOWLEDGED: '處理中',
  RESOLVED: '已解除',
}

export const ALARM_SEVERITIES = ['CRITICAL', 'MAJOR', 'MINOR'] as const
export type AlarmSeverity = (typeof ALARM_SEVERITIES)[number]

export const SEVERITY_LABELS: Record<AlarmSeverity, string> = { CRITICAL: '嚴重', MAJOR: '重要', MINOR: '次要' }

export const ALARM_TYPES = [
  'EQUIPMENT_DOWN',
  'EQUIPMENT_OFFLINE',
  'PROCESS_OVERTIME',
  'PROCESS_OUT_OF_CONTROL',
  'STATUS_FLAPPING',
  'EVENT_DELAYED',
] as const
export type AlarmType = (typeof ALARM_TYPES)[number]

export const ALARM_TYPE_LABELS: Record<AlarmType, string> = {
  EQUIPMENT_DOWN: '設備停機',
  EQUIPMENT_OFFLINE: '設備失聯',
  PROCESS_OVERTIME: '加工超時',
  EVENT_DELAYED: '事件延遲',
  STATUS_FLAPPING: '狀態頻繁切換',
  PROCESS_OUT_OF_CONTROL: '製程超出管制界限',
}

export interface Alarm {
  id: number
  equipmentId: string
  alarmType: AlarmType
  severity: AlarmSeverity
  status: AlarmStatus
  alarmCode: string | null
  message: string
  openedAt: string
  acknowledgedAt: string | null
  acknowledgedBy: string | null
  resolvedAt: string | null
  resolvedBy: string | null
  resolutionNote: string | null
}
