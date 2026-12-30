import { ActionDialog } from '../../components/ActionDialog'
import { useDisposeLot } from './queries'
import { DISPOSITION_LABELS, DISPOSITIONS, type Lot } from './types'

interface DisposeDialogProps {
  lot: Lot
  onClose: () => void
  onDone: (message: string) => void
}

export function DisposeDialog({ lot, onClose, onDone }: DisposeDialogProps) {
  const { mutate, isPending, error } = useDisposeLot(lot.lotId)

  return (
    <ActionDialog
      title="判定批次"
      subject={
        <>
          {lot.lotId}
          <br />
          {lot.holdMessage}
        </>
      }
      error={error}
      isPending={isPending}
      onClose={onClose}
      onSubmit={(form, disposedBy, remember) => {
        const disposition = DISPOSITIONS.find((value) => value === form.get('disposition'))
        if (!disposition) return
        mutate(
          { disposition, disposedBy, note: String(form.get('note')).trim() },
          {
            onSuccess: () => {
              remember()
              onDone(
                disposition === 'REWORK'
                  ? `${lot.lotId}：已送回重新曝光。`
                  : `${lot.lotId}：已判定為${DISPOSITION_LABELS[disposition]}。`,
              )
            },
          },
        )
      }}
    >
      <label className="field">
        <span>判定結果</span>
        <select name="disposition" required defaultValue="" aria-describedby="rework-hint">
          <option value="" disabled>
            請選擇
          </option>
          {DISPOSITIONS.map((value) => (
            <option key={value} value={value}>
              {DISPOSITION_LABELS[value]}
            </option>
          ))}
        </select>
      </label>
      <p className="soft" id="rework-hint">
        重工會去除光阻並重新曝光，只適用於曝光後還沒進行下一步的批次。
      </p>
      <label className="field">
        <span>判定說明</span>
        <textarea name="note" required rows={3} maxLength={500} />
      </label>
    </ActionDialog>
  )
}
