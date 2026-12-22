import type { ElfProfile, GameView, ClientEvents } from '@tomteland/shared'
import { useEffect, useState } from 'react'
import { ElfPortrait } from './ElfPortrait'
import type { View } from './elfHole'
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

function Profile({ elf, remove, view, reroll }: { elf: ElfProfile, remove?: (seat: number) => void, view: View, reroll?: () => void }) {
  const name = elf.name
  const portrait = elf.photo ? 'egen bild' : elf.face ? 'exempelbild' : 'standardprofil'
  return (
    <div className="elf">
      <div role="img" aria-label={name + ' med ' + portrait} className={'elf-portrait ' + view}>
        <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view={view} />
      </div>
      {reroll && <button className="reroll" aria-label="Slumpa ny nissefigur" onClick={reroll}>🎲</button>}
      <div className="elf-info">
        <strong>
          <span role="img" aria-label={connection[elf.status]} className={'dot ' + (elf.status === 'online' ? 'on' : 'off')} />
          {name}
        </strong>
        {remove && elf.status !== 'left' && (
          <button className="remove" aria-label={'Ta bort ' + name} onClick={() => remove(elf.seat)}>✕</button>
        )}
        {elf.status !== 'left' && <span className="balance"><Coins amount={elf.coins} /></span>}
      </div>
    </div>
  )
}

// Alla namn får samma storlek: längsta namnet avgör, så att inget kapas och alla följs åt.
function nameSize(profiles: ElfProfile[]) {
  const longest = Math.max(0, ...profiles.map(p => p.name.length))
  return Math.max(1, longest <= 12 ? 1.45 : 1.45 * 12 / longest * 1.25) + 'rem'
}

export function Profiles({ shared, profiles, game, choose, remove, rename, setPhoto, reroll }: {
  reroll?: () => void
  remove?: (seat: number) => void
  rename?: (name: string, acknowledge?: (ok: boolean) => void) => void
  setPhoto?: ClientEvents['photo']
  shared: boolean
  profiles: ElfProfile[]
  game: GameView
  choose: ClientEvents['portrait']
}) {
  const lobby = game.phase === 'lobby'
  if (shared) {
    return (
      <div role="region" aria-label="Spelpanel" className="roster">
        <h2>{lobby ? 'Väntar på spelare' : 'Nisselandet'}</h2>
        <div aria-live="polite">
          {profiles.length === 0 && <p>Samla 2–4 nissar för att börja.</p>}
          <div className="elves" style={{ '--name-size': nameSize(profiles) } as React.CSSProperties}>
            {profiles.map(elf => <Profile key={elf.seat} elf={elf} remove={remove} view={lobby ? 'full' : 'face'} />)}
          </div>
        </div>
      </div>
    )
  }
  const mine = profiles[0]
  if (!mine) return null
  return (
    <div role="region" aria-label="Din nisse" className="roster own" style={{ '--name-size': nameSize([mine]) } as React.CSSProperties}>
      <Profile elf={mine} view={lobby ? 'full' : 'face'} reroll={lobby ? reroll : undefined} />
      {lobby && (
        <>
          <NameField name={mine.name} rename={rename} />
          <PhotoControls id={mine.id} face={mine.face} photo={mine.photo} setPhoto={setPhoto} />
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

function NameField({ name, rename }: { name: string, rename?: (name: string, acknowledge?: (ok: boolean) => void) => void }) {
  const [text, setText] = useState(name)
  const [taken, setTaken] = useState(false)
  useEffect(() => { setText(name); setTaken(false) }, [name])
  const commit = () => {
    if (text.trim() && text !== name) rename?.(text, ok => { setTaken(!ok); if (!ok) setText(name) })
  }
  return (
    <div className="name-field">
      <input value={text} maxLength={20} aria-label="Ditt nissenamn" onChange={event => setText(event.target.value)}
        onBlur={commit} onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }} />
      <button aria-label="Slumpa nytt nissenamn" onClick={() => rename?.('')}>🎲</button>
      {taken && <span role="alert">⛔ Namnet är upptaget</span>}
    </div>
  )
}

function PhotoControls({ id, face, photo, setPhoto }: { id: string, face?: 'smile', photo?: string, setPhoto?: (photo: string | null) => void }) {
  const [editing, setEditing] = useState(false)
  if (editing) return <PhotoEditor id={id} face={face} cancel={() => setEditing(false)} save={value => { setPhoto?.(value); setEditing(false) }} />
  return (
    <div className="photo-controls">
      <button onClick={() => setEditing(true)}>📷 {photo ? 'Byt bild' : 'Egen bild'}</button>
      {photo && <button onClick={() => setPhoto?.(null)} aria-label="Ta bort egen bild">🗑</button>}
    </div>
  )
}

// Spelarna i TV:ns ram: samma plats genom hela spelet. Symboler före text: prick för anslutning, mynt för tomtepengar.
// `answered` (platser): ✓ klar, ⌛ väntar. Visas när spelet väntar på alla, till exempel i Would you rather. Aldrig vad någon valde.
export function PlayerBar({ profiles, answered, labels = ['Har svarat', 'Väntar på svar'] }: { profiles: ElfProfile[], answered?: number[], labels?: [string, string] }) {
  return (
    <ul className="player-bar" aria-label="Spelare">
      {profiles.map(elf => (
        <li key={elf.seat} className={elf.status === 'left' ? 'gone' : undefined}>
          <span className="mini-portrait" aria-hidden="true"><ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} /></span>
          <span className="mini-name">{elf.name}</span>
          {answered && elf.status !== 'left' && (
            <span role="img" className="answered" data-done={answered.includes(elf.seat)}
              aria-label={answered.includes(elf.seat) ? labels[0] : labels[1]}>{answered.includes(elf.seat) ? '✓' : '⌛'}</span>
          )}
          <span role="img" aria-label={connection[elf.status]} title={connection[elf.status]} className={'dot ' + (elf.status === 'online' ? 'on' : 'off')} />
          <Coins amount={elf.coins} />
        </li>
      ))}
    </ul>
  )
}
