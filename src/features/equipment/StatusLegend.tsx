import { StatusLabel } from './StatusLabel'
import { EQUIPMENT_STATUSES } from './types'

export function StatusLegend() {
  return (
    <ul className="legend">
      {EQUIPMENT_STATUSES.map((status) => (
        <li key={status}>
          <StatusLabel status={status} />
        </li>
      ))}
    </ul>
  )
}
