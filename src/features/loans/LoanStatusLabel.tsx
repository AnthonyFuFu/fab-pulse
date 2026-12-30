import { LOAN_STATUS_LABELS, type Loan } from './types'

export function LoanStatusLabel({ loan: { status, overdue } }: { loan: Loan }) {
  if (overdue) return <span className="lot-status lot-status--hold">逾期未還</span>
  const active = status === 'IN_USE' || status === 'QUALIFYING'
  return (
    <span className={active ? 'lot-status lot-status--processing' : 'lot-status'}>{LOAN_STATUS_LABELS[status]}</span>
  )
}
