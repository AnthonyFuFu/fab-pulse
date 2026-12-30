import { useState, type PointerEvent } from 'react'

/** 游標或手指在圖上的水平位置，0 到 1；離開時是 null。 */
export function usePlotPointer() {
  const [ratio, setRatio] = useState<number | null>(null)

  function track(event: PointerEvent<HTMLElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    setRatio(width > 0 ? Math.min(1, Math.max(0, (event.clientX - left) / width)) : null)
  }

  return {
    ratio,
    handlers: { onPointerMove: track, onPointerDown: track, onPointerLeave: () => setRatio(null) },
  }
}
