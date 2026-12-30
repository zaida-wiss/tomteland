import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from './Icon'
import { iMarginalen } from './marginal'
import './lamna.css'

// Så länge måste knappen hållas in (#1306). Varken klick överallt eller dubbeltryck räcker.
const HOLD = 2000

export function LamnaRuta({ stay, leave }: { stay: () => void, leave: () => void }) {
  const ruta = useRef<HTMLDialogElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const [holding, setHolding] = useState(false)
  useEffect(() => {
    if (ruta.current && !ruta.current.open) ruta.current.showModal()
    return () => window.clearTimeout(timer.current)
  }, [])
  function start() {
    if (timer.current !== undefined) return
    setHolding(true)
    timer.current = window.setTimeout(leave, HOLD)
  }
  function stop() {
    window.clearTimeout(timer.current)
    timer.current = undefined
    setHolding(false)
  }
  // Tangentbordet håller in på samma sätt. Utan preventDefault blir Enter och mellanslag ett vanligt klick.
  function key(event: KeyboardEvent, down: boolean) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    if (!down) stop()
    else if (!event.repeat) start()
  }
  return (
    <dialog ref={ruta} className="lamna-ruta" aria-labelledby="lamna-rubrik" onClose={stay}>
      <h2 id="lamna-rubrik">Vill du lämna spelet?</h2>
      <p id="lamna-hjalp">Håll in den röda knappen i två sekunder för att lämna. Du kan komma tillbaka: skanna koden på TV:n.</p>
      <button type="button" className="nasta" onClick={stay}>Stanna kvar</button>
      <button type="button" className="lamna-hall" data-holding={holding || undefined} aria-describedby="lamna-hjalp"
        onPointerDown={event => { if (event.button === 0) start() }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
        onKeyDown={event => key(event, true)} onKeyUp={event => key(event, false)} onBlur={stop}
        onContextMenu={event => event.preventDefault()}>
        <Icon name="leave" /><span>Håll in för att lämna</span>
      </button>
    </dialog>
  )
}

// Lämna spelet: en liten symbol i marginalen, och en egen ruta i stället för webbläsarens ja och nej.
export function Lamna({ leave }: { leave: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="leave" aria-label="Lämna spelet" title="Lämna spelet" onClick={() => setOpen(true)}><Icon name="leave" /></button>
      {/* Utanför symbolraden, så att dess knappstil inte gäller rutans knappar. */}
      {open && iMarginalen(<LamnaRuta stay={() => setOpen(false)} leave={() => { setOpen(false); leave() }} />)}
    </>
  )
}
