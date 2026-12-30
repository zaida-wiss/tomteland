import { useEffect, useRef } from 'react'
import type { GameView } from '@tomteland/shared'
import { SymbolButton } from './Icon'
import { ReadAloud } from './ReadAloud'
import texter from './stegregler.json'
import './info.css'

export type Steg = keyof typeof texter

// Före minispelet känns det igen på förklaringen, som redan syns. Servern skickar aldrig vilket spel det är.
const MINISPEL = ['julcharader', 'gissa-tiden', 'sorteringskampen', 'ballongtavling', 'reaktionsfoto', 'saker-pa-det-muntligt', 'bokstavsgroten', 'rita-gissa', 'skridskolopp', 'paketet'] as const
const forberedelse = (about: string): Steg => MINISPEL.find(id => texter[id] === about) ?? 'snart'

// Vilket steg spelaren är i (#445). Bygger bara på det som redan syns för spelaren.
export function stegId(game: GameView): Steg {
  if (game.phase === 'lobby') return 'lobby'
  if (game.winner) return 'slut'
  if (game.paused) return 'pausat'
  if (game.wyr) return 'wyr'
  if (game.menu) return 'snart'
  if (game.phase === 'intro') return 'intro'
  if (game.preparation) return forberedelse(game.preparation.about)
  if (game.drawing && !game.drawing.match?.payouts) return 'rita-gissa'
  if (game.timing && game.timing.stage !== 'done') return 'gissa-tiden'
  if (game.sorting && game.sorting.stage !== 'done') return game.sorting.kind === 'balloons' ? 'ballongtavling' : 'sorteringskampen'
  if (game.reaction && game.reaction.stage !== 'done') return 'reaktionsfoto'
  if (game.bet && game.bet.stage !== 'done') return 'saker-pa-det-muntligt'
  if (game.letters && !game.letters.finished) return 'bokstavsgroten'
  if (game.race && game.race.stage !== 'done') return 'skridskolopp'
  if (game.parcel && game.parcel.stage !== 'done') return 'paketet'
  if (game.minigame && !game.minigame.finished) return 'julcharader'
  if (game.auction && !game.auction.resolved) return 'auktion'
  if (game.phase === 'final' && !game.final?.closed) return 'final'
  if (game.wait) return 'vantan'
  return 'klar'
}

export function InfoKnapp({ onClick, expanded }: { onClick: () => void, expanded: boolean }) {
  return <SymbolButton name="info" label="Information" className="info-knapp" expanded={expanded} onClick={onClick} />
}

// Rutan stängs med kryssrutan (ägaren 2026-12-23), och med Escape från tangentbordet.
export function InfoRuta({ steg, berattat, close }: { steg: Steg, berattat?: string, close: () => void }) {
  const ruta = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (ruta.current && !ruta.current.open) ruta.current.showModal() }, [])
  return (
    <dialog ref={ruta} className="info-ruta" aria-labelledby="info-rubrik" onCancel={close}>
      <h2 id="info-rubrik">Så här gör du nu</h2>
      <p>{texter[steg]}</p>
      <ReadAloud key={steg} clip={'info-' + steg} shared />
      <h3>Berättaren sa senast</h3>
      <p>{berattat ?? 'Berättaren har inte sagt något än.'}</p>
      <label className="info-klart"><input type="checkbox" onChange={close} /> Jag har läst eller lyssnat</label>
    </dialog>
  )
}
