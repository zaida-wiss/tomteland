// Barnets stöd i Bokstavsgröten: läsljudet (#1222) och munbilden (#1246) för en bokstav, och en liten bild på ett klarat ord (#1225).
import { duckWhile } from './julmusik'

const FILNAMN: Record<string, string> = { å: 'aa', ä: 'ae', ö: 'oe' }
const filnamn = (bokstav: string) => FILNAMN[bokstav] ?? bokstav
export const ljudId = (bokstav: string) => `ljud-${filnamn(bokstav)}`
/** Hur munnen formas (#1246): en bild per bokstav i web/public/mun. */
export const munbild = (bokstav: string) => `/mun/${filnamn(bokstav)}.webp`

let spelar: HTMLAudioElement | undefined

/** Ett ljud i taget: trycker man på nästa bokstav tystnar den förra. */
export function spelaLjud(bokstav: string) {
  spelar?.pause()
  spelar = new Audio(`/audio/${ljudId(bokstav)}.mp3`)
  spelar.volume = 0.4
  duckWhile(spelar)
  void spelar.play().catch(() => {})
}

// Barnorden med bild, ur Rita-gissas bilder (web/public/rita/<id>.webp). Ord utan bild står i specen.
export const ORDBILDER: Record<string, string> = {
  is: 'jul-81', te: 'vardag-104', snö: 'jul-71', jul: 'jul-10', ren: 'jul-5', ugn: 'vardag-108', hus: 'vardag-66',
  gran: 'jul-97', ljus: 'jul-58', kaka: 'jul-28', säck: 'jul-3', bock: 'jul-20', korv: 'vardag-56',
  tomte: 'jul-1', nisse: 'jul-7', paket: 'jul-16', klapp: 'jul-16', lucia: 'jul-52', godis: 'vardag-63',
  skida: 'jul-87', släde: 'jul-4', pulka: 'jul-85', glögg: 'jul-50', ängel: 'jul-65', bulle: 'jul-34', skägg: 'vardag-154'
}
