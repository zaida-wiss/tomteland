import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type RefObject } from 'react'
import type { GameView } from '@tomteland/shared'
import { Icon, SymbolButton } from './Icon'
import './bokstavsgroten.css'
import { Vantevy } from './Vantevy'
import { Resultattabell, type Resultatprofiler } from './Resultattabell'
import { duckWhile } from './julmusik'
import { ORDBILDER, munbild, spelaLjud } from './bokstavsstod'

type Letters = NonNullable<GameView['letters']>
type Move = (from: number, to: number | null) => void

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
export function BokstavsgrotenTv({ letters, names, profiles }: { letters: Letters, names?: string[], profiles?: Resultatprofiler }) {
  return (
    <div className="bokstavsgroten">
      <h2>Bokstavsgröten</h2>
      {letters.finished ? <p className="bokstav-text">Klart!</p> : (
        <>
          <p className="bokstav-text">Flytta på bokstäverna tills det blir ett ord.</p>
          <Clock remaining={letters.remaining} />
        </>
      )}
      {letters.finished
        ? <Resultattabell names={names} profiles={profiles} rows={letters.scores.map(({ seat, solved, place, amount }) => ({ seat, place, points: amount ?? 0, detail: `${solved} ord` }))} />
        : (
          <ul className={letters.scores.length > 8 ? 'bokstav-lista tät' : 'bokstav-lista'} aria-label="Lösta ord">
            {letters.scores.map(({ seat, solved }) => <li key={seat}><span>{names?.[seat - 1] ?? 'Nisse ' + seat}</span> <span>{solved} ord</span></li>)}
          </ul>
        )}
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

// Bokstäverna ligger i raden överst och placeras i rutorna, genom att dra, eller genom att trycka på en bokstav och sedan
// på rutan. En bokstav som får lämna sin ruta glider tillbaka till sin plats i raden (#794). `groups` är antal bokstäver i
// varje ord. Orden står för sig, så att de inte bryts mitt i.
function Tiles({ tiles, groups, placed, hint, locked = [], move, listenTo }: { listenTo: (letter: string) => void, tiles: string[], groups: number[], placed: (number | null)[], hint?: number, locked?: number[], move: Move }) {
  const [picked, setPicked] = useState<number>()
  const drag = useRef<{ from: number, x: number, y: number } | undefined>(undefined)
  const dragged = useRef(false)
  const area = useRef<HTMLDivElement>(null)
  const board = tiles.join('') + placed.join(',')
  // Nytt ord eller flyttad bokstav: inget är längre valt.
  useEffect(() => setPicked(undefined), [board])
  useGlide(area, tiles.join(''), board)

  function place(from: number, to: number | null) {
    setPicked(undefined)
    if (placed.indexOf(from) !== (to ?? -1)) move(from, to)
  }
  function up(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary) return
    const start = drag.current
    drag.current = undefined
    event.currentTarget.style.transform = ''
    if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) return
    dragged.current = true
    // Rutornas och radens egna mått, inte elementet överst: en bokstav som glider förbi får inte styra var man släpper.
    const hit = (element: Element) => {
      const box = element.getBoundingClientRect()
      return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom
    }
    const under = Array.from(area.current?.querySelectorAll<HTMLElement>('[data-slot], [aria-label="Bokstäver"]') ?? []).find(hit)
    // Släppt i en ruta, eller tillbaka i raden överst.
    if (under) place(start.from, under.dataset.slot === undefined ? null : Number(under.dataset.slot))
  }

  const tile = (index: number, slot?: number) => slot !== undefined && locked.includes(slot) ? (
    // Hjälpen har lagt den (#550): den går inte att flytta, och låset under visar det utan färg.
    <button type="button" className="bokstav bokstav-fast" data-tile={index} aria-disabled="true"
      onClick={() => listenTo(tiles[index])}>{tiles[index]}</button>
  ) : (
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
        if (picked !== undefined && picked !== index && slot !== undefined) return place(picked, slot)
        // #1222: samma tryck väljer bokstaven och låter barnet höra den. Ingenting flyttas förrän man trycker på en ruta.
        setPicked(picked === index ? undefined : index)
        listenTo(tiles[index])
      }}>{tiles[index]}</button>
  )

  let offset = 0
  const words = groups.map(length => {
    const start = offset
    offset += length
    return Array.from({ length }, (_, i) => start + i)
  })
  const row = (content: (index: number) => ReactNode) => words.map((word, w) => (
    <div className="bokstav-ord" key={w} style={{ '--n': word.length } as CSSProperties}>{word.map(content)}</div>
  ))
  return (
    <div className="bokstav-bord" ref={area}>
      <div className="bokstav-rad" role="group" aria-label="Bokstäver">
        {row(index => (
          <span key={index} className="bokstav-plats" data-home={index}>
            {placed.includes(index)
              // Den tomma platsen: ett tryck hämtar hem bokstaven.
              ? <button type="button" className="bokstav-tom" aria-label="Tom plats i raden" onClick={() => place(picked ?? index, null)} />
              : tile(index)}
          </span>
        ))}
      </div>
      <div className="bokstav-rad bokstav-rutor" role="group" aria-label="Rutor">
        {row(slot => {
          const index = placed[slot]
          return (
            <span key={slot} className={slot === hint ? 'bokstav-ruta bokstav-gul' : 'bokstav-ruta'} data-slot={slot}>
              {index == null
                ? <button type="button" className="bokstav-tom" aria-label={`Ruta ${slot + 1}, tom`} onClick={() => { if (picked !== undefined) place(picked, slot) }} />
                : tile(index, slot)}
              {slot === hint && <span className="bokstav-bock" role="img" aria-label="Rätt plats">✓</span>}
              {locked.includes(slot) && <span className="bokstav-bock" role="img" aria-label="Sitter fast">🔒</span>}
            </span>
          )
        })}
      </div>
    </div>
  )
}

