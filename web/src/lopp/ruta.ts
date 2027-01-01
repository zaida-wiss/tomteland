// Rutan på kameraskärmen (#1401): från spelarens knän till bröstet, och så bred att händer och fötter räknas när de är utanför.
// Man hoppar upp i den med fötterna och duckar ner i den med huvudet. Allt är andelar av bilden.

/** Så högt över golvet axlarna, bröstet och knäna sitter, som del av kroppslängden. */
const SHOULDERS = .82
const CHEST = .72
const KNEES = .28
/** Sidorna mäts vid armbågen, drygt halvvägs ut på en arm. Armspannet är ungefär lika långt som kroppen. */
const ELBOW = .55 / 2
/** Plats för texten över och under, och för händerna vid sidorna. */
const ROOM = .08
const ASIDE = .03
const LEAST = .2

type Lines = { from: number, arm: number, shoulders: number, floor: number }

/** `ratio`: bildens bredd genom höjd. `floor` är 1 när fötterna inte syns, och då räknas kroppslängden ut från armarna. */
export function ruta(lines: Lines = { from: .5, arm: .22, shoulders: .4, floor: 1 }, ratio: number) {
  const { from, arm, shoulders, floor } = lines
  const tall = floor < 1 ? (floor - shoulders) / SHOULDERS : arm * ratio / ELBOW
  const top = Math.min(1 - ROOM - LEAST, Math.max(ROOM, shoulders + (SHOULDERS - CHEST) * tall))
  const bottom = Math.min(1 - ROOM, Math.max(top + LEAST, shoulders + (SHOULDERS - KNEES) * tall))
  return { top, bottom, from, half: Math.min(arm, from - ASIDE, 1 - ASIDE - from) }
}
