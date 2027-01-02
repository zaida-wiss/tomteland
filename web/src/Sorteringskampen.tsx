import { KlockKnapp } from './KlockKnapp'
import { useEffect, useState, type PointerEvent } from 'react'
import type { GameView } from '@tomteland/shared'
import { Countdown } from './GissaTiden'
import { BallongInstruktioner } from './Ballongtavling'
import { SymbolButton } from './Icon'
import { ReadAloud } from './ReadAloud'
import './gissatiden.css'
import { Resultattabell, type Resultatprofiler } from './Resultattabell'
import { SortingRules, SortingGoal } from './SortingRules'
import { Vantevy } from './Vantevy'

type Sorting = NonNullable<GameView['sorting']>

// Servern äger tiderna. Här räknas bara visningen fram medan klockan går.
export const clockText = (ms: number) => {
  const tenths = Math.floor(Math.max(0, ms) / 100)
  const seconds = Math.floor(tenths / 10)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')},${tenths % 10}`
}

function useClock(base: number, live: boolean) {
  const [ms, setMs] = useState(base)
  useEffect(() => {
    setMs(base)
    if (!live) return
    const began = Date.now()
    const timer = window.setInterval(() => setMs(base + Date.now() - began), 100)
    return () => window.clearInterval(timer)
  }, [base, live])
  return ms
}

// TV:n: instruktionerna och nedräkningen, sedan klockan och vem som har stoppat, med tid.
// TV:n före start: gruppstorlek och startordningen. Den som väntar kan flyttas med knapparna.
export type Arrange = { size: (count: number) => void, move: (seat: number, to: number) => void }

// Dra ett namn till en annan plats i startordningen (#521). Knapparna finns kvar för den som inte kan dra.
function drop(event: PointerEvent, seat: number, move: Arrange['move']) {
  const row = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-plats]')
  if (row) move(seat, Number(row.dataset.plats))
}

// Omstarten (#522) kräver ett val till, så att ingen ogiltigförklarar en omgång av misstag.
function Redo({ name, queue, confirm, cancel }: { name: string, queue: number, confirm: (to: number) => void, cancel: () => void }) {
  const [to, setTo] = useState(0)
  return (
    <span className="sorteringskampen-omstart" role="group" aria-label={'Börja om: ' + name}>
      {queue > 0 && (
        <label>Plats i startkön{' '}
          <select value={to} onChange={event => setTo(Number(event.target.value))}>
            {Array.from({ length: queue + 1 }, (_, index) => <option key={index} value={index}>{index + 1}</option>)}
          </select>
        </label>
      )}
      <button type="button" onClick={() => confirm(Math.min(to, queue))}>Ja, börja om</button>
      <button type="button" onClick={cancel}>Avbryt</button>
    </span>
  )
}

