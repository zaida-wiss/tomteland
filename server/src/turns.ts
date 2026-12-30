// Alla får vara med (#1288): i varje minispel gör var och en momentet, i Bara minispel minst två gånger.
// Den som styr TV:n kan välja ett kortare spel. Då går de som inte fick köra först nästa gång.
import type { Game } from './engine.js'

/** Så många gånger var och en minst gör momentet. */
export const wanted = (game: Game) => game.mode === 'mini' && !game.short ? 2 : 1

/** Antal turer: minst `fewest`, och så många att den största gruppen hinner. Kortare spel har bara `fewest`. */
export const turnsFor = (game: Game, largest: number, fewest: number) => game.short ? fewest : Math.max(fewest, wanted(game) * largest)

/** De som väntar sedan förra gången först, annars oförändrad ordning. */
export const waitedFirst = (game: Game, players: string[]) => [...players].sort((a, b) => Number(!game.waited?.includes(a)) - Number(!game.waited?.includes(b)))

/** Efter ett spel: de som var med men inte fick köra minns till nästa gång. De som har kört stryks. */
export function remember(waited: string[] | undefined, players: string[], did: string[]): string[] {
  return [...new Set([...waited ?? [], ...players])].filter(player => !did.includes(player))
}

export const drawingOptions = (game: Game) => ({ times: wanted(game), short: game.short, actors: game.actors, waited: game.waited })
