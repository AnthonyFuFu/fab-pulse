import { NavLink, Outlet } from 'react-router'

const PAGES = [
  { path: '/', name: '總覽' },
  { path: '/equipment', name: '設備' },
  { path: '/alarms', name: '警報' },
  { path: '/system', name: '系統狀態' },
]

export function AppLayout() {
  return (
    <>
      <a className="skip-link" href="#main">
        跳到主要內容
      </a>
      <header className="app-header">
        <div className="app-header__inner">
          <img src="/favicon.svg" alt="" width="32" height="32" />
          <span className="app-header__name">FabPulse</span>
          <nav className="app-nav" aria-label="主選單">
            {PAGES.map(({ path, name }) => (
              <NavLink key={path} to={path} end={path === '/'}>
                {name}
              </NavLink>
            ))}
          </nav>
          <span className="app-header__note">模擬工廠，未連接真實設備</span>
        </div>
      </header>
      <main className="app-main" id="main">
        <Outlet />
      </main>
    </>
  )
}
