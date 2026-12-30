import { Link } from 'react-router'
import { useNow } from '../../hooks/useNow'
import { useLots } from './queries'
import { timingOf } from './stepTimer'

/** 不管在哪一頁，人員投的批次快完成或超時都會提醒；自動投入的批次超時時看警報。 */
export function StepReminders() {
  const lots = useLots({ released: 'true', status: ['PROCESSING'], page: 1 })
  const now = useNow()
  const reminders = (lots.data?.items ?? []).flatMap((lot) => {
    const timing = timingOf(lot, now)
    return timing && timing.phase !== 'running' ? [{ lot, timing }] : []
  })

  return (
    <div className="step-reminders" role="status">
      {reminders.map(({ lot, timing }) => (
        <p key={lot.lotId} className={`is-${timing.phase}`}>
          <Link to={`/lots/${encodeURIComponent(lot.lotId)}`}>{lot.lotId}</Link> 第 {lot.currentStepNo} 步（{lot.currentStepName}）
          {timing.phase === 'over' ? '超時，還沒出站' : '快完成'}
        </p>
      ))}
    </div>
  )
}
