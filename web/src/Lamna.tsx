import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { iMarginalen } from './marginal'
import './lamna.css'

// Rutan ligger mitt på skärmen, så att den röda knappen aldrig hamnar där symbolen i hörnet satt (#1319).
export function LamnaRuta({ stay, leave }: { stay: () => void, leave: () => void }) {
  const ruta = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (ruta.current && !ruta.current.open) ruta.current.showModal() }, [])
  return (
    <dialog ref={ruta} className="lamna-ruta" aria-labelledby="lamna-rubrik" onClose={stay}>
      <h2 id="lamna-rubrik">Vill du lämna spelet?</h2>
      <p>Du kan komma tillbaka: skanna koden på TV:n.</p>
      {/* Först i ordningen: rutan ger den fokus, så ett andra Enter stannar kvar. */}
      <button type="button" className="nasta" onClick={stay}>Stanna kvar</button>
      <button type="button" className="lamna-ja" onClick={leave}><Icon name="leave" /><span>Ja, lämna</span></button>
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
