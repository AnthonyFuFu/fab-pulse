import { useCallback, useEffect, useState } from 'react'
import { fetchSystemHealth } from '../api/health'
import type { SystemHealth } from '../types/health'

const REFRESH_INTERVAL_MS = 10_000

export type SystemHealthState =
  | { phase: 'loading' }
  | { phase: 'error'; checkedAt: Date }
  | { phase: 'success'; health: SystemHealth; checkedAt: Date }

/** 每次檢查完成後等 10 秒再查下一次；recheck 會立刻重新開始。 */
export function useSystemHealth() {
  const [state, setState] = useState<SystemHealthState>({ phase: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined

    async function check() {
      let next: SystemHealthState
      try {
        const health = await fetchSystemHealth(controller.signal)
        next = { phase: 'success', health, checkedAt: new Date() }
      } catch {
        next = { phase: 'error', checkedAt: new Date() }
      }
      if (controller.signal.aborted) return
      setState(next)
      timer = setTimeout(check, REFRESH_INTERVAL_MS)
    }

    void check()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [attempt])

  const recheck = useCallback(() => {
    setState({ phase: 'loading' })
    setAttempt((current) => current + 1)
  }, [])

  return { state, recheck }
}
