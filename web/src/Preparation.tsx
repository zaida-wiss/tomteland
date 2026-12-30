import type { GameView } from '@tomteland/shared'
import { ReadyCall } from './ReadyCall'
import './preparation.css'

type Props = {
  game: GameView
  choose: (action: 'ready' | 'override') => void
  /** Bara för den som styr TV:n (#1288). */
  host?: (action: 'short' | 'actor', seat?: number) => void
}

export function Preparation({ game, choose, host }: Props) {
  const waiting = game.preparation!
  // Skridskobanornas gemensamma uppställning (#1159).
  const setup = !!waiting.klara
  const name = (seat: number) => game.names?.[seat - 1] ?? 'Nisse ' + seat
  const list = (seats: number[]) => seats.length > 6 ? seats.length + ' nissar' : seats.map(name).join(', ')
  const mark = (on: boolean) => on ? '✓ ' : ''
  return (
    <div className="gather">
      {/* Mellan rundorna (#1075) är spelet redan förklarat. */}
      <h2>{setup ? 'Ställ in mobilerna' : waiting.round ? `Omgång ${waiting.round} av ${waiting.rounds}` : 'Snart minispel'}</h2>
      {setup && <p>Alla gör testet på sin mobil samtidigt och trycker Redo. Sedan turas ni om.</p>}
      {!!waiting.klara?.length && <p>✓ Klara: {list(waiting.klara)}</p>}
      {!waiting.round && <p>{waiting.about}</p>}
      <p aria-live="polite">Väntar på {list(waiting.missing)}</p>
      {game.me && (!waiting.ready
        ? <ReadyCall onReady={() => choose('ready')} />
        : <button disabled={waiting.voted} onClick={() => choose('override')}>Starta ändå</button>)}
      <small>{waiting.votes} av {game.needed} röster för att starta ändå</small>
      {/* Valen (#1288) är diskreta och aldrig ett steg man måste ta: förvalt får alla köra. */}
      {host && (waiting.short !== undefined || waiting.actors) && <div className="forval">
        {waiting.short !== undefined && <button aria-pressed={waiting.short} onClick={() => host('short')}>{mark(waiting.short)}Kortare spel</button>}
        {waiting.actors && <details>
          <summary>Välj vilka som ritar eller visar</summary>
          <p>De som inte är valda gissar bara.</p>
          {waiting.actors.map(({ seat, on }) => <button key={seat} aria-pressed={on} onClick={() => host('actor', seat)}>{mark(on)}{name(seat)}</button>)}
        </details>}
      </div>}
    </div>
  )
}
