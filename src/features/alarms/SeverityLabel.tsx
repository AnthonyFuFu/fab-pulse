import { SEVERITY_LABELS, type AlarmSeverity } from './types'

export function SeverityLabel({ severity }: { severity: AlarmSeverity }) {
  return <span className={`severity severity--${severity.toLowerCase()}`}>{SEVERITY_LABELS[severity]}</span>
}
