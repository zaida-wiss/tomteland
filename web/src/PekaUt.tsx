import { useState } from 'react'
import type { GameView } from '@tomteland/shared'
import { Icon } from './Icon'
import { ElfPicker, type Choice } from './ElfPicker'
import './pekaut.css'

type Pointing = NonNullable<GameView['pointing']>

// TV:n visar stort att Peka ut har använts, och sedan vem det blev (#493).
export function PekaUtTv({ pointing: { target, cancelled }, names }: { pointing: Pointing, names: string[] }) {
  return (
    <div className="pekaut pekaut-tv" role="status">
      <h2><Icon name="point" />Peka ut</h2>
      {target !== undefined && <p>{`${names[target - 1]} gör uppgiften`}</p>}
      {cancelled && <p>Ingen valdes</p>}
    </div>
  )
}

// Mobilen: den som använde fördelen väljer spelare, och den utpekade får veta det.
export function PekaUtMobil({ pointing, choices, choose }: { pointing: Pointing, choices: Choice[], choose: (seat: number) => void }) {
  const [picked, setPicked] = useState<number>()
  if (pointing.you) return <div className="pekaut" role="status"><h2><Icon name="point" />Du har blivit utpekad</h2></div>
  if (!pointing.choices) return null
  return (
    <div className="pekaut">
      <h2><Icon name="point" />Vem ska göra uppgiften?</h2>
      <ElfPicker label="Välj en spelare" choices={choices} selected={picked} onPick={setPicked} />
      <button type="button" className="nasta" disabled={picked === undefined} onClick={() => choose(picked!)}><Icon name="point" />Peka ut</button>
    </div>
  )
}

type SlippaProps = {
  escape: NonNullable<GameView['escape']>, choices: Choice[]
  pass: (target?: number) => void, pay: () => void, stay?: () => void
}

// Så kan man slippa (#494, #557): skicka vidare med Friköp, betala dubbelt eller göra uppgiften.
export function Slippa({ escape, choices, pass, pay, stay }: SlippaProps) {
  const [picking, setPicking] = useState(false)
  const [picked, setPicked] = useState<number>()
  const others = choices.filter(choice => escape.choices.includes(choice.seat))
  // Den lottade visaren väljer ingen: en ny lottas.
  if (!escape.choices.length) return <div className="pekaut"><button type="button" onClick={() => pass()}><Icon name="use" />Använd Friköp</button></div>
  if (picking) return (
    <div className="pekaut">
      <ElfPicker label="Välj en spelare" choices={others} selected={picked} onPick={setPicked} />
      <button type="button" className="nasta" disabled={!others.some(c => c.seat === picked)} onClick={() => pass(picked)}><Icon name="use" />Skicka vidare</button>
      <button type="button" onClick={() => setPicking(false)}><Icon name="back" />Tillbaka</button>
    </div>
  )
  return (
    <div className="pekaut">
      {escape.pass && <button type="button" onClick={() => setPicking(true)}><Icon name="use" />Skicka vidare med Friköp</button>}
      {escape.price !== undefined && <button type="button" onClick={pay}>{`Betala ${escape.price} tomtepengar`}</button>}
      <button type="button" className="nasta" onClick={stay}>Jag gör uppgiften</button>
    </div>
  )
}
