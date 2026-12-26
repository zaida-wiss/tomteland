import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import type { GameView } from '@tomteland/shared'
import { Icon, SymbolButton } from './Icon'
import './bokstavsgroten.css'
import { Vantevy } from './Vantevy'

type Letters = NonNullable<GameView['letters']>

// Servern äger tiden. Här räknas bara visningen ned.
function Clock({ remaining }: { remaining: number }) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000))
  useEffect(() => {
    const end = Date.now() + remaining
    const update = () => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
    update()
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [remaining])
  return <span role="timer" className="bokstav-klocka" aria-label="Tid kvar">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
}

// TV:n: vad man ska göra, klockan och hur många ord var och en har löst. Aldrig vilka ord.
export function BokstavsgrotenTv({ letters, names }: { letters: Letters, names?: string[] }) {
  return (
    <div className="bokstavsgroten">
      <h2>Bokstavsgröten</h2>
      {letters.finished ? <p className="bokstav-text">Klart!</p> : (
        <>
          <p className="bokstav-text">Flytta på bokstäverna tills det blir ett ord.</p>
          <Clock remaining={letters.remaining} />
        </>
      )}
      <ul className={letters.scores.length > 8 ? 'bokstav-lista tät' : 'bokstav-lista'} aria-label={letters.finished ? 'Resultat' : 'Lösta ord'}>
        {letters.scores.map(({ seat, solved, place, amount }) => (
          <li key={seat}>
            {place !== undefined && <strong>{place}. </strong>}
            <span>{names?.[seat - 1] ?? 'Nisse ' + seat}</span> <span>{solved} ord</span>
            {!!amount && <> <span>+{amount} 🪙</span></>}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Visar det senast lösta ordet en liten stund. */
function useJustSolved(solved: string[]) {
  // Efter omladdning syns det senaste ordet en stund även första gången.
  const [shown, setShown] = useState(solved.at(-1))
  const count = useRef(0)
  useEffect(() => {
    const grew = solved.length > count.current
    count.current = solved.length
    if (!grew) return
    setShown(solved.at(-1))
    const timer = window.setTimeout(() => setShown(undefined), 2500)
    return () => window.clearTimeout(timer)
  }, [solved.length])
  return shown
}

// Bokstäverna flyttas genom att dra, eller genom att trycka på en bokstav och sedan på platsen.
// `groups` är antal bokstäver i varje ord. Orden står för sig, så att de inte bryts mitt i.
function Tiles({ tiles, groups, move }: { tiles: string[], groups: number[], move: (from: number, to: number) => void }) {
  const [picked, setPicked] = useState<number>()
  const drag = useRef<{ from: number, x: number, y: number } | undefined>(undefined)
  const dragged = useRef(false)
  const word = tiles.join('')
  // Nytt ord eller flyttad bokstav: inget är längre valt.
  useEffect(() => setPicked(undefined), [word])

  function place(from: number, to: number) {
    setPicked(undefined)
    if (from !== to) move(from, to)
  }
  function up(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary) return
    const start = drag.current
    drag.current = undefined
    event.currentTarget.style.transform = ''
    if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) return
    dragged.current = true
    const under = document.elementsFromPoint(event.clientX, event.clientY)
      .map(element => element.closest<HTMLElement>('[data-tile]'))
      .find(element => element && element !== event.currentTarget)
    if (under) place(start.from, Number(under.dataset.tile))
  }

  let offset = 0
  const rows = groups.map(length => {
    const start = offset
    offset += length
    return tiles.slice(start, offset).map((letter, i) => ({ letter, index: start + i }))
  })
  return (
    <div className="bokstav-rad" role="group" aria-label="Bokstäver">
      {rows.map((row, w) => (
        <div className="bokstav-ord" key={w} style={{ '--n': row.length } as CSSProperties}>
          {row.map(({ letter, index }) => (
          <span key={index} className="bokstav-plats">
          <button type="button" className="bokstav" data-tile={index} aria-pressed={picked === index}
            onPointerDown={event => {
              // Bara det första fingret drar. Ett andra som vilar på skärmen får inte ta över.
              if (!event.isPrimary) return
              dragged.current = false
              drag.current = { from: index, x: event.clientX, y: event.clientY }
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={event => {
              if (!event.isPrimary) return
              const start = drag.current
              if (start) event.currentTarget.style.transform = `translate(${event.clientX - start.x}px, ${event.clientY - start.y}px)`
            }}
            onPointerUp={up}
            onPointerCancel={event => { if (!event.isPrimary) return; drag.current = undefined; event.currentTarget.style.transform = '' }}
            onClick={() => {
              // Ett drag ger också ett klick. Det räknas inte en gång till.
              if (dragged.current) { dragged.current = false; return }
              if (picked === undefined) setPicked(index)
              else place(picked, index)
            }}>{letter}</button>
          </span>
          ))}
        </div>
      ))}
    </div>
  )
}

function listen() {
  const sound = new Audio('/audio/bokstavsgroten-hjalp.mp3')
  sound.volume = 0.4
  void sound.play().catch(() => {})
}

// Mobilen: bara bokstäverna, och två diskreta symboler. Ingen instruktion i text.
export function BokstavsgrotenMobil({ letters, move, skip }: { letters: Letters, move: (from: number, to: number) => void, skip: () => void }) {
  const solved = letters.me?.solved ?? []
  const fresh = useJustSolved(solved)
  if (!letters.me) return <div className="bokstavsgroten"><p role="status">Titta på TV:n.</p></div>
  const { tiles, groups } = letters.me
  if (!letters.finished && !tiles.length) return <div className="bokstavsgroten"><Vantevy skickat={`Du har löst ${solved.length} ord`} /></div>
  if (letters.finished) {
    return <div className="bokstavsgroten"><p role="status"><span aria-hidden="true">✓</span> {solved.length} ord. Titta på TV:n.</p></div>
  }
  return (
    <div className="bokstavsgroten">
      <p role="status" className="bokstav-ratt">{fresh && <><span aria-hidden="true">✓</span> {fresh}</>}</p>
      <Tiles tiles={tiles} groups={groups} move={move} />
      <div className="bokstav-val">
        <button type="button" className="symbol-button" aria-label="Lyssna" title="Lyssna" onClick={listen}><Icon name="sound" /></button>
        <SymbolButton name="skip" label="Hoppa över ordet" onClick={skip} />
      </div>
    </div>
  )
}
