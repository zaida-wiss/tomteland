// Läsljuden i Bokstavsgröten (#1222): hur bokstaven låter, inte vad den heter. Sedan 2026-12-30 (#1236)
// är de ägarens egna inspelningar. c har båda sina ljud, k och s. Röstskriptet skapar dem aldrig.
export const LJUD = Object.fromEntries([...'abcdefghijklmnopqrstuvwxyzåäö'].map(bokstav => [bokstav, { inspelad: true }]))

const FILNAMN = { å: 'aa', ä: 'ae', ö: 'oe' }
export const klippId = bokstav => `ljud-${FILNAMN[bokstav] ?? bokstav}`

/** Id → det som klippet lästes in från, för voice.mjs. */
export const ljudKlipp = () => Object.fromEntries(Object.keys(LJUD)
  .map(bokstav => [klippId(bokstav), 'inspelad av ägaren 2026-12-30']))
