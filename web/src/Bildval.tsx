import { useEffect, useState, type CSSProperties, type PointerEvent } from 'react'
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
  'Bus som gick fel': ['#673479', 'M14 32Q50 48 86 32Q85 75 50 84Q15 75 14 32ZM28 49L40 54M60 54L72 49M34 70Q42 60 50 68T66 66'],
  'Ville få en kompis': ['#8b1e42', 'M50 83L17 48C-1 20 35 6 50 31C65 6 101 20 83 48Z'],
  'Ville ha samma sak': ['#1f5c5e', 'M15 43H45V73H15ZM30 43V73M30 43Q13 37 19 26Q29 24 30 43Q31 24 41 26Q47 37 30 43M55 43H85V73H55ZM70 43V73M70 43Q53 37 59 26Q69 24 70 43Q71 24 81 26Q87 37 70 43'],
  'Var avundsjuk': ['#236048', 'M10 50Q50 -2 90 50Q50 102 10 50ZM50 35a15 15 0 1 0 .1 0M50 48v4'],
  'Ville hjälpa till': ['#245782', 'M38 13H62V38H87V62H62V87H38V62H13V38H38Z'],
  'Var nyfiken': ['#453783', 'M41 15a26 26 0 1 0 .1 0M60 60L84 84M28 39Q30 30 39 28'],
  'Ville överraska': ['#87296f', 'M27 54H73V84H27ZM27 54L12 43M73 54L88 43M50 12L54 23L66 24L57 31L60 43L50 36L40 43L43 31L34 24L46 23Z'],
  'Blev rädd': ['#3d4a5c', 'M50 18a32 32 0 1 0 .1 0M38 38a6 7 0 1 0 .1 0M62 38a6 7 0 1 0 .1 0M50 60a7 8 0 1 0 .1 0M10 38Q5 50 10 62M90 38Q95 50 90 62'],
  'Blev arg': ['#9c2a12', 'M50 27a29 29 0 1 0 .1 0M33 44L44 51M67 44L56 51M40 57v1M60 57v1M37 74Q50 62 63 74M31 22L26 15M69 22L74 15M42 17L40 10M58 17L60 10'],
  'Förstod fel': ['#4a5a1c', 'M16 27H55V52H37L27 62V52H16ZM35 33a6 6 0 1 0 .1 0M64 43H85V70H75V81L64 70H44V63M66 51L73 62H59Z'],
  misstag: ['#674735', 'M50 12L90 82H10ZM50 39V57M50 68v1']
}

// Svep så långt i pixlar att det räknas som ett byte. Kortare svep går tillbaka.
const SWIPE_PX = 50

export function swipeStep(dx: number): -1 | 0 | 1 {
  return dx <= -SWIPE_PX ? 1 : dx >= SWIPE_PX ? -1 : 0
}

function markOf(value: string) {
  const key = value === 'bus' || value === 'Ville bara busa' ? 'Bus som gick fel' : value === 'avund' ? 'Var avundsjuk' : value
  return marks[key]
}

export function Picture({ value }: { value: string }) {
  const name = caption(value)
  if (scenes[value]) return <img alt={name} src={'/bakgrunder/' + scenes[value] + '.webp'} draggable={false} />
  const mark = markOf(value)
  if (!mark) return null
  return <svg viewBox="0 0 100 100" role="img" aria-label={name}>
    <circle cx="50" cy="50" r="49" fill={mark[0]} />
    <path d={mark[1]} stroke="#fff7db" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
}

// Kanten av grannbilden i svepet. Bakgrund, så att kanten inte räknas som ett eget element utanför.
function kantbild(value: string): CSSProperties | undefined {
  if (scenes[value]) return { backgroundImage: `url(/bakgrunder/${scenes[value]}.webp)` }
  const mark = markOf(value)
  if (!mark) return undefined
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="${mark[0]}"/><path d="${mark[1]}" fill="none" stroke="#fff7db" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  return { backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")` }
}

type Props = {
  label: string
  options: string[]
  selected?: string
  close: (value?: string) => void
}

export function Bildval({ label, options, selected, close }: Props) {
  const [index, setIndex] = useState(Math.max(0, options.indexOf(selected ?? '')))
  // Riktningen för senaste bytet (-1 eller 1) styr glidningen. 0 betyder ingen glidning.
  const [riktning, setRiktning] = useState<-1 | 0 | 1>(0)
  const [drag, setDrag] = useState<{ start: number; dx: number }>()
  const value = options[index]
  const text = caption(value)
  const count = options.length
  const prev = options[(index + count - 1) % count]
  const next = options[(index + 1) % count]
  const speech = window.speechSynthesis
  useEffect(() => () => speech?.cancel(), [speech, value])
  function go(step: -1 | 1) {
    if (count < 2) return
    setRiktning(step)
    setIndex((index + step + count) % count)
  }
  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({ start: event.clientX, dx: 0 })
  }
  function slide(event: PointerEvent<HTMLDivElement>) {
    if (drag) setDrag({ start: drag.start, dx: event.clientX - drag.start })
  }
  function release() {
    if (!drag) return
    const step = swipeStep(drag.dx)
    setDrag(undefined)
    if (step) go(step)
    else setRiktning(0)
  }
  function listen() {
    speech.cancel()
    const message = new SpeechSynthesisUtterance(text)
    message.lang = 'sv-SE'
    speech.speak(message)
  }
  return <div className="gissning-val bildval" role="group" aria-label={'Välj ' + label.toLowerCase()}>
    <div className="bildval-rad">
      <button aria-label="Föregående" onClick={() => go(-1)}>‹</button>
      <div className="bildval-spar" onPointerDown={down} onPointerMove={slide} onPointerUp={release} onPointerCancel={() => setDrag(undefined)}>
        {/* Kanten av föregående och nästa bild sticker fram. Allt ryms inom svepytan när man inte drar. */}
        <div key={index} className={'bildval-band' + (drag ? ' drar' : riktning ? ' glid' : '')}
          style={{ '--dir': riktning, transform: drag ? `translateX(${drag.dx}px)` : undefined } as CSSProperties}>
          <div className="bildval-kant vanster" aria-hidden="true" style={count > 1 ? kantbild(prev) : undefined} />
          <div className="bildval-bild"><Picture value={value} /></div>
          <div className="bildval-kant hoger" aria-hidden="true" style={count > 1 ? kantbild(next) : undefined} />
        </div>
      </div>
      <button aria-label="Nästa" onClick={() => go(1)}>›</button>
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
