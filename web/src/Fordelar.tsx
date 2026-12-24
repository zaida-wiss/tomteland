import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { Advantage, GameView } from '@tomteland/shared'
import { Icon } from './Icon'
import { ElfPicker, type Choice } from './ElfPicker'
import './fordelar.css'

// `picks`: man väljer en spelare före Använd. Vid Peka ut väljer man efter (#493).
const KINDS: Record<Advantage['kind'], { name: string, text: string, picks?: boolean }> = {
  reveal: { name: 'Avslöja uppdrag', text: 'Välj en spelare. Du får veta om hen har ett uppdrag, och då misslyckas det.', picks: true },
  peek: { name: 'Tjuvkika', text: 'Välj en spelare. Du får hens nyaste ledtråd som du inte redan har.', picks: true },
  pass: { name: 'Friköp', text: 'Skicka uppgiften vidare när du blir utpekad.' },
  hacker: { name: 'Hacker', text: 'Välj en spelare. Du står över minispelet och får dubbelt så många tomtepengar som hen tjänar.', picks: true },
  point: { name: 'Peka ut', text: 'Bestäm vem som får göra en uppgift.' }
}
/** Fördelar används bara i förberedelsen ”Snart minispel”, och aldrig medan spelet är pausat (#632). */
export function usable(game: GameView) {
  return !game.paused && !!game.preparation
}

/** Så långt behöver man dra för att lådan ska öppnas eller stängas. */
const SWIPE = 24

type ValProps = {
  advantage: Advantage, choices: Choice[], usable: boolean, target?: number
  pick: (seat: number) => void, back: () => void, use: (id: string, target?: number) => void
}

// En vald fördel: vad den gör, vem den gäller och Använd. Först Använd förbrukar den (#632).
export function FordelVal({ advantage: { id, kind }, choices, usable: allowed, target, pick, back, use }: ValProps) {
  const { name, text, picks } = KINDS[kind]
  const chosen = picks && choices.some(choice => choice.seat === target)
  return (
    <div className="fordelar-val">
      <button type="button" className="fordelar-tillbaka" aria-label="Tillbaka" title="Tillbaka" autoFocus onClick={back}><Icon name="back" /></button>
      <h3><Icon name={kind} />{name}</h3>
      <p>{text}</p>
      {picks && <ElfPicker label="Välj en spelare" choices={choices} selected={target} onPick={pick} />}
      {!allowed && <p>Går att använda när det står Snart minispel.</p>}
      <button type="button" className="fordelar-anvand" disabled={!allowed || (picks && !chosen)}
        onClick={() => use(id, picks ? target : undefined)}><Icon name="use" />Använd</button>
    </div>
  )
}

// Spelarens egna fördelar i en låda längst ner (#449). Fliken syns alltid, och lådan blir längre ju fler man har.
export function Fordelar({ advantages = [], choices = [], usable: allowed = false, use }: {
  advantages?: Advantage[], choices?: Choice[], usable?: boolean, use: (id: string, target?: number) => void
}) {
  const [open, setOpen] = useState(false)
  const [chosen, setChosen] = useState<string>()
  const [target, setTarget] = useState<number>()
  const advantage = advantages.find(a => a.id === chosen)
  function choose(id?: string) {
    setChosen(id)
    setTarget(undefined)
  }
  // Fälls lådan in har ingenting hänt, och nästa gång börjar man om från listan.
  useEffect(() => { if (!open) choose() }, [open])
  // Höjden medan fingret drar. Annars styr innehållet.
  const [pulled, setPulled] = useState<number>()
  const drawer = useRef<HTMLDivElement>(null)
  const flik = useRef<HTMLButtonElement>(null)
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
      <button ref={flik} type="button" className="fordelar-flik" aria-label="Dina fördelar" title="Dina fördelar" aria-expanded={open} aria-controls="fordelar"
        onPointerDown={start} onPointerMove={move} onPointerUp={drop} onLostPointerCapture={() => setPulled(undefined)}
        // Ett drag avslutas också med ett klick. Tangentbordet har inget drag.
        onClick={event => { if (!event.detail || !drag.current?.moved) setOpen(!open) }}>
        <Icon name={open ? 'down' : 'up'} />
      </button>
      <div ref={drawer} id="fordelar" className="fordelar-lada" role="region" aria-label="Dina fördelar"
        data-open={open || pulled !== undefined} style={{ height: pulled }}>
        {advantage
          ? <FordelVal advantage={advantage} choices={choices} usable={allowed} target={target} pick={setTarget} back={() => { flik.current?.focus(); choose() }}
            use={(id, seat) => { flik.current?.focus(); use(id, seat) }} />
          : advantages.length > 0
            ? <ul>{advantages.map(({ id, kind }) => <li key={id}>
              <button type="button" onClick={() => choose(id)}><Icon name={kind} /><span>{KINDS[kind].name}</span></button>
            </li>)}</ul>
            : <p className="fordelar-tom">Inga fördelar</p>}
      </div>
    </div>
  )
}
