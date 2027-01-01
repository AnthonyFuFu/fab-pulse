import type { ComponentProps } from 'react'
import { LoginDialog } from '../features/session/LoginDialog'
import { useSession } from '../features/session/queries'
import { Dialog } from './Dialog'

/** 會改變資料的操作共用的對話框；還沒登入時先登入，再回到原本的操作。處理人員由後端依登入的員工記錄。 */
export function ActionDialog({ children, ...dialog }: ComponentProps<typeof Dialog>) {
  const session = useSession()
  const employee = session.data?.employee

  if (!employee) return <LoginDialog reason={`登入後才能${dialog.title}，處理人員會記錄為登入的員工。`} onClose={dialog.onClose} />

  return (
    <Dialog {...dialog}>
      <p>
        處理人員：{employee.employeeId} {employee.name}
      </p>
      {children}
    </Dialog>
  )
}
