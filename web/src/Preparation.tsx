import type { GameView } from '@tomteland/shared'
import { ReadyCall } from './ReadyCall'

export function Preparation({ game, choose }: { game: GameView, choose: (action: 'ready' | 'override') => void }) {
  const waiting = game.preparation!
  return (
    <div className="gather">
      <h2>Snart minispel</h2>
      <p>{waiting.about}</p>
      <p aria-live="polite">Väntar på {waiting.missing.length > 6 ? waiting.missing.length + ' nissar' : waiting.missing.map(seat => game.names?.[seat - 1] ?? 'Nisse ' + seat).join(', ')}</p>
      {game.me && (!waiting.ready
        ? <ReadyCall label="Redo" onReady={() => choose('ready')} />
        : <button disabled={waiting.voted} onClick={() => choose('override')}>Starta ändå</button>)}
      <small>{waiting.votes} av {game.needed} röster för att starta ändå</small>
    </div>
  )
}
