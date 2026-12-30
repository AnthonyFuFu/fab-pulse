export const LOT_STATUSES = ['HOLD', 'WAITING', 'PROCESSING', 'COMPLETED', 'CLOSED'] as const
export type LotStatus = (typeof LOT_STATUSES)[number]

export const LOT_STATUS_LABELS: Record<LotStatus, string> = {
  HOLD: '扣留中',
  WAITING: '等待中',
  PROCESSING: '加工中',
  COMPLETED: '已完成',
  CLOSED: '已判定',
}

export type HoldReason = 'QUEUE_TIME_EXCEEDED' | 'MISPROCESS' | 'STALLED' | 'MATERIAL_BLOCKED'

export const HOLD_REASON_LABELS: Record<HoldReason, string> = {
  QUEUE_TIME_EXCEEDED: '等待超過時限',
  MISPROCESS: '加工內容不符',
  STALLED: '太久沒有進度',
  MATERIAL_BLOCKED: '用了停用的原料',
}

export const DISPOSITIONS = ['REWORK', 'SCRAP', 'USE_AS_IS'] as const
export type Disposition = (typeof DISPOSITIONS)[number]

export const DISPOSITION_LABELS: Record<Disposition, string> = {
  REWORK: '重工',
  SCRAP: '報廢',
  USE_AS_IS: '可以使用',
}

export interface Lot {
  lotId: string
  waferCount: number
  status: LotStatus
  currentStepNo: number
  currentStepName: string
  totalSteps: number
  queueDeadline: string | null
  holdReason: HoldReason | null
  holdMessage: string | null
  heldAt: string | null
  disposition: Disposition | null
  disposedBy: string | null
  disposedAt: string | null
  dispositionNote: string | null
  startedAt: string
  lastProgressAt: string
  completedAt: string | null
  reworkCount: number
  /** 投片的人員；自動投入的批次是 null。 */
  releasedBy: string | null
  /** 正在加工的設備；以下三項只有加工中才有。 */
  equipmentId: string | null
  /** 依標準時間應該出站的時間；進站時間是 lastProgressAt。 */
  stepDueAt: string | null
  /** 真實工廠的標準時間，單位是分鐘。 */
  stepStandardMinutes: number | null
}

/** 還沒做的步驟，equipmentId 之後都是 null。 */
export interface LotStep {
  stepNo: number
  name: string
  recipe: string
  maxQueueMinutes: number | null
  /** 真實工廠的標準時間，單位是分鐘。 */
  standardMinutes: number
  equipmentId: string | null
  usedRecipe: string | null
  startedAt: string | null
  endedAt: string | null
  /** 依標準時間應該出站的時間；加入計時之前的紀錄是 null。 */
  dueAt: string | null
  waitedSeconds: number | null
  /** 只有曝光會使用原料，其他步驟是 null。 */
  materialLotId: string | null
}

export interface Rework {
  stepNo: number
  stepName: string
  holdReason: HoldReason
  operator: string
  note: string
  reworkedAt: string
}
