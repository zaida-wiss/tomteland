import type { ElfProfile, GameView, ClientEvents } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import './profiles.css'

const connection = { online: 'Ansluten', offline: 'Frånkopplad', left: 'Har lämnat' }

function Profile({ elf, remove }: { elf: ElfProfile, remove?: (seat: number) => void }) {
  const name = elf.name
  const portrait = elf.face ? 'exempelbild' : 'standardprofil'
  return (
    <div className="elf">
      <div role="img" aria-label={name + ' med ' + portrait} className="elf-portrait">
        <ElfPortrait id={elf.id} face={elf.face} />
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

export function Profiles({ shared, profiles, game, choose, remove }: {
  remove?: (seat: number) => void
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
          <p>Din nisse syns på TV:n. Exempelbilden är fiktiv.</p>
          <button onClick={() => choose(mine.face ? 'standard' : 'smile')}>
            {mine.face ? 'Använd standardprofil' : 'Prova exempelbild'}
          </button>
        </>
      )}
    </div>
  )
}
