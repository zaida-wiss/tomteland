import type { GameView } from '@tomteland/shared'
import { ReadyCall } from './ReadyCall'

export function Preparation({ game, choose }: { game: GameView, choose: (action: 'ready' | 'override') => void }) {
  const waiting = game.preparation!
  // Skridskobanornas gemensamma uppställning (#1159).
  const setup = !!waiting.klara
  const list = (seats: number[]) => seats.length > 6 ? seats.length + ' nissar' : seats.map(seat => game.names?.[seat - 1] ?? 'Nisse ' + seat).join(', ')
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
    </div>
  )
}
