import type { Alarm } from '../features/alarms/types'
import type { Equipment } from '../features/equipment/types'
import type { Loan } from '../features/loans/types'
import type { Lot } from '../features/lots/types'

export function equipment(changes: Partial<Equipment> = {}): Equipment {
  return {
    equipmentId: 'ETCH-01',
    name: '蝕刻機 1 號',
    lineId: 'LINE-01',
    location: 'A 區',
    currentStatus: 'RUN',
    lastEventAt: '2026-05-15T02:00:00Z',
    lastReceivedAt: '2026-05-15T02:00:00Z',
    unresolvedAlarmCount: 0,
    ...changes,
  }
}

export function alarm(changes: Partial<Alarm> = {}): Alarm {
  return {
    id: 7,
    equipmentId: 'ETCH-01',
    alarmType: 'EQUIPMENT_DOWN',
    severity: 'CRITICAL',
    status: 'OPEN',
    alarmCode: 'VACUUM_LOW',
    message: '真空壓力低於門檻',
    openedAt: '2026-05-15T02:00:00Z',
    acknowledgedAt: null,
    acknowledgedBy: null,
    resolvedAt: null,
    resolvedBy: null,
    resolutionNote: null,
    ...changes,
  }
}

export function lot(changes: Partial<Lot> = {}): Lot {
  return {
    lotId: 'LOT-1',
    waferCount: 25,
    status: 'HOLD',
    currentStepNo: 11,
    currentStepName: '閘極氧化',
    totalSteps: 16,
    queueDeadline: '2026-05-15T02:10:00Z',
    holdReason: 'QUEUE_TIME_EXCEEDED',
    holdMessage: '超過 10 分鐘還沒開始第 11 步（閘極氧化）',
    heldAt: '2026-05-15T02:11:00Z',
    disposition: null,
    disposedBy: null,
    disposedAt: null,
    dispositionNote: null,
    startedAt: '2026-05-15T01:00:00Z',
    lastProgressAt: '2026-05-15T02:00:00Z',
    completedAt: null,
    reworkCount: 0,
    releasedBy: null,
    equipmentId: null,
    stepDueAt: null,
    stepStandardMinutes: null,
    ...changes,
  }
}

export function loan(changes: Partial<Loan> = {}): Loan {
  return {
    id: 3,
    equipmentId: 'ETCH-01',
    equipmentName: '蝕刻機 1 號',
    ownerDepartment: '蝕刻部',
    borrowerDepartment: '研發部',
    purpose: 'PROCESS_DEVELOPMENT',
    reason: '蝕刻深度實驗',
    plannedStart: '2026-05-15T01:00:00Z',
    plannedEnd: '2026-05-15T05:00:00Z',
    status: 'REQUESTED',
    overdue: false,
    startedAt: null,
    returnedAt: null,
    ...changes,
  }
}
