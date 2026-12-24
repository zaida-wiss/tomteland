import { SymbolButton } from './Icon'
import { iMarginalen } from './marginal'
import { useState } from 'react'
import { spelbok } from './spelbokslager'
import { exempelbok } from './exempelbok'
import { misstankar, type Grad } from './misstankar'
import { Misstankslista, type Post } from './Misstankslista'
import { berattarlogg } from './berattarlogg'
import { ElfPortrait } from './ElfPortrait'
import './spelbok.css'

type Profil = { seat: number, id: string, face?: 'smile', photo?: string }

// Berättarens repliker i ordning. Man kan bläddra bakåt i listan (#346).
export function ReplikLista({ replikor }: { replikor: string[] }) {
  return (
    <ol className="berattaren-logg" aria-label="Berättarens repliker">
      {replikor.map((replik, index) => <li key={index}>{replik}</li>)}
    </ol>
  )
}

// Spelbok mellan rundorna: anteckningar och misstankar. Allt ligger bara i den här telefonen.
export function Spelbok({ rum, names = [], profiles = [], oppen, vaxla }: { rum: string, names?: string[], profiles?: Profil[], oppen?: boolean, vaxla?: () => void }) {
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
    return bok.las()
  })
  const [niva, setNiva] = useState(() => bedomning.las(names.length))
  const satt = (id: string, grad: Grad) => { bedomning.satt(Number(id), grad); setNiva(bedomning.las(names.length)) }
  const poster: Post[] = names.map((namn, plats) => {
    const profil = profiles.find(p => p.seat === plats + 1)
    return { id: String(plats), namn, grad: niva[plats], bild: profil && <ElfPortrait id={profil.id} face={profil.face} photo={profil.photo} /> }
  })
  return (
    <div className="spelbok">
      {iMarginalen(<SymbolButton name="book" label="Spelbok" className="spelbok-knapp" expanded={open} onClick={vaxla ?? (() => setEgen(!open))} />)}
      {open && (
        <>
          <div role="tablist" className="spelbok-flikar">
            <button role="tab" aria-selected={flik === 'anteckningar'} onClick={() => setFlik('anteckningar')}>✏️ Anteckningar</button>
            <button role="tab" aria-selected={flik === 'misstankar'} onClick={() => setFlik('misstankar')}>🕵️ Misstankar</button>
            <button role="tab" aria-selected={flik === 'berattaren'} onClick={() => setFlik('berattaren')} aria-label="Berättaren" title="Berättaren">🎙️</button>
          </div>
          {flik === 'berattaren' ? <ReplikLista replikor={logg.las()} /> : flik === 'anteckningar' ? (
            <label>
              <small>Bara i din telefon</small>
              <textarea aria-label="Mina anteckningar" value={text} rows={6} placeholder="Skriv ledtrådar här"
                onChange={event => { setText(event.target.value); bok.skriv(event.target.value) }} />
            </label>
          ) : (
            <>
              <small>Bara i din telefon. Högst misstanke överst. ✖ fäller ner den som inte är misstänkt.</small>
              <Misstankslista poster={poster} onSatt={satt} />
            </>
          )}
        </>
      )}
    </div>
  )
}
