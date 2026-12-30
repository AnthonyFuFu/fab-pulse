export type ComponentStatus = 'UP' | 'DOWN' | 'UNKNOWN'

export interface SystemHealth {
  database: ComponentStatus
  mqtt: ComponentStatus
}
