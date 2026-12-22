import { useEffect, useState } from 'react'
import type { ClientEvents, GameView } from '@tomteland/shared'
import { enableBell, isMuted, setMuted } from './sound'

export function HostControls({ players, start }: { players: number, start: () => void }) {
  return (
    <div className="game">
      <button disabled={players < 2 || players > 4}
        onClick={start}>Starta spelet</button>
    </div>
  )
}

// TV:ns val. Få ord, tydliga symboler och bekräftelse för det som inte går att ångra.
export function HostBar({ game, host, end }: { game: GameView, host: (action: Parameters<ClientEvents['host']>[0]) => void, end: () => void }) {
  const sure = (question: string, then: () => void) => { if (confirm(question)) then() }
  const [sound, setSound] = useState(!isMuted())
  // Webbläsare släpper bara fram ljud efter första tryck. Det räcker med vilket tryck som helst på TV:n.
  useEffect(() => {
    const unlock = () => enableBell()
    document.addEventListener('pointerdown', unlock, { once: true })
    document.addEventListener('keydown', unlock, { once: true })
    return () => { document.removeEventListener('pointerdown', unlock); document.removeEventListener('keydown', unlock) }
  }, [])
  return (
    <div className="host-bar" role="group" aria-label="TV:ns val">
      <button aria-pressed={sound} aria-label={sound ? 'Ljud på. Tryck för att stänga av' : 'Ljud av. Tryck för att slå på'}
        title={sound ? 'Ljud på. Tryck för att stänga av' : 'Ljud av. Tryck för att slå på'}
        onClick={() => { setMuted(sound); setSound(!sound); enableBell() }}>
        {sound ? '🔊' : '🔇'}
      </button>
      {game.phase !== 'lobby' && (game.paused
        ? <button onClick={() => host('resume')} aria-label="Fortsätt spelet" title="Fortsätt spelet">▶</button>
        : <button onClick={() => host('pause')} aria-label="Pausa spelet" title="Pausa spelet">⏸</button>)}
      {game.phase === 'intro' && !game.paused && !game.wyr && (
        <button onClick={() => host('introdone')} aria-label="Hoppa över introt" title="Hoppa över introt">⏭</button>
      )}
      {game.wyr && !game.paused && (
        <button onClick={() => sure('Hoppa över Would you rather?', () => host('skip'))} aria-label="Hoppa över Would you rather" title="Hoppa över Would you rather">⏭</button>
      )}
      {game.phase !== 'lobby' && game.minigame && !game.minigame.finished && (
        <button onClick={() => sure('Hoppa över minispelet?', () => host('skip'))} aria-label="Hoppa över minispelet" title="Hoppa över minispelet">⏭</button>
      )}
      {game.phase !== 'lobby' && <button onClick={() => sure('Börja om spelet? Poängen nollställs.', () => host('restart'))} aria-label="Börja om spelet" title="Börja om spelet">↻</button>}
      <button className="end" onClick={() => sure('Avsluta hela spelet? Det går inte att ångra.', end)} aria-label="Avsluta spelet" title="Avsluta spelet">⏹</button>
    </div>
  )
}
