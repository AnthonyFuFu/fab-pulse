import { ActionDialog } from '../../components/ActionDialog'
import { useAlarmAction } from './queries'
import { ALARM_TYPE_LABELS, type Alarm } from './types'

interface AlarmActionDialogProps {
  alarm: Alarm
  onClose: () => void
  onDone: (message: string) => void
}

/** 待確認的警報做確認，處理中的警報做解除。 */
export function AlarmActionDialog({ alarm, onClose, onDone }: AlarmActionDialogProps) {
  const { mutate, isPending, error } = useAlarmAction(alarm.id)
  const resolving = alarm.status === 'ACKNOWLEDGED'
  const alarmName = `${alarm.equipmentId} ${ALARM_TYPE_LABELS[alarm.alarmType]}`

  return (
    <ActionDialog
      title={resolving ? '解除警報' : '確認警報'}
      subject={
        <>
          {alarmName}
          <br />
          {alarm.message}
        </>
      }
      error={error}
      isPending={isPending}
      onClose={onClose}
      onSubmit={(form, operator, remember) => {
        const note = String(form.get('note') ?? '').trim()
        mutate(resolving ? { kind: 'resolve', operator, note } : { kind: 'acknowledge', operator }, {
          onSuccess: () => {
            remember()
            onDone(`${alarmName}：${resolving ? '已解除' : '已確認，狀態改為處理中'}。`)
          },
        })
      }}
    >
      {resolving && (
        <label className="field">
          <span>處理說明</span>
          <textarea name="note" required rows={3} maxLength={500} />
        </label>
      )}
    </ActionDialog>
  )
}
