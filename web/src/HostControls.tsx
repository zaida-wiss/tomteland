import { useEffect, useState } from 'react'
import type { ClientEvents, GameView, HostStep } from '@tomteland/shared'
import { enableBell, isMuted, setMuted } from './sound'
import { Icon } from './Icon'
import { Forval } from './Forval'
import { ValjMysterium } from './ValjMysterium'
import './meny.css'

// Efter portalen väljer den som styr TV:n läge (#816). Valet låses för kvällen, så sedan finns bara det valda.
export function HostControls({ players, mode, start }: { players: number, mode?: 'full' | 'mini', start: (mode: 'full' | 'mini', story?: string) => void }) {
  // Hela spelet börjar med att välja mysterium (#1277).
  const [choosing, setChoosing] = useState(false)
  if (choosing) return <ValjMysterium back={() => setChoosing(false)} start={story => start('full', story)} />
  return (
    <div className="game lagesval">
      {/* 2–30 nissar överallt (beslut 2026-12-22, #640). Samma gränser som server/src/limits.ts. */}
      {([['full', 'Hela spelet', '🕵️'], ['mini', 'Bara minispel', '🎲']] as const).filter(([id]) => !mode || mode === id).map(([id, name, symbol]) => (
        <button key={id} className="nasta" disabled={players < 2 || players > 30} onClick={() => id === 'full' ? setChoosing(true) : start(id)}>
          <span aria-hidden="true">{symbol} </span>{name}
        </button>
      ))}
    </div>
  )
}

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
// `remote` är mobilen som har fått TV-kontrollen (#1213): bara det som för spelet framåt.
export function HostBar({ game, host, end, viewer, remote }: { viewer?: boolean, remote?: boolean, game: GameView, host: (action: Parameters<ClientEvents['host']>[0], step?: HostStep | number) => void, end: () => void }) {
  const timing = (!!game.timing && game.timing.stage !== 'done') || (!!game.sorting && game.sorting.stage !== 'done')
  const reaction = !!game.reaction && game.reaction.stage !== 'done'
  const betting = !!game.bet && game.bet.stage !== 'done'
  const letters = !!game.letters && !game.letters.finished
  const parcel = !!game.parcel && game.parcel.stage !== 'done'
  const skating = !!game.skating && game.skating.stage !== 'done'
  const race = !!game.race && game.race.stage !== 'done'
  const sure = (question: string, then: () => void) => { if (confirm(question)) then() }
  // Webbläsare släpper bara fram ljud efter första tryck. Det räcker med vilket tryck som helst på TV:n.
  useEffect(() => {
    if (remote) return
    const unlock = () => enableBell()
    document.addEventListener('pointerdown', unlock, { once: true })
    document.addEventListener('keydown', unlock, { once: true })
    return () => { document.removeEventListener('pointerdown', unlock); document.removeEventListener('keydown', unlock) }
  }, [remote])
  // En tittare (#994) väljer bara om det ska höras.
  if (viewer) return <div className="host-bar" role="group" aria-label="Ljud"><SoundButton /></div>
  return (
    <div className={remote ? 'tv-kontrollen' : 'host-bar'} role="group" aria-label={remote ? 'TV-kontrollen' : 'TV:ns val'}>
      {remote ? <span><Icon name="remote" />Du styr TV:n</span> : <SoundButton />}
      <Forval game={game} host={host} />
      {game.phase !== 'lobby' && (game.paused
        ? <button onClick={() => host('resume')} aria-label="Fortsätt spelet" title="Fortsätt spelet"><Icon name="play" /></button>
        : !timing && !reaction && !letters && !skating && !race && !parcel && <button onClick={() => host('pause')} aria-label="Pausa spelet" title="Pausa spelet"><Icon name="pause" /></button>)}
      {game.phase === 'intro' && !game.paused && !game.wyr && !game.preparation && (
        <button onClick={() => sure('Hoppa över introt?', () => host('introdone'))} aria-label="Hoppa över introt" title="Hoppa över introt"><Icon name="skip" /></button>
      )}
      {(game.news || game.summary) && !game.paused && (
        <button onClick={() => sure('Gå vidare utan att vänta på alla?', () => host('skip'))} aria-label="Hoppa vidare" title="Hoppa vidare"><Icon name="skip" /></button>
      )}
      {game.wyr && !game.paused && (
        <button onClick={() => sure('Hoppa över Would you rather?', () => host('skip'))} aria-label="Hoppa över Would you rather" title="Hoppa över Would you rather"><Icon name="skip" /></button>
      )}
      {game.wait && (
        <button onClick={() => sure('Hoppa över väntetiden?', () => host('skip'))} aria-label="Hoppa över väntetiden" title="Hoppa över väntetiden"><Icon name="skip" /></button>
      )}
      {game.auction && !game.auction.resolved && !game.paused && (
        <button onClick={() => sure('Hoppa över auktionen? Buden som finns räknas.', () => host('skip'))} aria-label="Hoppa över auktionen" title="Hoppa över auktionen"><Icon name="skip" /></button>
      )}
      {!remote && game.mode === 'mini' && game.preparation && !game.paused && (
        <button onClick={() => host('menu')} aria-label="Tillbaka till menyn" title="Tillbaka till menyn"><Icon name="back" /></button>
      )}
      {game.preparation && !game.paused && (
        <button onClick={() => sure('Sluta vänta på Redo? Minispelet startar med dem som är redo. Är de färre än två hoppas det över.', () => host('skip', 'preparation'))} aria-label="Sluta vänta på Redo" title="Sluta vänta på Redo"><Icon name="skip" /></button>
      )}
      {game.final && !game.final.closed && !game.paused && game.final.clock?.stage === 'discussion' && (
        <button onClick={() => sure('Börja betänketiden nu? Då kan de förseglas.', () => host('skip', 'discussion'))} aria-label="Börja betänketiden" title="Börja betänketiden"><Icon name="skip" /></button>
      )}
      {game.final && !game.final.closed && !game.paused && game.final.clock?.stage !== 'discussion' && !(remote && game.final.clock?.stage === 'thinking') && (
        <button onClick={() => sure('Avsluta slutgissningen? De som inte har förseglat får inte gissa.', () => host('skip', game.final?.clock?.stage))} aria-label="Avsluta slutgissningen" title="Avsluta slutgissningen"><Icon name="skip" /></button>
      )}
      {!remote && game.bet?.stage === 'ready' && !game.paused && (
        <button onClick={() => sure('Byta till en ny utmaning?', () => host('swap'))} aria-label="Byt utmaning" title="Byt utmaning"><Icon name="swap" /></button>
      )}
      {!game.timing?.utslag && (timing || reaction || betting || letters || skating || race || parcel || (!!game.drawing?.match && !game.drawing.match.payouts) || (game.phase !== 'lobby' && game.minigame && !game.minigame.finished)) && (
        <button onClick={() => sure('Hoppa över minispelet?', () => host('skip'))} aria-label="Hoppa över minispelet" title="Hoppa över minispelet"><Icon name="skip" /></button>
      )}
      {!remote && game.phase !== 'lobby' && <button onClick={() => sure('Börja om spelet? Poängen nollställs.', () => host('restart'))} aria-label="Börja om spelet" title="Börja om spelet"><Icon name="restart" /></button>}
      {!remote && <button className="end" onClick={() => sure(endQuestion, end)} aria-label="Avsluta spelet" title="Avsluta spelet"><Icon name="stop" /></button>}
    </div>
  )
}
