import type { Alarm } from '../features/alarms/types'
import type { Equipment } from '../features/equipment/types'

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
