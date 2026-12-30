import { useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type LiveState = 'connecting' | 'live' | 'lost'

const STREAM_URL = '/api/v1/stream'

/** 伺服器拒絕連線時瀏覽器不會自己重試，隔這段時間重新建立。 */
const RECONNECT_MS = 3_000

/** 短時間內連續的改變合併成一次更新。 */
const BATCH_MS = 300

/** 收到通知後，哪些資料需要重新查詢。 */
const AFFECTED_QUERIES: Record<string, string[]> = {
  'equipment-status': ['dashboard', 'equipment', 'wip'],
  alarm: ['alarms', 'dashboard', 'equipment'],
  lot: ['lots', 'materials', 'dashboard', 'wip'],
  loan: ['loans', 'equipment', 'wip'],
}

const LiveStateContext = createContext<LiveState>('connecting')

export function useLiveState() {
  return useContext(LiveStateContext)
}

/**
 * 接收後端的即時推送（SSE）。推送只通知什麼改變了，內容仍由各頁重新查詢，畫面只有一種資料來源。
 * 分頁切到背景時中斷，回來時重新連線並更新。
 */
export function LiveUpdatesProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<LiveState>('connecting')

  useEffect(() => {
    let source: EventSource | undefined
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined
    let batchTimer: ReturnType<typeof setTimeout> | undefined
    let reconnecting = false
    const pending = new Set<string>()

    function refresh(queries: string[]) {
      queries.forEach((query) => pending.add(query))
      batchTimer ??= setTimeout(() => {
        batchTimer = undefined
        for (const query of pending) void queryClient.invalidateQueries({ queryKey: [query] })
        pending.clear()
      }, BATCH_MS)
    }

    function connect() {
      clearTimeout(reconnectTimer)
      const current = new EventSource(STREAM_URL)
      source = current
      current.addEventListener('connected', () => {
        setState('live')
        // 重新連上時，補查中斷期間錯過的改變
        if (reconnecting) refresh(Object.values(AFFECTED_QUERIES).flat())
        reconnecting = false
      })
      for (const [event, queries] of Object.entries(AFFECTED_QUERIES)) {
        current.addEventListener(event, () => refresh(queries))
      }
      current.onerror = () => {
        setState('lost')
        reconnecting = true
        if (current.readyState === EventSource.CLOSED) reconnectTimer = setTimeout(connect, RECONNECT_MS)
      }
    }

    function disconnect() {
      clearTimeout(reconnectTimer)
      source?.close()
    }

    function followVisibility() {
      disconnect()
      if (document.hidden) return
      reconnecting = true
      setState('connecting')
      connect()
    }

    if (!document.hidden) connect()
    document.addEventListener('visibilitychange', followVisibility)
    return () => {
      document.removeEventListener('visibilitychange', followVisibility)
      disconnect()
      clearTimeout(batchTimer)
    }
  }, [queryClient])

  return <LiveStateContext value={state}>{children}</LiveStateContext>
}
