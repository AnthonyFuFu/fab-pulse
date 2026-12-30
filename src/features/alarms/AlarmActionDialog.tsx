import { useLayoutEffect, useRef, type FormEvent } from 'react'
import { describeError } from '../../api/client'
import { useAlarmAction } from './queries'
import { ALARM_TYPE_LABELS, type Alarm } from './types'

const OPERATOR_KEY = 'fabpulse.operator'

interface AlarmActionDialogProps {
  alarm: Alarm
  onClose: () => void
  onDone: (message: string) => void
}

/** 待確認的警報做確認，處理中的警報做解除。 */
export function AlarmActionDialog({ alarm, onClose, onDone }: AlarmActionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { mutate, isPending, error } = useAlarmAction(alarm.id)
  const resolving = alarm.status === 'ACKNOWLEDGED'
  const actionName = resolving ? '解除警報' : '確認警報'
  const alarmName = `${alarm.equipmentId} ${ALARM_TYPE_LABELS[alarm.alarmType]}`

  // 要在元素移除之前關閉，瀏覽器才會把焦點還給原本的按鈕
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const operator = String(form.get('operator')).trim()
    const note = String(form.get('note') ?? '').trim()
    mutate(resolving ? { kind: 'resolve', operator, note } : { kind: 'acknowledge', operator }, {
      onSuccess: () => {
        localStorage.setItem(OPERATOR_KEY, operator)
        onDone(`${alarmName}：${resolving ? '已解除' : '已確認，狀態改為處理中'}。`)
      },
    })
  }

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="alarm-dialog-title" onCancel={(event) => {
      event.preventDefault()
      onClose()
    }}>
      <form onSubmit={submit}>
        <h2 id="alarm-dialog-title">{actionName}</h2>
        <p className="dialog__subject">
          {alarmName}
          <br />
          {alarm.message}
        </p>
        <label className="field">
          <span>處理人員</span>
          <input
            name="operator"
            required
            pattern=".*\S.*"
            title="請輸入處理人員"
            maxLength={100}
            autoComplete="off"
            defaultValue={localStorage.getItem(OPERATOR_KEY) ?? ''}
          />
        </label>
        {resolving && (
          <label className="field">
            <span>處理說明</span>
            <textarea name="note" required rows={3} maxLength={500} />
          </label>
        )}
        {error && (
          <p className="form-error" role="alert">
            {describeError(error)}
          </p>
        )}
        <div className="dialog__buttons">
          <button type="button" className="button--plain" onClick={onClose}>
            取消
          </button>
          <button type="submit" disabled={isPending}>
            {actionName}
          </button>
        </div>
      </form>
    </dialog>
  )
}
