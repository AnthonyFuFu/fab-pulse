export type StatusTone = 'ok' | 'error' | 'unknown'

interface StatusRowProps {
  name: string
  description: string
  tone: StatusTone
  label: string
}

export function StatusRow({ name, description, tone, label }: StatusRowProps) {
  return (
    <li className="status-row">
      <div>
        <h2 className="status-row__name">{name}</h2>
        <p className="status-row__description">{description}</p>
      </div>
      <span className={`status-badge status-badge--${tone}`}>{label}</span>
    </li>
  )
}
