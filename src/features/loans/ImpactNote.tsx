import { useLoanImpact } from './queries'

/** 借走這台設備對生產的影響；查不到時不擋住操作。 */
export function ImpactNote({ equipmentId }: { equipmentId: string }) {
  const { data } = useLoanImpact(equipmentId)
  if (!data) return null
  const { groupName, otherAvailable, lotsWaiting } = data
  return (
    <p className={otherAvailable === 0 ? 'form-error' : 'soft'} role="status">
      {otherAvailable === 0
        ? `借走後沒有其他${groupName}設備可以生產，這一站會停下來。`
        : `借走後還有 ${otherAvailable} 台${groupName}設備可以生產。`}
      目前 {lotsWaiting} 批正在等這種設備。
    </p>
  )
}
