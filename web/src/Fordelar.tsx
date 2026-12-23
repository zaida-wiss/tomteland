import { useRef, useState, type PointerEvent } from 'react'
import type { Advantage, GameView } from '@tomteland/shared'
import { Icon } from './Icon'
import './fordelar.css'

const NAMES: Record<Advantage['kind'], string> = {
  reveal: 'Avslöja uppdrag', peek: 'Tjuvkika', pass: 'Friköp', hacker: 'Hacker', point: 'Peka ut'
}
/** Fördelar används bara i förberedelsen före ett minispel, och aldrig medan spelet är pausat (#632). */
export function usable(game: GameView) {
  return !game.paused && (!!game.preparation || (!!game.wait && !game.wait.after))
}

/** Så långt behöver man dra för att lådan ska öppnas eller stängas. */
const SWIPE = 24

// Spelarens egna fördelar i en låda längst ner (#449). Fliken syns alltid, och lådan blir längre ju fler man har.
export function Fordelar({ advantages = [], usable: allowed = false, use }: { advantages?: Advantage[], usable?: boolean, use: (id: string) => void }) {
  const [open, setOpen] = useState(false)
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
    // Dragets höjd släpps i samma steg som det nya läget, så att lådan aldrig står kvar halvdragen (#608).
    setPulled(undefined)
    if (Math.abs(up) >= SWIPE) setOpen(up > 0)
  }

  return (
    <div className="fordelar">
      <button type="button" className="fordelar-flik" aria-label="Dina fördelar" title="Dina fördelar" aria-expanded={open} aria-controls="fordelar"
        onPointerDown={start} onPointerMove={move} onPointerUp={drop} onLostPointerCapture={() => setPulled(undefined)}
        // Ett drag avslutas också med ett klick. Tangentbordet har inget drag.
        onClick={event => { if (!event.detail || !drag.current?.moved) setOpen(!open) }}>
        <Icon name={open ? 'down' : 'up'} />
      </button>
      <div ref={drawer} id="fordelar" className="fordelar-lada" role="region" aria-label="Dina fördelar"
        data-open={open || pulled !== undefined} style={{ height: pulled }}>
        {advantages.length > 0
          ? <ul>{advantages.map(({ id, kind }) => <li key={id}>
            <Icon name={kind} /><span>{NAMES[kind]}</span>
            <button type="button" disabled={!allowed} onClick={() => use(id)}><Icon name="use" />Använd</button>
          </li>)}</ul>
          : <p className="fordelar-tom">Inga fördelar</p>}
      </div>
    </div>
  )
}
