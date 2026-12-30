// Vad en hörd ledtråd gör med telefonens egen bok (#1215, #949). Allt stannar i telefonen.
import type { GameView } from '@tomteland/shared'
import { misstankar, type Kategori } from './misstankar'
import { punkta, spelbok, type Lager } from './spelbokslager'

type Ledtrad = NonNullable<GameView['clues']>[number]

// De ledtrådar som inte redan har hanterats. Texten ingår i nyckeln, så att ett nytt spel i samma rum räknas som nytt.
function nya(lager: Lager, nyckel: string, ledtradar: Ledtrad[]) {
  let klara: string[] = []
  try {
    const sparat: unknown = JSON.parse(lager.getItem(nyckel) ?? '[]')
    if (Array.isArray(sparat)) klara = sparat as string[]
  } catch { /* Ett fel i lagret får inte stoppa spelet. */ }
  const namn = (ledtrad: Ledtrad) => `${ledtrad.id}:${ledtrad.text}`
  const kvar = ledtradar.filter(ledtrad => !klara.includes(namn(ledtrad)))
  return { kvar, spara: () => { try { lager.setItem(nyckel, JSON.stringify([...klara, ...kvar.map(namn)])) } catch { /* Se ovan. */ } } }
}

/** Lägger nya ledtrådar som egna punkter i anteckningarna. Ger den nya texten, om något kom till. */
export function antecknaLedtradar(lager: Lager, rum: string, ledtradar: Ledtrad[]): string | undefined {
  const { kvar, spara } = nya(lager, 'tomteland:noterade:' + rum, ledtradar)
  if (!kvar.length) return
  const bok = spelbok(lager, rum)
  const text = punkta([bok.las(), ...kvar.map(ledtrad => ledtrad.text)].filter(Boolean).join('\n'))
  bok.skriv(text)
  spara()
  return text
}

/**
 * Sätter det som ledtrådarna utesluter till grad 0, en gång per ledtråd, så att barnet kan ändra efteråt.
 * `listor` är värdena i samma ordning som spelbokens rader. Ger true om något ändrades.
 */
export function graUtUteslutna(lager: Lager, rum: string, ledtradar: Ledtrad[], listor: Record<Kategori, string[]>): boolean {
  if (Object.values(listor).some(lista => !lista.length)) return false
  const { kvar, spara } = nya(lager, 'tomteland:utgraade:' + rum, ledtradar)
  if (!kvar.length) return false
  const bok = misstankar(lager, rum)
  for (const { out } of kvar) {
    for (const [kategori, varden] of Object.entries(out) as [Kategori, string[]][]) {
      for (const varde of varden) bok.satt(listor[kategori].indexOf(varde), 0, kategori)
    }
  }
  spara()
  return true
}

/**
 * Allt som händer när spelaren har fått ledtrådar: de antecknas alltid. Bara för barn ändras misstankegraderna (#949).
 * Vuxna sätter dem själva (#1303).
 */
export function taEmotLedtradar(lager: Lager, rum: string, ledtradar: Ledtrad[], barn: boolean, listor: Record<Kategori, string[]>) {
  return { text: antecknaLedtradar(lager, rum, ledtradar), gratt: barn && graUtUteslutna(lager, rum, ledtradar, listor) }
}
