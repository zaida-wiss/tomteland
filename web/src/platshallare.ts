// Utvecklingsvyns platshållare (#843): ett minispel per plats, i spelets ordning. Importeras bara av utvecklingsvyn.
import texter from './stegregler.json'

// Listan står i platsernas ordning (#1231).
const NAMN = {
  bokstavsgroten: 'Bokstavsgröten',
  'saker-pa-det-muntligt': 'Säker på det? Muntligt',
  sorteringskampen: 'Sorteringskampen',
  skridskolopp: 'Skridskolopp',
  reaktionsfoto: 'Reaktionsfoto',
  'gissa-tiden': 'Gissa tiden',
  ballongtavling: 'Ballongtävlingen',
  julcharader: 'Julcharader',
  paketet: 'Paketet som sprängs'
}
type Id = keyof typeof NAMN

const ram = (id: string) => (texter as Record<string, string>)[id] ?? 'Inte byggt än. Julcharader spelas i stället.'

/** Utan lottad ordning visas minispelen i listans ordning. */
export function platshallare(order: string[]) {
  const ids = order.length ? order as Id[] : Object.keys(NAMN) as Id[]
  return ids.map((id, index) => ({ plats: index + 2, id, namn: NAMN[id], ram: ram(id) }))
}
