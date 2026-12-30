import { ActionDialog } from '../../components/ActionDialog'
import { useReleaseLot } from '../lots/queries'
import type { Lot } from '../lots/types'

interface ReleaseLotDialogProps {
  onClose: () => void
  onDone: (lot: Lot) => void
}

export function ReleaseLotDialog({ onClose, onDone }: ReleaseLotDialogProps) {
  const { mutate, isPending, error } = useReleaseLot()

  return (
    <ActionDialog
      title="投片"
      subject="投入一批 25 片晶圓，從第 1 步開始生產。"
      error={error}
      isPending={isPending}
      onClose={onClose}
      onSubmit={(form, releasedBy, remember) =>
        mutate(
          { lotId: String(form.get('lotId')).trim(), releasedBy },
          {
            onSuccess: (lot) => {
              remember()
              onDone(lot)
            },
          },
        )
      }
    >
      <label className="field">
        <span>批次名稱</span>
        <input
          name="lotId"
          required
          maxLength={30}
          pattern="[\p{L}\p{N}][\p{L}\p{N}_\-]*"
          title="可以用文字、數字、- 或 _，不能有空格"
          autoComplete="off"
          placeholder="例如：我的晶片-1"
        />
      </label>
    </ActionDialog>
  )
}
