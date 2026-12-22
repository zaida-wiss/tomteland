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

const icons = {
  sound: 'M11 5 6 9H3v6h3l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12',
  muted: 'M11 5 6 9H3v6h3l5 4V5Zm5 4 6 6m0-6-6 6',
  play: 'M7 4v16l13-8Z',
  pause: 'M8 5v14M16 5v14',
  skip: 'M5 5v14l11-7Zm14 0v14',
  restart: 'M4 4v6h6M4.5 10a8 8 0 1 1 0 5',
  stop: 'M6 6h12v12H6Z'
}
const Icon = ({ name }: { name: keyof typeof icons }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>

export function SoundButton() {
  const [sound, setSound] = useState(!isMuted())
  const label = sound ? 'Ljud på. Tryck för att stänga av' : 'Ljud av. Tryck för att slå på'
  return (
    <button aria-pressed={sound} aria-label={label} title={label}
      onClick={() => { setMuted(sound); setSound(!sound); enableBell() }}>
      <Icon name={sound ? 'sound' : 'muted'} />
    </button>
  )
}

// Säger vad som raderas, så att man vet vad man bekräftar.
export const endQuestion = 'Avsluta spelet?\nSpelarnas namn, bilder och anteckningar raderas och rummet stängs. Spelet går inte att fortsätta.'

// TV:ns val. Få ord, tydliga symboler och bekräftelse för det som inte går att ångra.
export function HostBar({ game, host, end }: { game: GameView, host: (action: Parameters<ClientEvents['host']>[0]) => void, end: () => void }) {
  const sure = (question: string, then: () => void) => { if (confirm(question)) then() }
  // Webbläsare släpper bara fram ljud efter första tryck. Det räcker med vilket tryck som helst på TV:n.
  useEffect(() => {
    const unlock = () => enableBell()
    document.addEventListener('pointerdown', unlock, { once: true })
    document.addEventListener('keydown', unlock, { once: true })
    return () => { document.removeEventListener('pointerdown', unlock); document.removeEventListener('keydown', unlock) }
  }, [])
  return (
    <div className="host-bar" role="group" aria-label="TV:ns val">
      <SoundButton />
      {game.phase !== 'lobby' && (game.paused
        ? <button onClick={() => host('resume')} aria-label="Fortsätt spelet" title="Fortsätt spelet"><Icon name="play" /></button>
        : <button onClick={() => host('pause')} aria-label="Pausa spelet" title="Pausa spelet"><Icon name="pause" /></button>)}
      {game.phase === 'intro' && !game.paused && !game.wyr && (
        <button onClick={() => host('introdone')} aria-label="Hoppa över introt" title="Hoppa över introt"><Icon name="skip" /></button>
      )}
      {game.wyr && !game.paused && (
        <button onClick={() => sure('Hoppa över Would you rather?', () => host('skip'))} aria-label="Hoppa över Would you rather" title="Hoppa över Would you rather"><Icon name="skip" /></button>
      )}
      {game.wait && (
        <button onClick={() => sure('Hoppa över väntetiden?', () => host('skip'))} aria-label="Hoppa över väntetiden" title="Hoppa över väntetiden"><Icon name="skip" /></button>
      )}
      {game.final && !game.final.closed && !game.paused && (
        <button onClick={() => sure('Avsluta slutgissningen? De som inte har förseglat får inte gissa.', () => host('skip'))} aria-label="Avsluta slutgissningen" title="Avsluta slutgissningen"><Icon name="skip" /></button>
      )}
      {game.phase !== 'lobby' && game.minigame && !game.minigame.finished && (
        <button onClick={() => sure('Hoppa över minispelet?', () => host('skip'))} aria-label="Hoppa över minispelet" title="Hoppa över minispelet"><Icon name="skip" /></button>
      )}
      {game.phase !== 'lobby' && <button onClick={() => sure('Börja om spelet? Poängen nollställs.', () => host('restart'))} aria-label="Börja om spelet" title="Börja om spelet"><Icon name="restart" /></button>}
      <button className="end" onClick={() => sure(endQuestion, end)} aria-label="Avsluta spelet" title="Avsluta spelet"><Icon name="stop" /></button>
    </div>
  )
}