export function SorteringskampenTv({ sorting, names, profiles, stop, arrange, redo }: { sorting: Sorting, names?: string[], profiles?: Resultatprofiler, stop?: (seat: number) => void, arrange?: Arrange, redo?: (seat: number, to: number) => void }) {
  const [asked, setAsked] = useState<number>()
  const nameOf = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  const clock = useClock(sorting.clock ?? 0, sorting.stage === 'running')
  const balloons = sorting.kind === 'balloons'
  const showTimes = sorting.stage === 'running' || sorting.stage === 'done'
  return (
    <div className="gissatiden sorteringskampen">
      <h2>{balloons ? 'Ballongtävlingen' : 'Sorteringskampen'}</h2>
      {sorting.stage === 'preparation' && balloons && <BallongInstruktioner participants={sorting.size ?? 0} />}
      {sorting.stage === 'countdown' && (
        <>
          <p className="gissatiden-text">Vänd mobilen med baksidan uppåt.</p>
          <Countdown remaining={sorting.remaining ?? 0} />
          <ReadAloud clip="vand-mobilen" auto dold />
        </>
      )}
      {sorting.stage === 'preparation' && (
        <div className="sorteringskampen-forberedelse">
          <div className="sorteringskampen-vanster">
            {!balloons && (
              <>
                {sorting.materials && <p className="sorteringskampen-liten">Ni behöver {sorting.materials.bowls} skålar: två per person, med en matsked föremål i varje. Använd två olika sorter, som skiljer sig både i färg och i form.</p>}
                <SortingGoal />
                <SortingRules />
              </>
            )}
          </div>
          <div className="sorteringskampen-hoger">
            <Countdown remaining={sorting.remaining ?? 0} />
            {sorting.round !== undefined && sorting.rounds !== undefined && (
              <p className="sorteringskampen-liten">Omgång {sorting.round} av {sorting.rounds}</p>
            )}
            {!balloons && arrange && (
              <label className="sorteringskampen-liten">Tävlar samtidigt{' '}
                <select value={sorting.size ?? 1} onChange={event => arrange.size(Number(event.target.value))}>
                  {(sorting.order ?? []).map((_, index) => index + 1).map(count => <option key={count} value={count}>{count}</option>)}
                </select>
              </label>
            )}
            {!balloons && sorting.order && sorting.order.length > 0 && (
              <ol className="gissatiden-ordning sorteringskampen-startordning" aria-label="Startordning">
                {sorting.order.map((seat, index) => (
                  <li key={seat} data-plats={index}>
                    {index < (sorting.size ?? 0) && <span className="sorteringskampen-liten">Tävlar nu: </span>}
                    <span className={arrange && 'sorteringskampen-dra'}
                      onPointerDown={arrange && (event => event.currentTarget.setPointerCapture(event.pointerId))}
                      onPointerUp={arrange && (event => drop(event, seat, arrange.move))}>{nameOf(seat)}</span>
                    {arrange && (
                      <>
                        {index > 0 && <SymbolButton glyph="▲" label={'Flytta ' + nameOf(seat) + ' upp'} onClick={() => arrange.move(seat, index - 1)} />}
                        {index < sorting.order!.length - 1 && <SymbolButton glyph="▼" label={'Flytta ' + nameOf(seat) + ' ner'} onClick={() => arrange.move(seat, index + 1)} />}
                      </>
                    )}
                  </li>
                ))}
              </ol>
            )}
            {/* Reglerna läses upp inför första omgången, sedan med knappen (#1407). */}
            {!balloons && <ReadAloud clip="sorteringskampen-instruktion" auto={(sorting.round ?? 1) === 1} shared />}
          </div>
        </div>
      )}
      {sorting.stage === 'running' && <p className="gissatiden-text">Klockan: {clockText(clock)}</p>}
      {showTimes && (sorting.stage === 'done' ? (
        // Plats efter tiden. Den som inte blev klar står sist.
        <Resultattabell names={names} profiles={profiles} rows={(sorting.times ?? []).map(time => ({
          seat: time.seat, points: time.amount ?? 0, detail: time.stopped ? clockText(time.ms ?? 0) : 'Inte klar', clock: !!time.stopped,
          place: 1 + (sorting.times ?? []).filter(other => other.stopped && (!time.stopped || (other.ms ?? 0) < (time.ms ?? 0))).length
        }))} />
      ) : (
        <ol className="gissatiden-ordning" aria-label="Tider">
          {(sorting.times ?? []).map(time => {
            const name = names?.[time.seat - 1] ?? 'Nisse ' + time.seat
            return (
              <li key={time.seat}>
                {time.stopped ? <><span aria-hidden="true">✓</span> {name} {clockText(time.ms ?? 0)}</>
                  : time.missed ? <>{name}: Inte klar</>
                    : <>{name}: pågår</>}
                {/* Reserven när mobilen inte går att använda. Diskret, och bekräftas så att inget barn stoppar av misstag. */}
                {stop && sorting.stage === 'running' && !time.stopped && !time.missed && (
                  <SymbolButton name="stopwatch" label={'Stoppa tiden för ' + name} onClick={() => stop(time.seat)} />
                )}
                {redo && !balloons && sorting.stage === 'running' && (asked === time.seat
                  ? <Redo name={name} queue={sorting.queue ?? 0} cancel={() => setAsked(undefined)} confirm={to => { setAsked(undefined); redo(time.seat, to) }} />
                  : <SymbolButton glyph="↺" label={'Låt ' + name + ' börja om'} onClick={() => setAsked(time.seat)} />)}
              </li>
            )
          })}
        </ol>
      ))}
    </div>
  )
}

// Mobilen: den egna tiden och en enda stor knapp. Ingen annans tid visas här.
export function SorteringskampenMobil({ sorting, begin, stop }: { sorting: Sorting, begin: () => void, stop: () => void }) {
  const { me, stage } = sorting
  const live = stage === 'running' && !!me && !me.stopped && !me.missed && !me.start
  const clock = useClock(me?.ms ?? 0, live)
  // Valet av hur man tävlar syns på alla mobiler före start (#521).
  const mode = sorting.kind || (stage !== 'preparation' && stage !== 'countdown') ? null
    : <p>{sorting.rounds === undefined ? 'Alla tävlar samtidigt.' : sorting.size === 1 ? 'En i taget.' : `${sorting.size} tävlar åt gången.`}</p>
  if (!me) return <div className="gissatiden sorteringskampen">{mode}<p role="status">Titta på TV:n.</p></div>
  if (me.missed) return <div className="gissatiden sorteringskampen"><p role="status">Inte klar. Titta på TV:n.</p></div>
  if (me.stopped && stage !== 'done') return <div className="gissatiden sorteringskampen"><Vantevy detalj={'Du har stoppat på ' + clockText(me.ms ?? 0)} /></div>
  if (me.stopped) {
    return (
      <div className="gissatiden sorteringskampen">
        <p role="status"><span aria-hidden="true">✓</span> Du har stoppat på {clockText(me.ms ?? 0)}. Titta på TV:n.</p>
      </div>
    )
  }
  return (
    <div className="gissatiden sorteringskampen">
      {mode}
      {stage === 'running' && !me.start && <p className="gissatiden-text">{clockText(clock)}</p>}
      {stage === 'done' ? <p role="status">Titta på TV:n.</p>
        : <KlockKnapp key={me.start ? 'start' : 'stopp'} kind={me.start ? 'start' : 'stopp'} disabled={stage !== 'running'} onClick={me.start ? begin : stop} />}
    </div>
  )
}
