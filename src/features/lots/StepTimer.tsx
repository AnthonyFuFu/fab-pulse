import { useNow } from '../../hooks/useNow'
import { formatDuration } from '../../utils/format'
import { timingOf } from './stepTimer'
import type { Lot } from './types'

/** 這一站的倒數；伺服器給應該出站的時間，每秒的變化由瀏覽器自己計算。 */
export function StepTimer({ lot, compact = false }: { lot: Lot; compact?: boolean }) {
  const timing = timingOf(lot, useNow())
  if (!timing || lot.stepStandardMinutes === null) return null
  return (
    <div className={`step-timer is-${timing.phase}`}>
      <p className="step-timer__text">
        {lot.equipmentId} <strong>{timing.text}</strong>
      </p>
      {!compact && (
        <>
          <div className="step-timer__bar" aria-hidden="true">
            <span style={{ width: `${timing.progress * 100}%` }} />
          </div>
          <p className="soft">真實工廠的標準時間是 {formatDuration(lot.stepStandardMinutes * 60)}</p>
        </>
      )}
    </div>
  )
}
