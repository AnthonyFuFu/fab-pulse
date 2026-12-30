export interface Material {
  materialLotId: string
  firstUsedAt: string
  blockedAt: string | null
  blockedBy: string | null
  blockReason: string | null
  lotCount: number
  unfinishedLotCount: number
}
