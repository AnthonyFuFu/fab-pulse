import type { ReactNode } from 'react'

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="app-header">
        <div className="app-header__inner">
          <img src="/favicon.svg" alt="" width="32" height="32" />
          <span className="app-header__name">FabPulse</span>
          <span className="app-header__note">模擬工廠，未連接真實設備</span>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </>
  )
}
