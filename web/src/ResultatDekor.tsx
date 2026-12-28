// Tavlans julpynt (#1103): ägarens egna bilder i web/public/resultat/. Bara prydnad: skärmläsare hoppar över dem.
const Bild = ({ namn, klass }: { namn: string, klass: string }) => <img className={klass} src={`/resultat/${namn}.webp`} alt="" />

/** Rosett, klocka och gran överst på tavlan. */
export const Krans = () => <Bild namn="krans" klass="resultat-krans" />
/** Lagerkvist, på båda sidor om rubriken (den högra speglas). */
export const Lager = () => <Bild namn="lager" klass="resultat-lager" />
/** Avdelaren med stjärna under rubriken. */
export const Avdelare = () => <Bild namn="avdelare" klass="resultat-avdelare" />
const MEDALJER = ['guld', 'silver', 'brons']

/** Guld, silver och brons för plats 1–3, bara siffran för övriga. Siffran är text och läses upp. */
export function Medalj({ place }: { place: number }) {
  const medalj = MEDALJER[place - 1]
  return (
    <span className="medalj">
      {medalj && <Bild namn={medalj} klass="medalj-bild" />}
      <b>{place}</b>
    </span>
  )
}

export function Klocka() {
  return <svg className="resultat-klocka" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="8" cy="8" r="6.5" /><path d="M8 4v4l3 2" /></svg>
}