// Visar vart en bokstav tar vägen: den glider från sin gamla plats till den nya. Inte vid nytt ord eller minskad rörelse.
function useGlide(area: RefObject<HTMLDivElement | null>, word: string, board: string) {
  const last = useRef<{ word: string, at: Map<string, DOMRect> }>({ word: '', at: new Map() })
  useLayoutEffect(() => {
    const at = new Map<string, DOMRect>()
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    area.current?.querySelectorAll<HTMLElement>('[data-tile]').forEach(element => {
      const key = element.dataset.tile!
      const to = element.getBoundingClientRect()
      at.set(key, to)
      const from = last.current.word === word ? last.current.at.get(key) : undefined
      if (!still && from && (from.x !== to.x || from.y !== to.y)) {
        element.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` }, { transform: 'none' }], { duration: 300, easing: 'ease-out' })
      }
    })
    last.current = { word, at }
  }, [board])
}

function listen() {
  const sound = new Audio('/audio/bokstavsgroten-hjalp.mp3')
  sound.volume = 0.4
  duckWhile(sound)
  void sound.play().catch(() => {})
}

// Mobilen: bara bokstäverna och rutorna, och två diskreta symboler. Ingen instruktion i text.
export function BokstavsgrotenMobil({ letters, move, skip, child }: { letters: Letters, move: Move, skip: () => void, child?: boolean }) {
  const solved = letters.me?.solved ?? []
  const fresh = useJustSolved(solved)
  // Munbilden hör till ordet den trycktes i. Vid nytt ord försvinner den av sig själv.
  const [mouth, setMouth] = useState<{ letter: string, word: string }>()
  if (!letters.me) return <div className="bokstavsgroten"><p role="status">Titta på TV:n.</p></div>
  const { tiles, groups, placed, hint, locked } = letters.me
  // Skärmläsare får veta vilken bokstav hjälpen flyttade sist.
  const moved = locked?.at(-1)
  if (!letters.finished && !tiles.length) return <div className="bokstavsgroten"><Vantevy detalj={`Du har löst ${solved.length} ord`} /></div>
  if (letters.finished) {
    return <div className="bokstavsgroten"><p role="status"><span aria-hidden="true">✓</span> {solved.length} ord. Titta på TV:n.</p></div>
  }
  const shape = mouth && mouth.word === tiles.join('') ? mouth.letter : undefined
  // Bara barnet hör läsljudet (#1222) och ser munnen (#1246).
  const listenTo = (letter: string) => {
    if (!child) return
    spelaLjud(letter)
    setMouth({ letter, word: tiles.join('') })
  }
  const word = (
    <p role="status" className={child ? 'bokstav-ratt med-bild' : 'bokstav-ratt'}>{fresh && !shape && <>
      <span aria-hidden="true">✓</span> {fresh}
      {/* #1225: barnet ser vad ordet var. Ordet står intill, så bilden behöver ingen egen text. */}
      {child && ORDBILDER[fresh] && <img key={fresh} src={`/rita/${ORDBILDER[fresh]}.webp`} alt="" />}
    </>}</p>
  )
  return (
    <div className="bokstavsgroten">
      {/* Barnets yta har fast höjd, så att bokstäverna inte flyttar sig när munnen visas. */}
      {child ? <div className="bokstav-visa">
        {word}
        {shape && <img className="bokstav-mun" src={munbild(shape)} alt={`Så formas munnen för ${shape.toUpperCase()}`} />}
      </div> : word}
      <p role="status" className="bokstav-sagt">{moved !== undefined && `Bokstaven ${tiles[placed[moved]!]?.toUpperCase()} hoppade till ruta ${moved + 1}.`}</p>
      <Tiles tiles={tiles} groups={groups} placed={placed} hint={hint} locked={locked} move={move} listenTo={listenTo} />
      <div className="bokstav-val">
        <button type="button" className="symbol-button" aria-label="Lyssna" title="Lyssna" onClick={listen}><Icon name="sound" /></button>
        <SymbolButton name="skip" label="Hoppa över ordet" onClick={skip} />
      </div>
    </div>
  )
}
