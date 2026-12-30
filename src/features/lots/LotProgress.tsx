import { formatDuration } from '../../utils/format'
import { StepTimer } from './StepTimer'
import type { Lot } from './types'

/** 每一步一格，顯示批次走到哪裡。 */
export function LotProgress({ lot }: { lot: Lot }) {
  const done = lot.completedAt ? lot.totalSteps : lot.currentStepNo - 1
  return (
    <div className="lot-progress">
      <div className="lot-progress__steps" role="img" aria-label={`完成 ${done} 步，共 ${lot.totalSteps} 步`}>
        {Array.from({ length: lot.totalSteps }, (_, index) => (
          <span key={index} className={index < done ? 'is-done' : index === done ? `is-${lot.status.toLowerCase()}` : undefined} />
        ))}
      </div>
      <p className="soft">{describe(lot)}</p>
      <StepTimer lot={lot} />
    </div>
  )
}

function describe({ status, currentStepNo, currentStepName, startedAt, completedAt, totalSteps }: Lot): string {
  if (completedAt) {
    return `${totalSteps} 步全部完成，花了 ${formatDuration((Date.parse(completedAt) - Date.parse(startedAt)) / 1_000)}`
  }
  const step = `第 ${currentStepNo} 步（${currentStepName}）`
  switch (status) {
    case 'PROCESSING':
      return `正在做${step}`
    case 'WAITING':
      return `等待設備，準備做${step}`
    default:
      return `停在${step}`
  }
}
