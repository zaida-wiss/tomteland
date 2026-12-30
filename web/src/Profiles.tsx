import type { ElfProfile, GameView, Level } from '@tomteland/shared'
import { useEffect, useRef, useState } from 'react'
import { ElfPortrait } from './ElfPortrait'
import type { View } from './elfHole'
import { frontScale, isMany, queuePosition, queueSize } from './lobbyQueue'
import { LevelChoice } from './LevelChoice'
import { NameStep } from './NameStep'
import { joinStep, type JoinProgress } from './joinSteps'
import { keepJoin, savedJoin } from './session'
import { PhotoEditor } from './PhotoEditor'
import { useSwipe } from './useSwipe'
import { MyntBild } from './Symboler'
import './profiles.css'

const connection = { online: 'Ansluten', offline: 'Frånkopplad', left: 'Har lämnat' }
// Skärmläsaren säger när nissen är ett barn (#590).
const childLabel = (elf: ElfProfile) => elf.level === 'child' ? ', barn' : ''

function Coins({ amount }: { amount: number }) {
  return (
    <span className="coins">
      <svg role="img" aria-label={amount + ' tomtepengar'} viewBox="0 0 24 24" width="22" height="22">
        <MyntBild />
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

type Browse = (what: 'figure' | 'name', step: 1 | -1) => void

function Arrows({ what, browse }: { what: string, browse: (step: 1 | -1) => void }) {
  return (
    <>
      <button className="step prev" aria-label={'Föregående ' + what} onClick={() => browse(-1)}>‹</button>
      <button className="step next" aria-label={'Nästa ' + what} onClick={() => browse(1)}>›</button>
    </>
  )
}

function Profile({ near, elf, remove, view, reroll, stand, queue, rename, introduce, browse, changeFigure }: { near?: [string, string], browse?: Browse, changeFigure?: boolean, rename?: (name: string, acknowledge?: (ok: boolean) => void) => void, introduce?: (playerName: string) => void, queue?: { position: number, count: number, away: boolean }, elf: ElfProfile, remove?: (seat: number) => void, view: View, reroll?: () => void, stand?: boolean }) {
  const name = elf.name
  const portrait = elf.photo ? 'egen bild' : elf.face ? 'exempelbild' : 'standardprofil'
  // Figur och namn sveps var för sig (beslut 2026-12-23, #246).
  const swipeFigure = useSwipe(browse && changeFigure ? step => browse('figure', step) : undefined)
  const swipeName = useSwipe(browse && (step => browse('name', step)))
  const figure = (
    <div role="img" aria-label={name + ' med ' + portrait + childLabel(elf)} className={'elf-portrait ' + view}>
      <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view={stand ? 'stand' : view} child={elf.level === 'child'} />
    </div>
  )
  const nisse = rename && (
    <span className="name-field" {...swipeName}>
      {browse && <Arrows what="nissenamn" browse={step => browse('name', step)} />}
      <button className="dice" aria-label="Slumpa nytt nissenamn" onClick={() => rename('')} />
      <Editable nisse label="Ditt nissenamn" value={name} commit={rename} />
    </span>
  )
  return (
    <div className={'elf' + (queue?.away ? ' in-portal' : '')} style={queue && { order: queue.position, '--front': frontScale(queue.position, queue.count) } as React.CSSProperties}>
      {browse && changeFigure ? (
        <div className="figure-swipe" {...swipeFigure}>
          {near?.map((id, index) => (
            <span key={index} className={'peek ' + (index ? 'next' : 'prev')} aria-hidden="true"><ElfPortrait id={id} view="full" crop={index ? 'left' : 'right'} /></span>
          ))}
          {figure}
          <Arrows what="nissefigur" browse={step => browse('figure', step)} />
        </div>
      ) : figure}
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
      <h3>Välkommen till <br />Tomteland</h3>
      {elf && (
        <>
          <div className="portal-nisse" key={turn} {...childLabel(elf) && { role: 'img', 'aria-label': elf.name + childLabel(elf) }}>
            <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view="stand" child={elf.level === 'child'} />
          </div>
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

export function Profiles({ room, shared, profiles, game, remove, rename, setPhoto, reroll, introduce, choose, browse, near }: {
  room?: string
  near?: [string, string]
  browse?: Browse
  choose?: (level: Level) => void
  introduce?: (playerName: string) => void
  reroll?: () => void
  remove?: (seat: number) => void
  rename?: (name: string, acknowledge?: (ok: boolean) => void) => void
  setPhoto?: (photo: string | null) => void
  shared: boolean
  profiles: ElfProfile[]
  game: GameView
}) {
  const lobby = game.phase === 'lobby'
  // Namnet följer kroppen. Eget nissenamn går bara i Bara minispel: i lobbyn och vid menyn (beslut 2026-12-28).
  const nameable = game.mode === 'mini' && (lobby || !!game.menu)
  const [editing, setEditing] = useState(false)
  const [progress, setProgress] = useState<JoinProgress>(() => room ? savedJoin(room) : {})
  const forward = (done: JoinProgress) => setProgress(now => {
    const next = { ...now, ...done }
    if (room) keepJoin(room, next)
    return next
  })
  // Inne i lobbyn behövs stegen inte längre.
  const joined = !shared && !!profiles[0]?.level
  useEffect(() => { if (joined && room) keepJoin(room, null) }, [joined, room])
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
            {!(lobby && isMany(count)) && profiles.map((elf, index) => <Profile key={elf.seat} elf={elf} remove={remove} stand={lobby}
              view={lobby ? 'full' : 'face'}
              queue={lobby ? { position: queuePosition(index, current, count), count, away: count > 1 && index === current } : undefined} />)}
          </div>
        </div>
      </div>
      </>
    )
  }
  const mine = profiles[0]
  if (!mine) return null
  // Anslutningen (#899): foto (går att hoppa över), namn och Vuxen eller Barn, nisse, ansiktet, nissenamnet och lobbyn.
  // Valet Vuxen eller Barn skickas sist: först då räknas man som spelare och syns i portalen (#544).
  // Den som kommer mitt i spelet går igenom samma steg (#1317).
  if ((lobby || game.joining) && !mine.level) {
    const step = joinStep(progress)
    return (
      <div role="region" aria-label="Din nisse" className="roster own">
        {step === 'photo' && <PhotoEditor first capture id={mine.id} face={mine.face} cancel={() => forward({ photoDone: true })}
          save={raw => forward({ photoDone: true, raw })} />}
        {step === 'name' && <NameStep name={mine.playerName} done={(name, level) => forward({ name: name.trim(), level })} />}
        {step === 'nisse' && <NisseStep elf={mine} near={near} browse={browse} reroll={reroll} done={() => forward({ picked: true })} />}
        {step === 'face' && <PhotoEditor first raw={progress.raw} id={mine.id} face={mine.face} cancel={() => forward({ raw: undefined })}
          save={value => { setPhoto?.(value); forward({ raw: undefined }) }} />}
        {step === 'arrive' && <ArriveStep elf={mine} done={() => { introduce?.(progress.name!); choose?.(progress.level!) }} />}
      </div>
    )
  }
  if (game.joining) {
    return (
      <div role="region" aria-label="Din nisse" className="roster own own-stor" style={{ '--name-size': nameSize([mine]) } as React.CSSProperties}>
        <Profile elf={mine} view="full" />
        <p role="status">Du är med från nästa steg. Titta på TV:n så länge.</p>
      </div>
    )
  }
  // Under introduktionen visas nissen stor, i hel figur (#379). Inte när det finns något att bjuda på eller välja (#884).
  const stor = game.phase === 'intro' && !game.wyr && !game.auction && !game.pointing && !game.preparation
  return (
    <div role="region" aria-label="Din nisse" className={'roster own' + (stor ? ' own-stor' : '')} style={{ '--name-size': nameSize([mine]) } as React.CSSProperties}>
      <Profile elf={mine} view={lobby || stor ? 'full' : 'face'} reroll={lobby ? reroll : undefined} browse={lobby || nameable ? browse : undefined} near={near}
        changeFigure={lobby} rename={nameable ? rename : undefined} introduce={lobby ? introduce : undefined} />
      {lobby && (
        <>
          <LevelChoice level={mine.level} choose={level => choose?.(level)} />
          <PhotoControls id={mine.id} face={mine.face} photo={mine.photo} setPhoto={setPhoto} editing={editing} setEditing={setEditing} />
        </>
      )}
    </div>
  )
}

// Bara lediga nissar går att bläddra till, och servern ger aldrig två samma (#246, #899).
function NisseStep({ elf, near, browse, reroll, done }: { elf: ElfProfile, near?: [string, string], browse?: Browse, reroll?: () => void, done: () => void }) {
  const swipe = useSwipe(browse && (step => browse('figure', step)))
  return (
    <div className="join-step nisse-step" role="dialog" aria-label="Välj din nisse">
      <div className="figure-swipe" {...swipe}>
        {near?.map((id, index) => (
          <span key={index} className={'peek ' + (index ? 'next' : 'prev')} aria-hidden="true"><ElfPortrait id={id} view="full" crop={index ? 'left' : 'right'} /></span>
        ))}
        <div role="img" aria-label="Din nisse" className="elf-portrait full"><ElfPortrait id={elf.id} face={elf.face} view="full" /></div>
        {browse && <Arrows what="nissefigur" browse={step => browse('figure', step)} />}
      </div>
      {reroll && <button className="reroll" aria-label="Slumpa ny nissefigur" onClick={reroll}>🎲</button>}
      <button className="nasta" onClick={done}>Välj</button>
    </div>
  )
}

function ArriveStep({ elf, done }: { elf: ElfProfile, done: () => void }) {
  return (
    <div className="join-step nisse-step" role="dialog" aria-label="Ditt nissenamn">
      <div role="img" aria-label="Din nisse" className="elf-portrait full"><ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view="full" /></div>
      <p>Du heter <strong className="nisse-name">{elf.name}</strong></p>
      <button className="nasta" onClick={done}>Gå in</button>
    </div>
  )
}

function PhotoControls({ id, face, photo, setPhoto, editing, setEditing }: {
  id: string, face?: 'smile', photo?: string, setPhoto?: (photo: string | null) => void,
  editing: boolean, setEditing: (editing: boolean) => void
}) {
  if (editing) return <PhotoEditor id={id} face={face} photo={photo} cancel={() => setEditing(false)} save={value => { setPhoto?.(value); setEditing(false) }} />
  return (
    <div className="photo-controls">
      <button onClick={() => setEditing(true)}>📷 Ta foto</button>
      {photo && <button onClick={() => { if (confirm('Ta bort din bild?')) setPhoto?.(null) }} aria-label="Ta bort egen bild">🗑</button>}
    </div>
  )
}

// Spelarna i TV:ns ram: samma plats genom hela spelet. Symboler före text: prick för anslutning, mynt för tomtepengar.
// `answered` (platser): ✓ klar, ⌛ väntar. Visas när spelet väntar på alla, till exempel i Would you rather. Aldrig vad någon valde.
export function PlayerBar({ profiles, answered, labels = ['Har svarat', 'Väntar på svar'], hideCoins }: { profiles: ElfProfile[], answered?: number[], labels?: [string, string], hideCoins?: boolean }) {
  const bar = useRef<HTMLUListElement>(null)
  // Fler än åtta: högst tio per rad och bara namnet under bilden, så att 30 ryms (#591).
  const many = isMany(profiles.length)
  // Panelen kan bli flera rader. Innehållet börjar under den (#256).
  useEffect(() => {
    const element = bar.current!
    const root = document.documentElement.style
    const observer = new ResizeObserver(() => {
      const botten = element.getBoundingClientRect().bottom
      root.setProperty('--spelare-botten', `${botten}px`)
      // Under 180 px ryms inte anslutningsskyltens text under QR-koden (#441).
      document.documentElement.dataset.brada = botten < 180 ? 'lag' : 'hog'
    })
    observer.observe(element)
    return () => { observer.disconnect(); root.removeProperty('--spelare-botten'); delete document.documentElement.dataset.brada }
  }, [])
  return (
    <ul ref={bar} className={'player-bar' + (many ? ' many' : '')} aria-label="Spelare"
      style={many ? { '--per-rad': Math.min(10, Math.ceil(profiles.length / 2)) } as React.CSSProperties : undefined}>
      {profiles.map(elf => (
        <li key={elf.seat} className={elf.status === 'left' ? 'gone' : undefined}>
          {/* Ramen visar anslutningen: grön, eller röd med ett kryss och grå bild (#591). */}
          <span className="mini-frame">
            <span className="mini-portrait" aria-hidden="true"><ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view="head" /></span>
            <span role="img" aria-label={connection[elf.status]} title={connection[elf.status]} className={'ring ' + (elf.status === 'online' ? 'on' : 'off')} />
          </span>
          {answered && elf.status !== 'left' && (
            <span role="img" className="answered" data-done={answered.includes(elf.seat)}
              aria-label={answered.includes(elf.seat) ? labels[0] : labels[1]}>{answered.includes(elf.seat) ? '✓' : '⌛'}</span>
          )}
          <span className="mini-line">
            {elf.playerName
              ? <span className={'mini-name' + (elf.playerName.length > 9 ? ' lang' : '')}>{elf.playerName}</span>
              : <span className={'mini-name nisse-name lang'}>{elf.name}</span>}
          </span>
          {elf.playerName && !many && <span className="mini-nisse nisse-name">{elf.name}</span>}
          {!many && !hideCoins && <Coins amount={elf.coins} />}
        </li>
      ))}
    </ul>
  )
}
