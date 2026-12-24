import { SymbolButton } from './Icon'
import { useState } from 'react'
import { spelbok } from './spelbokslager'
import { exempelbok } from './exempelbok'
import { misstankar, sortera, GRADER, type Grad } from './misstankar'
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
export function Spelbok({ rum, names = [], profiles = [] }: { rum: string, names?: string[], profiles?: Profil[] }) {
  const bok = spelbok(localStorage, rum)
  const bedomning = misstankar(localStorage, rum)
  const [open, setOpen] = useState(false)
  const [flik, setFlik] = useState<'anteckningar' | 'misstankar' | 'berattaren'>('anteckningar')
  const logg = berattarlogg(localStorage, rum)
  const [text, setText] = useState(() => {
    // Vite ersätter DEV med false i alla byggen, så exemplet följer aldrig med ut.
    if (import.meta.env.DEV) exempelbok(bok, window.parent !== window)
    return bok.las()
  })
  const [niva, setNiva] = useState(() => bedomning.las(names.length))
  const satt = (plats: number, grad: Grad) => { bedomning.satt(plats, grad); setNiva(bedomning.las(names.length)) }
  return (
    <div className="spelbok">
      <SymbolButton glyph="📖" label="Spelbok" className="spelbok-knapp" expanded={open} onClick={() => setOpen(!open)} />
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
            <div className="misstankar">
              <small>Bara i din telefon. Högst misstanke överst, ✖ betyder fri.</small>
              {sortera(names, niva).map(plats => {
                const namn = names[plats]
                const profil = profiles.find(p => p.seat === plats + 1)
                return (
                  <div key={plats} role="group" aria-label={namn} className="misstankar-rad" data-fri={niva[plats] === 0}>
                    {profil && <span className="misstankar-bild"><ElfPortrait id={profil.id} face={profil.face} photo={profil.photo} /></span>}
                    <span className="misstankar-namn">{namn}</span>
                    <span className="misstankar-nivaer">
                      {GRADER.map(grad => (
                        <button key={grad.varde} aria-label={grad.namn} aria-pressed={niva[plats] === grad.varde}
                          onClick={() => satt(plats, grad.varde)}>{grad.varde === 0 ? '✖' : grad.varde}</button>
                      ))}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
