import { STATUS_LABELS, type EquipmentStatus } from './types'

/** 顏色旁邊一定有文字，不能只靠顏色分辨。 */
export function StatusLabel({ status }: { status: EquipmentStatus }) {
  return (
    <span className="status-label">
      <span className={`status-dot status-fill--${status.toLowerCase()}`} aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  )
}
