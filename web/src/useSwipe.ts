import { useRef, type PointerEvent } from 'react'

// Svep så långt i pixlar att det räknas som ett byte.
const SWIPE_PX = 50

// Åt vänster: nästa. Åt höger: föregående.
export function swipeStep(dx: number): 1 | -1 | 0 {
  return dx <= -SWIPE_PX ? 1 : dx >= SWIPE_PX ? -1 : 0
}

export function useSwipe(step?: (step: 1 | -1) => void) {
  const start = useRef<number>(undefined)
  if (!step) return {}
  return {
    onPointerDown(event: PointerEvent) { if (event.button === 0) start.current = event.clientX },
    // Pekaren fångas först när den rör sig, så att ett vanligt tryck fortfarande når knapparna.
    // Efter ett drag går klicket till ytan och inte till namnet under fingret.
    onPointerMove(event: PointerEvent) {
      if (start.current !== undefined && Math.abs(event.clientX - start.current) > 10) event.currentTarget.setPointerCapture(event.pointerId)
    },
    onPointerUp(event: PointerEvent) {
      if (start.current === undefined) return
      const direction = swipeStep(event.clientX - start.current)
      start.current = undefined
      if (direction) step(direction)
    },
    onPointerCancel() { start.current = undefined }
  }
}
