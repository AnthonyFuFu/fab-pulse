import { formatDuration, formatPercent } from '../../utils/format'
import type { E10Times } from './types'

const CATEGORIES: [keyof E10Times, string][] = [
  ['productiveSeconds', '生產'],
  ['standbySeconds', '待機'],
  ['engineeringSeconds', '工程借用'],
  ['scheduledDownSeconds', '計畫保養'],
  ['unscheduledDownSeconds', '故障停機'],
  ['unknownSeconds', '失聯'],
]

export function E10Statistics({ times }: { times: E10Times }) {
  const total = CATEGORIES.reduce((sum, [key]) => sum + times[key], 0)
  return (
    <dl className="figures figures--three">
      {CATEGORIES.map(([key, name]) => (
        <div key={key}>
          <dt>{name}</dt>
          <dd>
            {formatDuration(times[key])}
            <small>{formatPercent(times[key], total)}</small>
          </dd>
        </div>
      ))}
    </dl>
  )
}
