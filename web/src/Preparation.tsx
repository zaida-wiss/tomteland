import { useEffect } from 'react'
import type { GameView } from '@tomteland/shared'
import { beep, enableBell } from './sound'

export { enableBell }

function callPlayers() {
  if (navigator.vibrate?.([140, 80, 140])) return
  beep([660, 880], 0.26)
}

export function Preparation({ game, choose }: { game: GameView, choose: (action: 'ready' | 'override') => void }) {
  const waiting = game.preparation!
  const alertPlayer = !!game.me && !waiting.ready
  useEffect(() => {
    if (alertPlayer) callPlayers()
  }, [alertPlayer, game.phase])
  return (
    <div className="gather">
      <h2>Snart minispel</h2>
      <p>En nisse visar en julfras utan ord. Ni andra gissar högt.</p>
      <p aria-live="polite">Väntar på {waiting.missing.map(seat => game.names?.[seat - 1] ?? 'Nisse ' + seat).join(', ')}</p>
      {game.me && (!waiting.ready
        ? <button onClick={() => choose('ready')}>Redo</button>
        : <button disabled={waiting.voted} onClick={() => choose('override')}>Starta ändå</button>)}
      <small>{waiting.votes} av {game.needed} röster för att starta ändå</small>
    </div>
  )
}
