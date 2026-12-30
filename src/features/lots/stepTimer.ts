import { formatDuration } from '../../utils/format'
import type { Lot, LotStep } from './types'

/** 剩下不到兩成時提醒；很短的步驟至少提前 10 秒。 */
const NEAR_RATIO = 0.2
const NEAR_MS = 10_000

export type TimerPhase = 'running' | 'near' | 'over'

export interface StepTiming {
  phase: TimerPhase
  /** 已經過的比例，最多 1。 */
  progress: number
  /** 例如「剩 3 分 12 秒」或「超過 20 秒，還沒出站」。 */
  text: string
}

/** 不在加工中，或加入計時之前就進站的批次沒有計時。 */
export function timingOf(lot: Lot, now: number): StepTiming | null {
  if (!lot.stepDueAt) return null
  const startedAt = Date.parse(lot.lastProgressAt)
  const total = Date.parse(lot.stepDueAt) - startedAt
  const left = total - (now - startedAt)
  const progress = Math.min(1, Math.max(0, 1 - left / total))
  if (left < 0) return { phase: 'over', progress, text: `超過 ${formatDuration(-left / 1_000)}，還沒出站` }
  const near = left <= Math.max(total * NEAR_RATIO, NEAR_MS)
  return { phase: near ? 'near' : 'running', progress, text: `${near ? '快完成，' : ''}剩 ${formatDuration(left / 1_000)}` }
}

/** 說明標準時間縮短了多少；沒有計時的紀錄或沒有縮短時不需要說明。 */
export function describeScale(steps: LotStep[]): string {
  const step = steps.find((item) => item.startedAt && item.dueAt)
  if (!step?.startedAt || !step.dueAt) return ''
  const hourSeconds = ((Date.parse(step.dueAt) - Date.parse(step.startedAt)) / 1_000 / step.standardMinutes) * 60
  return Math.round(hourSeconds) === 3_600 ? '' : `真實的 1 小時在這裡是 ${formatDuration(hourSeconds)}`
}
