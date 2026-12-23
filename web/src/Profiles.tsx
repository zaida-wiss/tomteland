import type { ElfProfile, GameView, ClientEvents } from '@tomteland/shared'
import { useEffect, useRef, useState } from 'react'
import { ElfPortrait } from './ElfPortrait'
import type { View } from './elfHole'
import { frontScale, queuePosition, queueSize } from './lobbyQueue'
import { PhotoEditor } from './PhotoEditor'
import './profiles.css'

const connection = { online: 'Ansluten', offline: 'Frånkopplad', left: 'Har lämnat' }

function Coins({ amount }: { amount: number }) {
  return (
    <span className="coins">
      <svg role="img" aria-label={amount + ' tomtepengar'} viewBox="0 0 24 24" width="22" height="22">
        <circle cx="12" cy="12" r="10" fill="#f2c14e" stroke="#9a6b12" strokeWidth="2" />
        <circle cx="12" cy="12" r="6" fill="none" stroke="#c28f1f" strokeWidth="1.5" />
      </svg>
      <b aria-hidden="true">{amount}</b>
    </span>
  )
}

// Namnet är bara text tills man trycker på det.
function Editable({ value, label, commit, nisse }: { value: string, label: string, commit: (text: string, done: (ok: boolean) => void) => void, nisse?: boolean }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(value)
  const [taken, setTaken] = useState(false)
  useEffect(() => { setText(value); setTaken(false) }, [value])
  const leave = () => {
    setEditing(false)
    if (text.trim() && text !== value) commit(text, ok => { setTaken(!ok); if (!ok) setText(value) })
    else setText(value)
  }
  return (
    <>
      {editing
        ? <input value={text} maxLength={20} aria-label={label} autoFocus onChange={event => setText(event.target.value)}
            onBlur={leave} onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }} />
        : <button className={'name-text' + (nisse ? ' nisse-name' : '')} title={'Ändra: ' + label}
            onClick={() => { setTaken(false); setEditing(true) }}>{value}</button>}
      {taken && <span role="alert">⛔ Namnet är upptaget</span>}
    </>
  )
}

function Profile({ elf, remove, view, reroll, stand, queue, rename, introduce }: { rename?: (name: string, acknowledge?: (ok: boolean) => void) => void, introduce?: (playerName: string) => void, queue?: { position: number, count: number, away: boolean }, elf: ElfProfile, remove?: (seat: number) => void, view: View, reroll?: () => void, stand?: boolean }) {
  const name = elf.name
  const portrait = elf.photo ? 'egen bild' : elf.face ? 'exempelbild' : 'standardprofil'
  const nisse = rename && (
    <span className="name-field">
      <button className="dice" aria-label="Slumpa nytt nissenamn" onClick={() => rename('')} />
      <Editable nisse label="Ditt nissenamn" value={name} commit={rename} />
    </span>
  )
  return (
    <div className={'elf' + (queue?.away ? ' in-portal' : '')} style={queue && { order: queue.position, '--front': frontScale(queue.position, queue.count) } as React.CSSProperties}>
      <div role="img" aria-label={name + ' med ' + portrait} className={'elf-portrait ' + view}>
        <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view={stand ? (view === 'head' ? 'head' : 'stand') : view} />
      </div>
      {reroll && <button className="reroll" aria-label="Slumpa ny nissefigur" onClick={reroll}>🎲</button>}
      <div className="elf-info">
        {/* Har spelaren skrivit sitt namn står det stort, med nissenamnet litet under. */}
        <strong>
          <span role="img" aria-label={connection[elf.status]} className={'dot ' + (elf.status === 'online' ? 'on' : 'off')} />
          {elf.playerName
            ? introduce ? <Editable label="Ditt namn" value={elf.playerName} commit={introduce} /> : elf.playerName
            : rename ? nisse : <span className="nisse-name">{name}</span>}
        </strong>
        {elf.playerName && (rename ? <span className="nisse-line">{nisse}</span> : <span className="nisse-line nisse-name">{name}</span>)}
        {remove && elf.status !== 'left' && (
          <button className="remove" aria-label={'Ta bort ' + name} onClick={() => remove(elf.seat)}>✕</button>
        )}
        {elf.status !== 'left' && <span className="balance"><Coins amount={elf.coins} /></span>}
      </div>
    </div>
  )
}

