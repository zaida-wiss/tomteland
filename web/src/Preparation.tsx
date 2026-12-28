import type { GameView } from '@tomteland/shared'
import { ReadyCall } from './ReadyCall'

export function Preparation({ game, choose }: { game: GameView, choose: (action: 'ready' | 'override') => void }) {
  const waiting = game.preparation!
  return (
    <div className="gather">
      {/* Mellan rundorna (#1075) är spelet redan förklarat. */}
      <h2>{waiting.round ? `Omgång ${waiting.round} av ${waiting.rounds}` : 'Snart minispel'}</h2>
      {!waiting.round && <p>{waiting.about}</p>}
      <p aria-live="polite">Väntar på {waiting.missing.length > 6 ? waiting.missing.length + ' nissar' : waiting.missing.map(seat => game.names?.[seat - 1] ?? 'Nisse ' + seat).join(', ')}</p>
      {game.me && !waiting.watching && (!waiting.ready
        ? <ReadyCall onReady={() => choose('ready')} />
        : <button disabled={waiting.voted} onClick={() => choose('override')}>Starta ändå</button>)}
      {!waiting.watching && <small>{waiting.votes} av {game.needed} röster för att starta ändå</small>}
    </div>
  )
}
