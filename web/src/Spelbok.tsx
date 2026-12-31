import { useEffect, useState, type ReactNode } from 'react'
import type { GameView } from '@tomteland/shared'
import { SymbolButton } from './Icon'
import { iMarginalen } from './marginal'
import { punkta, skrivPunkter, spelbok } from './spelbokslager'
import { exempelbok } from './exempelbok'
import { misstankar, type Grad, type Kategori } from './misstankar'
import { Misstankslista, type Post } from './Misstankslista'
import { berattarlogg } from './berattarlogg'
import { ElfPortrait } from './ElfPortrait'
import { ReadAloud } from './ReadAloud'
import { caption, Picture } from './Valslista'
import { misstankbaraNissar } from './nisselista'
import { taEmotLedtradar } from './ledtradsbok'
import { resultText } from './gissningstext'
import './gissning.css'
import './spelbok.css'

type Profil = { seat: number, id: string, face?: 'smile', photo?: string }

// Ägarens skiss 2026-12-31 (#1394): fyllda symboler, en fråga och en rubrik per kategori.
const KATEGORIER: { id: Kategori, symbol: string, namn: string, fraga: string, rubrik: string }[] = [
  { id: 'culprit', namn: 'Vem', fraga: 'Vem är skyldig?', rubrik: 'Misstänkta',
    symbol: 'M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM3 22c0-5 4-8 9-8s9 3 9 8Z' },
  { id: 'item', namn: 'Föremål', fraga: 'Vad användes?', rubrik: 'Föremål',
    symbol: 'M2 7h9v5H2Zm11 0h9v5h-9ZM3.5 13.5H11V22H3.5Zm9.5 0h7.5V22H13ZM12 6C7 6 5 4.5 6 2.8S10 2 12 6Zm0 0c5 0 7-1.5 6-3.2S14 2 12 6Z' },
  { id: 'place', namn: 'Plats', fraga: 'Vart leder spåren?', rubrik: 'Platser',
    symbol: 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 4.5a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4Z' },
  { id: 'motive', namn: 'Motiv', fraga: 'Varför hände det?', rubrik: 'Motiv',
    symbol: 'M8 4a5 5 0 0 1 8 0 5 5 0 0 1 4 8 4 4 0 0 1-6 4 5 5 0 0 1-7-.5A4.5 4.5 0 0 1 4 8a4.5 4.5 0 0 1 4-4ZM6 17a2 2 0 1 0 .1 0ZM3 21a1.2 1.2 0 1 0 .1 0Z' }
]

// Berättarens repliker i ordning. Man kan bläddra bakåt i listan (#346).
export function ReplikLista({ replikor }: { replikor: string[] }) {
  return (
    <ol className="berattaren-logg" aria-label="Berättarens repliker">
      {replikor.map((replik, index) => <li key={index}>{replik}</li>)}
    </ol>
  )
}

// Spelbok mellan rundorna: anteckningar och misstankar. Allt ligger bara i den här telefonen.
export function Spelbok({ rum, nissar = [], profiles = [], choices, oppen, vaxla, framkommet, nisseFramkommet, alarm, clues, barn, gissningar, namn: spelarnamn }: { rum: string, nissar?: GameView['nissar'], profiles?: Profil[], choices?: GameView['choices'], oppen?: boolean, vaxla?: () => void, framkommet?: GameView['framkommet'], nisseFramkommet?: GameView['nisseFramkommet'], alarm?: GameView['alarm'], clues?: GameView['clues'], barn?: boolean, gissningar?: GameView['guessResults'], namn?: string[] }) {
  const bok = spelbok(localStorage, rum)
  const bedomning = misstankar(localStorage, rum)
  const [egen, setEgen] = useState(false)
  // Spelet styr när spelboken och gissningen delar skärm: bara en är öppen.
  const open = oppen ?? egen
  const [flik, setFlik] = useState<'anteckningar' | 'misstankar' | 'berattaren'>('anteckningar')
  const logg = berattarlogg(localStorage, rum)
  const [text, setText] = useState(() => {
    // Vite ersätter DEV med false i alla byggen, så exemplet följer aldrig med ut.
    if (import.meta.env.DEV) exempelbok(bok, window.parent !== window)
    return punkta(bok.las())
  })
  const [kategori, setKategori] = useState<Kategori>('culprit')
  // Graderna läses ur telefonen vid varje ritning. Räknaren ritar om efter en ändring.
  const [, ritaOm] = useState(0)
  // För barn gråas det som hörda ledtrådar utesluter (#949), så att texten inte behöver förstås.
  useEffect(() => {
    if (!clues) return
    const gratt = taEmotLedtradar(localStorage, rum, clues, !!barn, {
      culprit: nissar.map(nisse => nisse.id), item: choices?.item ?? [], place: choices?.place ?? [], motive: choices?.motive ?? []
    })
    if (gratt) ritaOm(n => n + 1)
  })
  const satt = (id: string, grad: Grad) => { bedomning.satt(Number(id), grad, kategori); ritaOm(n => n + 1) }
  // Föremålen har inga egna bilder än (#601). Då visas kategorins symbol.
  const alternativ: { namn: string, bild?: ReactNode, framkommet?: Post['framkommet'] }[] = kategori === 'culprit'
    ? misstankbaraNissar(nissar, profiles, framkommet, nisseFramkommet).map(({ id, face, photo, namn, framkommet }) =>
      ({ namn, framkommet, bild: <ElfPortrait id={id} face={face} photo={photo} view="head" /> }))
    : (choices?.[kategori] ?? []).map(varde => ({ namn: caption(varde), bild: kategori === 'item' ? <span aria-hidden="true">🎁</span> : <Picture value={varde} /> }))
  const vald = KATEGORIER.find(({ id }) => id === kategori)!
  const grader = bedomning.las(alternativ.length, kategori)
  const poster: Post[] = alternativ.map((val, plats) => ({ id: String(plats), ...val, grad: grader[plats] }))
  // Krysset försvinner med boken, så fokus går tillbaka till spelbokens symbol (#1304).
  const stang = () => {
    if (vaxla) vaxla(); else setEgen(false)
    document.querySelector<HTMLButtonElement>('.spelbok-knapp')?.focus()
  }
  return (
    <div className="spelbok">
      {iMarginalen(<SymbolButton name="book" label="Spelbok" className="spelbok-knapp" expanded={open} onClick={vaxla ?? (() => setEgen(!open))} />)}
      {open && (
        <>
          {/* Överst till höger, och kvar där när sidan rullar (#1304). */}
          <SymbolButton name="close" label="Stäng boken" className="spelbok-stang" onClick={stang} />
          {/* Listan behöver höjden (#1237): larmet står över anteckningarna och repliken, inte över misstankarna. */}
          {alarm && flik !== 'misstankar' && (
            <div className="spelbok-larm">
              <img src={alarm.story ? `/mysterier/${alarm.story}.webp` : `/handelser/${alarm.event}.webp`} alt="" />
              <p>{alarm.text}</p>
              <ReadAloud key={alarm.clip} clip={alarm.clip} shared />
            </div>
          )}
          <div role="tablist" className="spelbok-flikar">
            <button role="tab" aria-selected={flik === 'anteckningar'} onClick={() => setFlik('anteckningar')}>✏️ Anteckningar</button>
            <button role="tab" aria-selected={flik === 'misstankar'} onClick={() => setFlik('misstankar')}>🕵️ Misstankar</button>
            <button role="tab" aria-selected={flik === 'berattaren'} onClick={() => setFlik('berattaren')} aria-label="Berättaren" title="Berättaren">🎙️</button>
          </div>
          {/* Vilka som har gissat och hur många rätt, aldrig vilka (#1367). */}
          {flik === 'anteckningar' && !!gissningar?.length && (
            <ul aria-label="Gissningar hittills" className="spelbok-gissningar" tabIndex={0}>
              {gissningar.map(resultat => <li key={resultat.seat}>🔎 {resultText(resultat, spelarnamn)}</li>)}
            </ul>
          )}
          {/* Hörda ledtrådar står bara här, aldrig i de egna anteckningarna (#1393), och går att få upplästa igen (#1229, #1303). */}
          {flik === 'anteckningar' && !!clues?.length && (
            <div className="spelbok-ledtradar">
              <small>Ta på dig hörlurar eller sänk volymen.</small>
              <ul aria-label="Hörda ledtrådar" tabIndex={0}>
                {clues.map(ledtrad => <li key={ledtrad.id}><p>{ledtrad.text}</p><ReadAloud clip={ledtrad.clip} shared /></li>)}
              </ul>
            </div>
          )}
          {flik === 'berattaren' ? <ReplikLista replikor={logg.las()} /> : flik === 'anteckningar' ? (
            <label>
              <small>Bara i din telefon</small>
              <textarea aria-label="Mina anteckningar" value={text} rows={6} placeholder="Skriv dina egna tankar här"
                onChange={event => {
                  const falt = event.target
                  const raderar = (event.nativeEvent as InputEvent).inputType?.startsWith('delete') ?? false
                  const ny = skrivPunkter(falt.value, falt.selectionStart, raderar)
                  // Fältet skrivs direkt, så att markören inte hoppar till slutet.
                  if (ny.text !== falt.value) { falt.value = ny.text; falt.setSelectionRange(ny.markor, ny.markor) }
                  setText(ny.text); bok.skriv(ny.text === '• ' ? '' : ny.text)
                }} />
            </label>
          ) : (
            <div className="misstankar">
              {/* Rubrikerna och kategorierna rullar med listan, så att den får höjden (#1237). */}
              <div className="detektivbok">
                <img src="/detektivbok/bok.webp" alt="" />
                <div><h2>Detektivbok</h2><p>{vald.fraga}</p></div>
              </div>
              <div role="tablist" aria-label="Kategori" className="spelbok-flikar misstankar-kategorier">
                {KATEGORIER.map(({ id, symbol, namn }) => (
                  <button key={id} role="tab" aria-selected={kategori === id} onClick={() => setKategori(id)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={symbol} /></svg>{namn}
                  </button>
                ))}
              </div>
              <h3 className="misstankar-rubrik">{vald.rubrik}</h3>
              <p className="misstankar-hjalp">Dra för att ändra din misstanke.</p>
              <div className="misstankar-skala"><span>Oskyldig</span><i aria-hidden="true" /><span>Misstänkt</span></div>
              <Misstankslista key={kategori} poster={poster} onSatt={satt} />
              <small>Bara i din telefon. Krysset betyder inte misstänkt.</small>
            </div>
          )}
        </>
      )}
    </div>
  )
}
