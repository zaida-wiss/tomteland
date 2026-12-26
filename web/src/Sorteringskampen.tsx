import { useEffect, useState } from 'react'
import type { GameView } from '@tomteland/shared'
import { Countdown } from './GissaTiden'
import { BallongInstruktioner } from './Ballongtavling'
import { SymbolButton } from './Icon'
import { ReadAloud } from './ReadAloud'
import './gissatiden.css'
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

export function SorteringskampenTv({ sorting, names, stop, arrange }: { sorting: Sorting, names?: string[], stop?: (seat: number) => void, arrange?: Arrange }) {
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
        </>
      )}
      {sorting.stage === 'preparation' && (
        <div className="sorteringskampen-forberedelse">
          <div className="sorteringskampen-vanster">
            {!balloons && (
              <>
                {sorting.materials && <p className="sorteringskampen-liten">Ni behöver {sorting.materials.bowls} skålar: två per person, med en matsked föremål i varje. Använd två olika sorter, som skiljer sig både i färg och i form.</p>}
                <p className="gissatiden-text">Byt plats på hela innehållet i skålarna. Flytta två bollar samtidigt, en i varje hand, så länge det går. Byt inte hand på samma boll under förflyttningen. Du får korsa armarna. Om bara en boll återstår får du flytta den separat. Snabbast korrekt genomförda byte vinner.</p>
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
                  <li key={seat}>
                    {index < (sorting.size ?? 0) && <span className="sorteringskampen-liten">Tävlar nu: </span>}
                    {nameOf(seat)}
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
            {!balloons && <ReadAloud clip="sorteringskampen-instruktion" shared />}
          </div>
        </div>
      )}
      {sorting.stage === 'running' && <p className="gissatiden-text">Klockan: {clockText(clock)}</p>}
      {showTimes && (
        <ol className="gissatiden-ordning" aria-label="Tider">
          {(sorting.times ?? []).map(time => {
            const name = names?.[time.seat - 1] ?? 'Nisse ' + time.seat
            return (
              <li key={time.seat}>
                {time.stopped ? <><span aria-hidden="true">✓</span> {name} {clockText(time.ms ?? 0)}</>
                  : time.missed ? <>{name}: Inte klar</>
                    : <>{name}: pågår</>}
                {time.amount !== undefined && sorting.stage === 'done' && <> · {time.amount} tomtepengar</>}
                {/* Reserven när mobilen inte går att använda. Diskret, och bekräftas så att inget barn stoppar av misstag. */}
                {stop && sorting.stage === 'running' && !time.stopped && !time.missed && (
                  <SymbolButton name="stopwatch" label={'Stoppa tiden för ' + name} onClick={() => stop(time.seat)} />
                )}
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}

// Mobilen: den egna tiden och en enda stor knapp. Ingen annans tid visas här.
export function SorteringskampenMobil({ sorting, stop }: { sorting: Sorting, stop: () => void }) {
  const { me, stage } = sorting
  const live = stage === 'running' && !!me && !me.stopped && !me.missed
  const clock = useClock(me?.ms ?? 0, live)
  if (!me) return <div className="gissatiden sorteringskampen"><p role="status">Titta på TV:n.</p></div>
  if (me.missed) return <div className="gissatiden sorteringskampen"><p role="status">Inte klar. Titta på TV:n.</p></div>
  if (me.stopped && stage !== 'done') return <div className="gissatiden sorteringskampen"><Vantevy skickat={'Du har stoppat på ' + clockText(me.ms ?? 0)} /></div>
  if (me.stopped) {
    return (
      <div className="gissatiden sorteringskampen">
        <p role="status"><span aria-hidden="true">✓</span> Du har stoppat på {clockText(me.ms ?? 0)}. Titta på TV:n.</p>
      </div>
    )
  }
  return (
    <div className="gissatiden sorteringskampen">
      {stage === 'running' && <p className="gissatiden-text">{clockText(clock)}</p>}
      {stage === 'done' ? <p role="status">Titta på TV:n.</p>
        : <button className="gissatiden-stopp nasta" disabled={stage !== 'running'} onClick={stop}>Stopp</button>}
    </div>
  )
}
