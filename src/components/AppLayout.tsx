import { NavLink, Outlet } from 'react-router'
import { useLiveState } from '../features/live/LiveUpdates'
import { StepReminders } from '../features/lots/StepReminders'
import { SessionMenu } from '../features/session/SessionMenu'

const PAGES = [
  { path: '/', name: '總覽' },
  { path: '/monitoring', name: '監控' },
  { path: '/equipment', name: '設備' },
  { path: '/stations', name: '站點' },
  { path: '/lots', name: '批次' },
  { path: '/materials', name: '原料' },
  { path: '/wip', name: 'WIP' },
  { path: '/loans', name: '借機' },
  { path: '/alarms', name: '警報' },
  { path: '/simulation', name: '模擬' },
  { path: '/system', name: '系統' },
]

export function AppLayout() {
  const live = useLiveState()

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
          <SessionMenu />
        </div>
      </header>
      <div role="status">
        {live === 'lost' && (
          <p className="live-lost">即時更新中斷，正在重新連線。這段時間改為每 5 秒更新一次。</p>
        )}
      </div>
      <main className="app-main" id="main">
        <Outlet />
      </main>
      <StepReminders />
    </>
  )
}
