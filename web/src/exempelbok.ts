import type { spelbok } from './spelbokslager'

const EXEMPEL = `Kakburken var tom redan före frukost.
Någon i gröna vantar sprang mot stallet.
Bagaren säger sig ha sovit – men ugnen var varm.
Fråga vem som har nyckeln till verkstaden!`

// Utvecklingsvyns telefoner får en ifylld bok, så att den går att titta på (#268).
export function exempelbok(bok: ReturnType<typeof spelbok>, iUtvecklingsvyn: boolean) {
  if (iUtvecklingsvyn && !bok.las()) bok.skriv(EXEMPEL)
}
