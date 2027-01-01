import { Dialog } from '../../components/Dialog'
import { useLogin } from './queries'

interface LoginDialogProps {
  reason: string
  onClose: () => void
  onDone?: () => void
}

export function LoginDialog({ reason, onClose, onDone }: LoginDialogProps) {
  const { mutate, isPending, error } = useLogin()

  return (
    <Dialog
      title="登入"
      subject={reason}
      error={error}
      isPending={isPending}
      onClose={onClose}
      onSubmit={(form) =>
        mutate(
          { employeeId: String(form.get('employeeId')).trim(), password: String(form.get('password')) },
          { onSuccess: onDone },
        )
      }
    >
      <label className="field">
        <span>員工編號</span>
        <input name="employeeId" required maxLength={20} autoComplete="username" autoCapitalize="none" />
      </label>
      <label className="field">
        <span>密碼</span>
        <input name="password" type="password" required maxLength={72} autoComplete="current-password" />
      </label>
    </Dialog>
  )
}
