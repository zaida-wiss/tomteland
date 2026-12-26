// Utvecklingsvyns platshållare (#843): ett minispel per plats, i spelets ordning. Importeras bara av utvecklingsvyn.
import texter from './stegregler.json'

const NAMN = {
  julcharader: 'Julcharader',
  sorteringskampen: 'Sorteringskampen',
  'gissa-tiden': 'Gissa tiden',
  'rita-gissa': 'Rita-gissa',
  ballongtavling: 'Ballongtävlingen',
  reaktionsfoto: 'Reaktionsfoto',
  'saker-pa-det-muntligt': 'Säker på det? Muntligt',
  'saker-pa-det-fysiskt': 'Säker på det? Fysiskt',
  bokstavsgroten: 'Bokstavsgröten'
}
type Id = keyof typeof NAMN

const ram = (id: string) => (texter as Record<string, string>)[id] ?? 'Inte byggt än. Julcharader spelas i stället.'

/** Utan lottad ordning visas minispelen i listans ordning. */
export function platshallare(order: string[]) {
  const ids = order.length ? order as Id[] : Object.keys(NAMN) as Id[]
  return ids.map((id, index) => ({ plats: index + 2, id, namn: NAMN[id], ram: ram(id) }))
}
