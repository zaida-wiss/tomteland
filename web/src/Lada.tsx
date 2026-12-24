import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from 'react'
import { Icon } from './Icon'
import './lada.css'

/** Så långt behöver man dra för att lådan ska öppnas eller stängas. */
const SWIPE = 24

// En låda längst ner på mobilen som dras ut (#449, #496). Fliken syns alltid, och lådan blir längre ju mer innehåll den har.
export function Lada({ name, side, label, badge, empty, flik, onClose, children }: {
  name: string, side: 'left' | 'right', label: string, badge?: ReactNode, empty: string, children: ReactNode
  flik?: RefObject<HTMLButtonElement | null>, onClose?: () => void
}) {
  const [open, setOpen] = useState(false)
  useEffect(() => { if (!open) onClose?.() }, [open])
  // Höjden medan fingret drar. Annars styr innehållet.
  const [pulled, setPulled] = useState<number>()
  const drawer = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number, y: number, moved: boolean } | null>(null)

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id: event.pointerId, y: event.clientY, moved: false }
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const from = drag.current
    if (from?.id !== event.pointerId || !event.currentTarget.hasPointerCapture(event.pointerId)) return
    const up = from.y - event.clientY
    if (!from.moved && Math.abs(up) < 5) return
    from.moved = true
    const full = drawer.current!.scrollHeight
    setPulled(Math.min(full, Math.max(0, (open ? full : 0) + up)))
  }

  function drop(event: PointerEvent<HTMLButtonElement>) {
    const from = drag.current
    if (from?.id !== event.pointerId || !from.moved) return
    const up = from.y - event.clientY
    if (Math.abs(up) >= SWIPE) setOpen(up > 0)
    // Släppet avgör läget direkt. Höjden från draget får inte stå kvar tills pekarfångsten släpps.
    setPulled(undefined)
  }

  return (
    <div className={`lada lada-${side} ${name}`}>
      <button ref={flik} type="button" className={`lada-flik ${name}-flik`} aria-label={label} title={label} aria-expanded={open} aria-controls={name}
        onPointerDown={start} onPointerMove={move} onPointerUp={drop} onLostPointerCapture={() => setPulled(undefined)}
        // Ett drag avslutas också med ett klick. Tangentbordet har inget drag.
        onClick={event => { if (!event.detail || !drag.current?.moved) setOpen(!open) }}>
        <Icon name={open ? 'down' : 'up'} />
        {badge}
      </button>
      <div ref={drawer} id={name} className="lada-panel" role="region" aria-label={label}
        data-open={open || pulled !== undefined} style={{ height: pulled }}>
        {children ?? <p className="lada-tom">{empty}</p>}
      </div>
    </div>
  )
}
