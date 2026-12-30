const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS

export interface TimeTick {
  position: number
  label: string
}

/** 時間在範圍內的位置，0 到 100。 */
export function percentOf(time: number, from: number, to: number): number {
  return Math.min(100, Math.max(0, ((time - from) / (to - from)) * 100))
}

/** 刻度對齊當地的整點；超過兩天時每天一格。 */
export function timeTicks(from: number, to: number): TimeTick[] {
  const daily = to - from > 2 * DAY_MS
  const ticks: TimeTick[] = []
  const cursor = new Date(from)
  cursor.setHours(0, 0, 0, 0)
  while (cursor.getTime() < to) {
    if (cursor.getTime() > from) {
      ticks.push({
        position: percentOf(cursor.getTime(), from, to),
        label: daily ? `${cursor.getMonth() + 1}/${cursor.getDate()}` : `${String(cursor.getHours()).padStart(2, '0')}:00`,
      })
    }
    if (daily) cursor.setDate(cursor.getDate() + 1)
    else cursor.setHours(cursor.getHours() + 6)
  }
  return ticks
}

/** 涵蓋所有數值、間隔為整數倍的刻度。 */
export function valueTicks(values: number[]): number[] {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const rough = (max - min || Math.abs(max) || 1) / 3
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = magnitude * ([1, 2, 5, 10].find((multiple) => multiple * magnitude >= rough) ?? 10)
  const first = Math.floor(min / step)
  const last = Math.max(Math.ceil(max / step), first + 1)
  return Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)))
}
