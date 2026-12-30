import { ActionDialog } from '../../components/ActionDialog'
import { ImpactNote } from './ImpactNote'
import { useActOnLoan } from './queries'
import { LOAN_ACTION_LABELS, type Loan, type LoanAction } from './types'

interface LoanActionDialogProps {
  loan: Loan
  action: LoanAction
  onClose: () => void
  onDone: (message: string) => void
}

export function LoanActionDialog({ loan, action, onClose, onDone }: LoanActionDialogProps) {
  const { mutate, isPending, error } = useActOnLoan(loan.id)
  const needsReason = action === 'REJECT' || action === 'FAIL'

  return (
    <ActionDialog
      title={LOAN_ACTION_LABELS[action]}
      subject={`${loan.equipmentId} 借給${loan.borrowerDepartment}：${loan.reason}`}
      error={error}
      isPending={isPending}
      onClose={onClose}
      onSubmit={(form, operator, remember) =>
        mutate(
          { action, operator, note: String(form.get('note')).trim() },
          {
            onSuccess: () => {
              remember()
              onDone(`已完成：${LOAN_ACTION_LABELS[action]}。`)
            },
          },
        )
      }
    >
      {action === 'APPROVE' && <ImpactNote equipmentId={loan.equipmentId} />}
      <label className="field">
        <span>{needsReason ? '原因' : '說明（可不填）'}</span>
        <textarea name="note" required={needsReason} rows={3} maxLength={500} />
      </label>
    </ActionDialog>
  )
}
