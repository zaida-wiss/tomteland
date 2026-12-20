import { useState } from 'react'
import { spelbok } from './spelbok'
import { misstankar, NIVAER } from './misstankar'
import { ElfPortrait } from './ElfPortrait'
import './spelbok.css'

type Profil = { seat: number, id: string, face?: 'smile', photo?: string }

// Spelbok mellan rundorna: anteckningar och misstankar. Allt ligger bara i den här telefonen.
export function Spelbok({ rum, names = [], profiles = [] }: { rum: string, names?: string[], profiles?: Profil[] }) {
  const bok = spelbok(localStorage, rum)
  const bedomning = misstankar(localStorage, rum)
  const [open, setOpen] = useState(false)
  const [flik, setFlik] = useState<'anteckningar' | 'misstankar'>('anteckningar')
  const [text, setText] = useState(() => bok.las())
  const [niva, setNiva] = useState(() => bedomning.las(names.length))
  const satt = (plats: number, varde: number) => { bedomning.satt(plats, varde); setNiva(bedomning.las(names.length)) }
  return (
    <div className="spelbok">
      <button className="spelbok-knapp" aria-expanded={open} onClick={() => setOpen(!open)}>📖 Spelbok</button>
      {open && (
        <>
          <div role="tablist" className="spelbok-flikar">
            <button role="tab" aria-selected={flik === 'anteckningar'} onClick={() => setFlik('anteckningar')}>✏️ Anteckningar</button>
            <button role="tab" aria-selected={flik === 'misstankar'} onClick={() => setFlik('misstankar')}>🕵️ Misstankar</button>
          </div>
          {flik === 'anteckningar' ? (
            <label>
              <small>Bara i din telefon</small>
              <textarea aria-label="Mina anteckningar" value={text} rows={6} placeholder="Skriv ledtrådar här"
                onChange={event => { setText(event.target.value); bok.skriv(event.target.value) }} />
            </label>
          ) : (
            <div className="misstankar">
              <small>Bara i din telefon. Det är din egen bedömning.</small>
              {names.map((namn, plats) => {
                const profil = profiles.find(p => p.seat === plats)
                return (
                  <div key={plats} role="group" aria-label={namn} className="misstankar-rad">
                    {profil && <span className="misstankar-bild"><ElfPortrait id={profil.id} face={profil.face} photo={profil.photo} /></span>}
                    <span className="misstankar-namn">{namn}</span>
                    <span className="misstankar-nivaer">
                      {NIVAER.map(nivå => (
                        <button key={nivå.varde} aria-label={nivå.namn} aria-pressed={niva[plats] === nivå.varde}
                          onClick={() => satt(plats, nivå.varde)}>{nivå.symbol}</button>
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
