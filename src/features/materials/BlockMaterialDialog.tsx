import { ActionDialog } from '../../components/ActionDialog'
import { useBlockMaterial } from './queries'
import type { Material } from './types'

interface BlockMaterialDialogProps {
  material: Material
  onClose: () => void
  onDone: (material: Material) => void
}

export function BlockMaterialDialog({ material, onClose, onDone }: BlockMaterialDialogProps) {
  const { mutate, isPending, error } = useBlockMaterial(material.materialLotId)

  return (
    <ActionDialog
      title="停用原料"
      subject={
        <>
          {material.materialLotId}
          <br />
          還在生產的 {material.unfinishedLotCount} 個批次會被扣留。停用後不能恢復。
        </>
      }
      error={error}
      isPending={isPending}
      onClose={onClose}
      onSubmit={(form, blockedBy, remember) =>
        mutate(
          { blockedBy, reason: String(form.get('reason')).trim() },
          {
            onSuccess: (blocked) => {
              remember()
              onDone(blocked)
            },
          },
        )
      }
    >
      <label className="field">
        <span>停用原因</span>
        <textarea name="reason" required rows={3} maxLength={500} />
      </label>
    </ActionDialog>
  )
}
