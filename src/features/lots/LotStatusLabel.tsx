import { LOT_STATUS_LABELS, type LotStatus } from './types'

export function LotStatusLabel({ status }: { status: LotStatus }) {
  return <span className={`lot-status lot-status--${status.toLowerCase()}`}>{LOT_STATUS_LABELS[status]}</span>
}
