import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { gesture, start, wheel, zoomed, type Point, type Transform } from './photoGesture'

// Zoom medan kameran är igång (#529, kan återanvändas av #560). Samma fingrar, rullning och gränser som efter fotot.
// Zoom 1 är hela kamerabilden. Förval är att bilden fyller ramen.
export function useCameraZoom() {
  const [state, setState] = useState<Transform>(start)
  const fingers = useRef(new Map<number, Point>())
  const stage = useRef<HTMLDivElement>(null)
  const zoomBy = (step: number) => setState(now => ({ ...now, zoom: zoomed(now.zoom + step) }))

  // Egen lyssnare: React kan inte hindra sidan från att rulla.
  useEffect(() => {
    const element = stage.current
    if (!element) return
    const roll = (event: WheelEvent) => {
      event.preventDefault()
      // Skift vrider efter fotot, men kameran går inte att vrida.
      setState(now => wheel(now, { deltaX: event.deltaX, deltaY: event.deltaY, ctrlKey: event.ctrlKey, shiftKey: false }))
    }
    element.addEventListener('wheel', roll, { passive: false })
    return () => element.removeEventListener('wheel', roll)
  })

  const lift = (event: PointerEvent) => { fingers.current.delete(event.pointerId) }
  return {
    zoom: state.zoom,
    zoomBy,
    /** Fyller ramen när kamerabilden och ramen har olika form. */
    fill: (cover: number) => setState({ ...start, zoom: zoomed(cover) }),
    stage: {
      ref: stage,
      tabIndex: 0,
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key !== '+' && event.key !== '-') return
        event.preventDefault()
        zoomBy(event.key === '+' ? .2 : -.2)
      },
      onPointerDown: (event: PointerEvent) => {
        if (fingers.current.size === 2 || (event.target as Element).closest('button')) return
        fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
        event.currentTarget.setPointerCapture(event.pointerId)
      },
      onPointerMove: (event: PointerEvent) => {
        if (!fingers.current.has(event.pointerId)) return
        const before = [...fingers.current.values()]
        fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
        const after = [...fingers.current.values()]
        setState(now => gesture(now, before, after, 1))
      },
      onPointerUp: lift, onPointerCancel: lift, onLostPointerCapture: lift
    }
  }
}
