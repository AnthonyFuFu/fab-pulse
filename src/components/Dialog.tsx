import { useLayoutEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { describeError } from '../api/client'

interface DialogProps {
  /** 同時是標題與送出按鈕的文字。 */
  title: string
  subject: ReactNode
  error: unknown
  isPending: boolean
  onClose: () => void
  onSubmit: (form: FormData) => void
  children?: ReactNode
}

/** 填寫表單後送出的對話框。 */
export function Dialog({ title, subject, error, isPending, onClose, onSubmit, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // 要在元素移除之前關閉，瀏覽器才會把焦點還給原本的按鈕
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(new FormData(event.currentTarget))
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
