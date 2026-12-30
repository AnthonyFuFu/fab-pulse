import { useLayoutEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { describeError } from '../api/client'

const OPERATOR_KEY = 'fabpulse.operator'

interface ActionDialogProps {
  /** 同時是標題與送出按鈕的文字。 */
  title: string
  subject: ReactNode
  error: unknown
  isPending: boolean
  onClose: () => void
  /** 成功後呼叫 remember，下次自動帶入處理人員。 */
  onSubmit: (form: FormData, operator: string, remember: () => void) => void
  children?: ReactNode
}

/** 需要填寫處理人員的操作共用的對話框。 */
export function ActionDialog({ title, subject, error, isPending, onClose, onSubmit, children }: ActionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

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
    onSubmit(form, operator, () => localStorage.setItem(OPERATOR_KEY, operator))
  }

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <form onSubmit={submit}>
        <h2 id="dialog-title">{title}</h2>
        <p className="dialog__subject">{subject}</p>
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
        {children}
        {error != null && (
          <p className="form-error" role="alert">
            {describeError(error)}
          </p>
        )}
        <div className="dialog__buttons">
          <button type="button" className="button--plain" onClick={onClose}>
            取消
          </button>
          <button type="submit" disabled={isPending}>
            {title}
          </button>
        </div>
      </form>
    </dialog>
  )
}
