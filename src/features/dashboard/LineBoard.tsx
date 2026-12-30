import { Link } from 'react-router'
import { StatusLabel } from '../equipment/StatusLabel'
import type { Equipment } from '../equipment/types'

/** 依產線排列每一台設備目前的狀態。 */
export function LineBoard({ equipment }: { equipment: Equipment[] }) {
  const lineIds = [...new Set(equipment.map(({ lineId }) => lineId))].sort()
  return lineIds.map((lineId) => (
    <section key={lineId} className="line" aria-label={lineId}>
      <h3>{lineId}</h3>
      <ul className="line__equipment">
        {equipment.filter((item) => item.lineId === lineId).map(({ equipmentId, name, currentStatus, unresolvedAlarmCount }) => (
          <li key={equipmentId}>
            <Link to={`/equipment/${encodeURIComponent(equipmentId)}`} className={`tile tile--${currentStatus.toLowerCase()}`}>
              <strong>{equipmentId}</strong>
              <span className="tile__name">{name}</span>
              <span className="tile__status">
                <StatusLabel status={currentStatus} />
                {unresolvedAlarmCount > 0 && <span>警報 {unresolvedAlarmCount}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  ))
}
