import { useEffect, useRef, useState } from 'react'
import type { GameView } from '@tomteland/shared'
import { ElfPicker, type Choice } from './ElfPicker'
import { SymbolButton } from './Icon'
import { iMarginalen } from './marginal'
import './misstankt.css'

type Accuse = NonNullable<GameView['accuse']>

// Listan med alla andra spelare. Först Peka ut skickar gissningen och kostar pengar. Har man redan pekat ut någon
// syns bara vem, aldrig hur det gick.
export function MisstanktVal({ choices, accuse, picked, pick, send, back }: {
  choices: Choice[], accuse: Accuse, picked?: number, pick: (seat: number) => void, send: (seat: number) => void, back: () => void
}) {
  const { price, coins, target } = accuse
  if (target !== undefined) {
    return (
      <>
        <h2>Misstänkt</h2>
        <p role="status">Du har pekat ut {choices.find(c => c.seat === target)?.name ?? 'Nisse ' + target}. Utfallet visas innan ni lämnar platsen.</p>
        <div className="misstankt-val"><button type="button" onClick={back}>Stäng</button></div>
      </>
    )
  }
  const present = choices.filter(choice => !accuse.gone?.includes(choice.seat))
  const chosen = present.some(choice => choice.seat === picked)
  return (
    <>
      <h2>Vem misstänker du?</h2>
      <p>{price} tomtepengar. Du har {coins} tomtepengar.</p>
      <ElfPicker label="Välj en spelare" choices={present} selected={picked} onPick={pick} />
      <div className="misstankt-val">
        <button type="button" onClick={back}>Avstå</button>
        <button type="button" className="nasta" disabled={coins < price || !chosen} onClick={() => send(picked!)}>Peka ut</button>
      </div>
    </>
  )
}

// Misstänkt (#324): en symbol i marginalen under de tre minuterna.
export function Misstankt({ accuse, choices, send }: { accuse: Accuse, choices: Choice[], send: (seat: number) => void }) {
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState<number>()
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (open && !dialog.current?.open) dialog.current?.showModal() }, [open])
  function close() {
    setOpen(false)
    setPicked(undefined)
  }
  return (
    <>
      <SymbolButton name="suspect" label="Misstänkt: peka ut någon" expanded={open} onClick={() => setOpen(true)} />
      {/* Utanför symbolraden, så att dess knappstil inte gäller bladets knappar. */}
      {open && iMarginalen(
        <dialog ref={dialog} className="misstankt-blad" aria-label="Misstänkt" onClose={close}>
          <MisstanktVal choices={choices} accuse={accuse} picked={picked} pick={setPicked} back={close}
            send={seat => { send(seat); close() }} />
        </dialog>
      )}
    </>
  )
}
