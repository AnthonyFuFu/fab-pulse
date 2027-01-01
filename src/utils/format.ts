const DATE_TIME = new Intl.DateTimeFormat('zh-TW', {
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

const TIME = new Intl.DateTimeFormat('zh-TW', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

const PERCENT = new Intl.NumberFormat('zh-TW', { style: 'percent', maximumFractionDigits: 1 })

export function formatDateTime(iso: string | number): string {
  return DATE_TIME.format(new Date(iso))
}

export function formatTime(iso: string): string {
  return TIME.format(new Date(iso))
}

export function formatPercent(part: number, whole: number): string {
  return PERCENT.format(whole === 0 ? 0 : part / whole)
}

/** 最多顯示兩個單位，例如「2 天 3 小時」。 */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds))
  const parts: [number, string][] = [
    [Math.floor(seconds / 86_400), '天'],
    [Math.floor((seconds % 86_400) / 3_600), '小時'],
    [Math.floor((seconds % 3_600) / 60), '分'],
    [seconds % 60, '秒'],
  ]
  const first = parts.findIndex(([value]) => value > 0)
  if (first < 0) return '0 秒'
  return parts
    .slice(first, first + 2)
    .filter(([value]) => value > 0)
    .map(([value, unit]) => `${value} ${unit}`)
    .join(' ')
}

/** 日期以使用者的時區為準；後端的結束時間不包含在內，所以迄日要加一天。 */
export function startOfDay(date: string, addDays = 0): string | undefined {
  const start = new Date(`${date}T00:00:00`)
  if (Number.isNaN(start.getTime())) return undefined
  start.setDate(start.getDate() + addDays)
  return start.toISOString()
}

/** 以使用者的時區取出日期，格式與日期輸入框相同。 */
export function toDateInput(iso: string): string {
  const date = new Date(iso)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-')
}

/** 以使用者的時區取出日期與時間，格式與 datetime-local 輸入框相同。 */
export function toDateTimeInput(time: number): string {
  const date = new Date(time)
  const clock = [date.getHours(), date.getMinutes()].map((part) => String(part).padStart(2, '0')).join(':')
  return `${toDateInput(date.toISOString())}T${clock}`
}

/** now 用資料取得的時間，畫面上的時間差才會與資料一致。 */
export function formatAgo(iso: string, now: number): string {
  const seconds = Math.max(0, Math.floor((now - Date.parse(iso)) / 1_000))
  if (seconds < 60) return `${seconds} 秒前`
  if (seconds < 3_600) return `${Math.floor(seconds / 60)} 分鐘前`
  if (seconds < 86_400) return `${Math.floor(seconds / 3_600)} 小時前`
  return `${Math.floor(seconds / 86_400)} 天前`
}
