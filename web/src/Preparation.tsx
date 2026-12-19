import { useEffect } from 'react'
import type { GameView } from '@tomteland/shared'

let audio: AudioContext | undefined

// Mobile browsers require the first resume to run in a tap handler.
export function enableBell() {
  try {
    audio ??= new AudioContext()
    void audio.resume().catch(() => {})
  } catch {
    // The visible invitation also works without audio or vibration.
  }
}

function callPlayers() {
  if (navigator.vibrate?.([140, 80, 140])) return
  if (!audio || audio.state !== 'running') return
  const sound = audio.createOscillator()
  const volume = audio.createGain()
  const time = audio.currentTime
  sound.frequency.setValueAtTime(660, time)
  sound.frequency.setValueAtTime(880, time + 0.18)
  volume.gain.setValueAtTime(0.1, time)
  volume.gain.exponentialRampToValueAtTime(0.001, time + 0.8)
  sound.connect(volume).connect(audio.destination)
  sound.start()
  sound.stop(time + 0.8)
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