// Portalen vid Tomtelandet: de som gått med turas om att stå i den, med en hängande skylt.
function Portal({ elf, turn }: { elf?: ElfProfile, turn: number }) {
  return (
    <figure className="portal" aria-label="Tomtelandet">
      <h3>Välkommen till Tomteland</h3>
      {elf && (
        <>
          <div className="portal-nisse" key={turn}><ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view="stand" /></div>
          <figcaption>
            {elf.playerName && <b><span role="img" aria-label={connection[elf.status]} className={'dot ' + (elf.status === 'online' ? 'on' : 'off')} />{elf.playerName}</b>}
            <span className="nisse-name">{elf.name}</span>
          </figcaption>
        </>
      )}
    </figure>
  )
}

// Alla namn får samma storlek: längsta namnet avgör, så att inget kapas och alla följs åt.
function nameSize(profiles: ElfProfile[]) {
  const longest = Math.max(0, ...profiles.map(p => p.name.length))
  return Math.max(1, longest <= 12 ? 1.45 : 1.45 * 12 / longest * 1.25) + 'rem'
}

export function Profiles({ shared, profiles, game, choose, remove, rename, setPhoto, reroll, introduce }: {
  introduce?: (playerName: string) => void
  reroll?: () => void
  remove?: (seat: number) => void
  rename?: (name: string, acknowledge?: (ok: boolean) => void) => void
  setPhoto?: (photo: string | null) => void
  shared: boolean
  profiles: ElfProfile[]
  game: GameView
  choose: ClientEvents['portrait']
}) {
  const lobby = game.phase === 'lobby'
  const [editing, setEditing] = useState(false)
  const [photoStepDone, setPhotoStepDone] = useState(false)
  const [nameStepDone, setNameStepDone] = useState(false)
  // Sju sekunder var i portalen, i den ordning de kom.
  const [turn, setTurn] = useState(0)
  const count = profiles.length
  const current = turn % Math.max(1, count)
  useEffect(() => {
    if (!shared || !lobby) return
    const timer = window.setInterval(() => setTurn(now => now + 1), 7000)
    return () => window.clearInterval(timer)
  }, [shared, lobby, count])
  if (shared) {
    return (
      <>
      {lobby && <Portal elf={profiles[current]} turn={turn} />}
      <div role="region" aria-label="Spelpanel" className="roster">
        <h2>{lobby ? 'Väntar på spelare' : 'Nisselandet'}</h2>
        <div aria-live="polite">
          {profiles.length === 0 && <p>Samla 2–30 nissar för att börja.</p>}
          <div className={'elves' + (lobby ? ' queue-' + queueSize(count) : '')} style={{ '--name-size': nameSize(profiles) } as React.CSSProperties}>
            {profiles.map((elf, index) => <Profile key={elf.seat} elf={elf} remove={remove} stand={lobby}
              view={!lobby ? 'face' : queueSize(count) === 'crowd' ? 'head' : 'full'}
              queue={lobby ? { position: queuePosition(index, current, count), count, away: count > 1 && index === current } : undefined} />)}
          </div>
        </div>
      </div>
      </>
    )
  }
  const mine = profiles[0]
  if (!mine) return null
  // Efter QR-koden: först fotot, sedan namnet. Båda går att hoppa över.
  const step = !lobby || mine.playerName ? null
    : !mine.photo && !photoStepDone ? 'photo' : !nameStepDone ? 'name' : null
  return (
    <div role="region" aria-label="Din nisse" className="roster own" style={{ '--name-size': nameSize([mine]) } as React.CSSProperties}>
      <Profile elf={mine} view={lobby ? 'full' : 'face'} reroll={lobby ? reroll : undefined}
        rename={lobby ? rename : undefined} introduce={lobby ? introduce : undefined} />
      {step === 'photo' && <PhotoEditor first id={mine.id} face={mine.face} cancel={() => setPhotoStepDone(true)}
        save={value => { setPhoto?.(value); setPhotoStepDone(true) }} />}
      {step === 'name' && <NameStep introduce={introduce} done={() => setNameStepDone(true)} />}
      {lobby && !step && (
        <>
          {!mine.playerName && <button onClick={() => setNameStepDone(false)}>✏️ Skriv ditt namn</button>}
          <PhotoControls id={mine.id} face={mine.face} photo={mine.photo} setPhoto={setPhoto} editing={editing} setEditing={setEditing} />
          {!mine.photo && (
            <button onClick={() => choose(mine.face ? 'standard' : 'smile')}>
              {mine.face ? 'Använd standardprofil' : 'Prova exempelbild'}
            </button>
          )}
        </>
      )}
    </div>
  )
}

