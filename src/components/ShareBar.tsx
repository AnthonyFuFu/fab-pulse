import { formatPercent } from '../utils/format'

/** 用長度表示比例，旁邊一定附上數字。 */
export function ShareBar({ part, whole }: { part: number; whole: number }) {
  const percent = whole === 0 ? 0 : Math.min(100, (part / whole) * 100)
  return (
    <span className="share-bar">
      <span className="share-bar__track" aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </span>
      <span>{formatPercent(part, whole)}</span>
    </span>
  )
}
