import type { ElfProfile, GameView, ClientEvents } from '@tomteland/shared'
import { useEffect, useState } from 'react'
import { ElfPortrait } from './ElfPortrait'
import { PhotoEditor } from './PhotoEditor'
import './profiles.css'

const connection = { online: 'Ansluten', offline: 'Frånkopplad', left: 'Har lämnat' }

function Profile({ elf, remove }: { elf: ElfProfile, remove?: (seat: number) => void }) {
  const name = elf.name
  const portrait = elf.photo ? 'egen bild' : elf.face ? 'exempelbild' : 'standardprofil'
  return (
    <div className="elf">
      <div role="img" aria-label={name + ' med ' + portrait} className="elf-portrait">
        <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} />
      </div>
      <div className="elf-info">
        <strong>
          <span role="img" aria-label={connection[elf.status]} className={'dot ' + (elf.status === 'online' ? 'on' : 'off')} />
          {name}
        </strong>
        {remove && elf.status !== 'left' && (
          <button className="remove" aria-label={'Ta bort ' + name} onClick={() => remove(elf.seat)}>✕</button>
        )}
        {elf.status !== 'left' && <span className="balance">{elf.coins} {elf.coins === 1 ? 'tomtepeng' : 'tomtepengar'}</span>}
      </div>
    </div>
  )
}

export function Profiles({ shared, profiles, game, choose, remove, rename, setPhoto }: {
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
          <div className="elves">
            {profiles.map(elf => <Profile key={elf.seat} elf={elf} remove={remove} />)}
          </div>
        </div>
      </div>
    )
  }
  const mine = profiles[0]
  if (!mine) return null
  return (
    <div role="region" aria-label="Din nisse" className="roster own">
      <Profile elf={mine} />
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