function NameStep({ introduce, done }: { introduce?: (playerName: string) => void, done: () => void }) {
  const [text, setText] = useState('')
  return (
    <form className="join-step" role="dialog" aria-label="Ditt namn"
      onSubmit={event => { event.preventDefault(); if (text.trim()) introduce?.(text); done() }}>
      <div className="name-field">
        <input value={text} maxLength={20} placeholder="Ditt namn" aria-label="Ditt namn" autoComplete="given-name" autoFocus
          onChange={event => setText(event.target.value)} />
      </div>
      <button>Klar</button>
      <button type="button" className="skip" aria-label="Hoppa över" title="Hoppa över" onClick={done} />
    </form>
  )
}

function PhotoControls({ id, face, photo, setPhoto, editing, setEditing }: {
  id: string, face?: 'smile', photo?: string, setPhoto?: (photo: string | null) => void,
  editing: boolean, setEditing: (editing: boolean) => void
}) {
  if (editing) return <PhotoEditor id={id} face={face} cancel={() => setEditing(false)} save={value => { setPhoto?.(value); setEditing(false) }} />
  return (
    <div className="photo-controls">
      <button onClick={() => setEditing(true)}>📷 {photo ? 'Byt bild' : 'Egen bild'}</button>
      {photo && <button onClick={() => { if (confirm('Ta bort din bild?')) setPhoto?.(null) }} aria-label="Ta bort egen bild">🗑</button>}
    </div>
  )
}

// Spelarna i TV:ns ram: samma plats genom hela spelet. Symboler före text: prick för anslutning, mynt för tomtepengar.
// `answered` (platser): ✓ klar, ⌛ väntar. Visas när spelet väntar på alla, till exempel i Would you rather. Aldrig vad någon valde.
export function PlayerBar({ profiles, answered, labels = ['Har svarat', 'Väntar på svar'] }: { profiles: ElfProfile[], answered?: number[], labels?: [string, string] }) {
  const bar = useRef<HTMLUListElement>(null)
  // Panelen kan bli flera rader. Innehållet börjar under den (#256).
  useEffect(() => {
    const element = bar.current!
    const root = document.documentElement.style
    const observer = new ResizeObserver(() => root.setProperty('--spelare-botten', `${element.getBoundingClientRect().bottom}px`))
    observer.observe(element)
    return () => { observer.disconnect(); root.removeProperty('--spelare-botten') }
  }, [])
  return (
    <ul ref={bar} className="player-bar" aria-label="Spelare">
      {profiles.map(elf => (
        <li key={elf.seat} className={elf.status === 'left' ? 'gone' : undefined}>
          <span className="mini-portrait" aria-hidden="true"><ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view="head" /></span>
          {answered && elf.status !== 'left' && (
            <span role="img" className="answered" data-done={answered.includes(elf.seat)}
              aria-label={answered.includes(elf.seat) ? labels[0] : labels[1]}>{answered.includes(elf.seat) ? '✓' : '⌛'}</span>
          )}
          <span className="mini-line">
            <span role="img" aria-label={connection[elf.status]} title={connection[elf.status]} className={'dot ' + (elf.status === 'online' ? 'on' : 'off')} />
            {elf.playerName
              ? <span className="mini-name">{elf.playerName}</span>
              : <span className="mini-name nisse-name">{elf.name}</span>}
          </span>
          {elf.playerName && <span className="mini-nisse nisse-name">{elf.name}</span>}
          <Coins amount={elf.coins} />
        </li>
      ))}
    </ul>
  )
}
