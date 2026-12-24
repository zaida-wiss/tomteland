export type Val = { culprit?: number, item?: string, place?: string, motive?: string }

export function nisseName(seat: number, names?: string[]) {
  return names?.[seat - 1] ?? `Nisse ${seat}`
}

export function resultText(result: { seat: number, correct: number }, names?: string[]) {
  return `${nisseName(result.seat, names)} gissade fel: ${result.correct} av 4 rätt`
}

export function complete(val: Val) {
  return val.culprit !== undefined && !!val.item && !!val.place && !!val.motive
}

export function winnerText(winner: number, names?: string[]) {
  return `${nisseName(winner, names)} löste mysteriet!`
}

export function tiebreakText(tied: number[], names?: string[]) {
  const all = tied.map(seat => nisseName(seat, names))
  return `Lika! ${all.slice(0, -1).join(', ')} och ${all.at(-1)} löste mysteriet. Ett utslag avgör.`
}
