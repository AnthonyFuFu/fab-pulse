import { Link } from 'react-router'
import { formatPercent } from '../../utils/format'
import { StatusLabel } from '../equipment/StatusLabel'
import { EQUIPMENT_STATUSES } from '../equipment/types'
import type { Dashboard } from './queries'

/** 各狀態的設備數與比例；點選後看該狀態的設備。 */
export function StatusOverview({ dashboard }: { dashboard: Dashboard }) {
  const { equipmentTotal, statusCounts } = dashboard
  return (
    <>
      <div className="proportion" aria-hidden="true">
        {EQUIPMENT_STATUSES.filter((status) => statusCounts[status] > 0).map((status) => (
          <span key={status} className={`status-fill--${status.toLowerCase()}`} style={{ flexGrow: statusCounts[status] }} />
        ))}
      </div>
      <ul className="status-counts">
        {EQUIPMENT_STATUSES.map((status) => (
          <li key={status}>
            <Link to={`/equipment?status=${status}`}>
              <StatusLabel status={status} />
              <strong>{statusCounts[status]}</strong>
              <small>{formatPercent(statusCounts[status], equipmentTotal)}</small>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
