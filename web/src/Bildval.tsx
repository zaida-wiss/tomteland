import { useEffect, useState } from 'react'
import { SymbolButton } from './Icon'

const scenes: Record<string, string> = {
  torget: 'by', 'gamla biblioteket': 'biblioteket', skogsstigen: 'skogsstigen',
  verkstaden: 'tomteverkstaden', 'frusna sjön': 'frusna-sjon', kyrkan: 'kyrkan'
}

const names: Record<string, string> = {
  torget: 'Torget', verkstaden: 'Tomteverkstaden', stallet: 'Renstallet'
}

export function caption(value: string) {
  return names[value] ?? value.charAt(0).toUpperCase() + value.slice(1)
}

// Symbolen bär betydelsen även utan färg. Äldre sparade spel har kortare motivnamn.
const marks: Record<string, [string, string]> = {
  bastun: ['#774425', 'M21 51H79L73 83H27ZM35 51L39 83M65 51L61 83M31 39C45 28 20 24 33 12M50 39C64 28 39 24 52 12M69 39C83 28 58 24 71 12'],
  pepparkaksbageriet: ['#843629', 'M38 35A16 16 0 1 1 62 35L80 32Q97 40 80 51L67 53L77 74Q74 91 60 82L50 68L40 82Q26 91 23 74L33 53L20 51Q3 40 20 32ZM45 22h1M54 22h1M46 29Q50 32 54 29M50 44v1M50 55v1'],
  stallet: ['#573825', 'M34 41L18 26L16 11M20 28L32 16M66 41L82 26L84 11M80 28L68 16M31 45Q50 30 69 45Q70 83 50 85Q30 83 31 45ZM33 45L13 39Q14 53 31 56M67 45L87 39Q86 53 69 56M41 54v2M59 54v2M42 70Q50 63 58 70Q50 82 42 70Z'],
  julpostkontoret: ['#8b1e20', 'M12 25H88V76H12ZM12 25L50 56L88 25M12 76L39 48M88 76L61 48'],
  'Hade bråttom': ['#85421c', 'M50 19a33 33 0 1 0 .1 0M50 33V52L67 60M39 10H61M50 10V19'],
  'Ville bara busa': ['#673479', 'M14 32Q50 48 86 32Q85 75 50 84Q15 75 14 32ZM28 49L40 54M60 54L72 49M36 64Q50 79 64 64'],
  'Ville få en kompis': ['#8b1e42', 'M50 83L17 48C-1 20 35 6 50 31C65 6 101 20 83 48Z'],
  'Var avundsjuk': ['#236048', 'M10 50Q50 -2 90 50Q50 102 10 50ZM50 35a15 15 0 1 0 .1 0M50 48v4'],
  'Ville hjälpa till': ['#245782', 'M38 13H62V38H87V62H62V87H38V62H13V38H38Z'],
  'Var nyfiken': ['#453783', 'M41 15a26 26 0 1 0 .1 0M60 60L84 84M28 39Q30 30 39 28'],
  misstag: ['#674735', 'M50 12L90 82H10ZM50 39V57M50 68v1']
}

export function Picture({ value }: { value: string }) {
  const name = caption(value)
  if (scenes[value]) return <img alt={name} src={'/bakgrunder/' + scenes[value] + '.webp'} />
  const key = value === 'bus' ? 'Ville bara busa' : value === 'avund' ? 'Var avundsjuk' : value
  const mark = marks[key]
  if (!mark) return null
  return <svg viewBox="0 0 100 100" role="img" aria-label={name}>
    <circle cx="50" cy="50" r="49" fill={mark[0]} />
    <path d={mark[1]} stroke="#fff7db" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
}

type Props = {
  label: string
  options: string[]
  selected?: string
  close: (value?: string) => void
}

export function Bildval({ label, options, selected, close }: Props) {
  const [index, setIndex] = useState(Math.max(0, options.indexOf(selected ?? '')))
  const value = options[index]
  const text = caption(value)
  const speech = window.speechSynthesis
  useEffect(() => () => speech?.cancel(), [speech, value])
  function listen() {
    speech.cancel()
    const message = new SpeechSynthesisUtterance(text)
    message.lang = 'sv-SE'
    speech.speak(message)
  }
  return <div className="gissning-val bildval" role="group" aria-label={'Välj ' + label.toLowerCase()}>
    <div className="bildval-rad">
      <button aria-label="Föregående" onClick={() => setIndex((index + options.length - 1) % options.length)}>‹</button>
      <Picture value={value} />
      <button aria-label="Nästa" onClick={() => setIndex((index + 1) % options.length)}>›</button>
    </div>
    <output>{text}</output>
    <span>{index + 1} / {options.length} {selected === value && '✓'}</span>
    {speech && typeof SpeechSynthesisUtterance !== 'undefined' && <button aria-label="Lyssna" onClick={listen}>
      <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true"><path d="M2 8H6L12 3V19L6 14H2ZM16 7Q20 11 16 15M20 3Q28 11 20 19" fill="none" stroke="currentColor" strokeWidth="2"/></svg>
    </button>}
    <div className="gissning-rad">
      <SymbolButton name="back" label="Tillbaka" onClick={() => close()} />
      <button className="gissning-huvud nasta" onClick={() => close(value)}>Välj</button>
    </div>
  </div>
}
