import { useState } from 'react'
import { LoginDialog } from './LoginDialog'
import { useLogout, useSession } from './queries'

/** 頁首右側：登入，或目前的員工與登出。 */
export function SessionMenu() {
  const [loggingIn, setLoggingIn] = useState(false)
  const session = useSession()
  const { mutate: logout, isPending } = useLogout()
  const employee = session.data?.employee

  return (
    <div className="session-menu">
      {employee ? (
        <>
          <span>{employee.name}</span>
          <button type="button" disabled={isPending} onClick={() => logout()}>
            登出
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setLoggingIn(true)}>
          登入
        </button>
      )}
      {loggingIn && (
        <LoginDialog
          reason="查看不需要登入；確認警報、投片與判定批次等操作需要。"
          onClose={() => setLoggingIn(false)}
          onDone={() => setLoggingIn(false)}
        />
      )}
    </div>
  )
}
