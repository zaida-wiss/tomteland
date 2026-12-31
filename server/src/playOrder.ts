import { randomInt } from 'node:crypto'
import { startCharades } from './charades.js'
import { startBet } from './bet.js'
import { startMatch } from './drawingMatch.js'
import type { Game, RoundContext } from './engine.js'
import { startLettersGame } from './letters.js'
import { startParcelGame } from './parcel.js'
import { startRace } from './race.js'
import { startReactionGame } from './reaction.js'
import { startSorting } from './sorting.js'
import { startTiming } from './timing.js'
import { drawingOptions } from './turns.js'

// Spelordningen (#1231): varje plats har sitt eget minispel. Platsernas ordning lottas, och Would you rather på torget är
// alltid först. Reglerna står i docs/specs/SPELORDNING_SPEC.md. Ordningen är hemlig och lämnar aldrig servern.
export const PLACE_MINIGAME = {
  'gamla biblioteket': 'bokstavsgroten',
  skogsstigen: 'saker-pa-det-muntligt',
  verkstaden: 'sorteringskampen',
  'frusna sjön': 'skridskolopp',
  kyrkan: 'reaktionsfoto',
  bastun: 'gissa-tiden',
  pepparkaksbageriet: 'ballongtavling',
  stallet: 'julcharader',
  julpostkontoret: 'paketet'
} as const
/** Spelen i Hela spelet, i platslistans ordning. */
export const MINIGAMES: readonly Minigame[] = Object.values(PLACE_MINIGAME)
// Rita-gissa och Säker på det? Fysiskt har ingen plats. Spel som sparades före #1231 kan ha dem i ordningen.
export type Minigame = typeof PLACE_MINIGAME[keyof typeof PLACE_MINIGAME] | 'rita-gissa' | 'saker-pa-det-fysiskt'
/** Det som går att välja i menyn. */
export type Picked = Exclude<Minigame, 'saker-pa-det-fysiskt'>

type Start = (game: Game, context: RoundContext) => Game | undefined
type Built = Partial<Record<Minigame, Start>>

const charades: Start = (game, context) => startCharades(game, context)

// Rita-gissa startar av sig själv som lagspel (#505). Spel var för sig, för två eller tre, är inte byggt än.
const drawing: Start = (game, context) => {
  const players = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (players.length < 2) return
  const state = startMatch(players, game.drawingWords ?? [], game.left, context, drawingOptions(game))
  return state && { ...game, ready: undefined, overrides: undefined, wait: undefined,
    drawing: state.turns, drawingMatch: state.match, drawingWords: state.used }
}

/** Minispelen som går att spela på sin plats. Lägg till en rad när ett minispel är klart; ordningen påverkas inte. */
const BUILT: Built = {
  julcharader: charades,
  'gissa-tiden': startTiming,
  sorteringskampen: (game, context) => startSorting(game, context),
  ballongtavling: (game, context) => startSorting(game, context, 'balloons'),
  reaktionsfoto: startReactionGame,
  'saker-pa-det-muntligt': startBet,
  'bokstavsgroten': startLettersGame,
  'rita-gissa': drawing,
  paketet: startParcelGame,
  skridskolopp: startRace
}
// Säker på det? Fysiskt är inte byggt och spelas aldrig, så det behöver ingen förklaring.
const ABOUT: Record<Picked | 'skridskor' | 'would-you-rather', string> = {
  'would-you-rather': 'Would you rather. Välj på mobilen vad du helst skulle göra, och gissa vad de flesta väljer.',
  skridskolopp: 'Sträck ut ena handen och andra benet, och byt, för dubbel fart. Stå inte för länge åt ett håll. Följ stegen på mobilen.',
  skridskor: 'Åk skridskor med kroppen. Ta bort saker från golvet, och följ stegen på mobilen.',
  julcharader: 'En nisse visar en julfras utan ord. Ni andra väljer rätt bildkort i mobilen.',
  'gissa-tiden': 'Stoppa din tid på mobilen när du tror att två minuter har gått.',
  sorteringskampen: 'Sortera era egna bollar. Stoppa din tid på mobilen när du är klar.',
  ballongtavling: 'Flytta muggarna med en ballong. Stoppa din tid på mobilen när du är klar.',
  reaktionsfoto: 'Ni får en mening. Ta en bild av er reaktion med mobilen.',
  'saker-pa-det-muntligt': 'Säker på det? En i taget får en muntlig utmaning på tid.',
  bokstavsgroten: 'Flytta bokstäverna på mobilen tills det blir ett julord.',
  'rita-gissa': 'En i laget ritar på mobilen och laget gissar högt.',
  paketet: 'Skicka paketet vidare innan det smäller. Du får en tomtepeng i sekunden medan du håller det.'
}

/** Minispelet på varje plats, i platsernas ordning. */
export const orderFor = (places: string[]): Minigame[] => places.map(place => PLACE_MINIGAME[place as keyof typeof PLACE_MINIGAME])

/** Platserna på plats 2–10 (#1116), i lottad ordning. Tar bara listan, aldrig lösningen. */
export function drawPlaces(places: string[], draw: (size: number) => number = randomInt): string[] {
  const left = [...places]
  return places.map(() => left.splice(draw(left.length), 1)[0]!)
}

/** Saknas i spel som sparades innan ordningen fanns. */
export function minigameAt(game: Game): Minigame | undefined {
  return game.phase.startsWith('round-') ? game.order?.[Number(game.phase.slice(6)) - 2] : undefined
}

// Utan inkopplingen (testläget) spelas julcharader på alla platser.
const built = (game: Game): Built => game.wired ? BUILT : { julcharader: charades }

/** Förklaringen i förberedelsen. Bara den aktuella platsens spel, aldrig kommande. */
export function aboutMinigame(game: Game, present: number): string {
  return ABOUT[(game.pick ?? (game.phase === 'intro' ? 'would-you-rather' : playedAt(game, present))) as keyof typeof ABOUT]
}

/** Det valda spelet i läge B (#816), utan spelordning. Inget resultat när det inte går att starta. */
export function startPicked(game: Game, id: Picked, context: RoundContext): Game | undefined {
  const started = BUILT[id]?.(game, context)
  if (!started) return
  // Julcharader med för få kvar ger inget spel.
  if (id === 'julcharader') return started.minigame && !started.minigame.finished ? started : undefined
  return { ...started, minigame: undefined, series: undefined }
}

export const playsCharades = (game: Game, present: number) => (game.pick ?? playedAt(game, present)) === 'julcharader'

// De här kräver två: annars får platsen ett annat spel.
const PAIRS: Minigame[] = ['rita-gissa', 'skridskolopp', 'paketet']
const playable = (id: Minigame, present: number) => !!BUILT[id] && !(present < 2 && PAIRS.includes(id))

// Julcharader spelas bara på sin egen plats (#902). En plats vars minispel inte går att spela får ett annat byggt
// spel: det som förekommer minst, och inte samma som på platsen före eller efter. Lotten om ordningen avgör vilket,
// så att svaret är detsamma före spelet, efter en återanslutning och efter en omstart.
function schedule(order: Minigame[], present: number): Minigame[] {
  const others = MINIGAMES.filter(id => id !== 'julcharader' && playable(id, present))
  const plan: (Minigame | undefined)[] = order.map(id => playable(id, present) ? id : undefined)
  const uses = (id: Minigame) => plan.filter(other => other === id).length
  for (const place of plan.keys()) {
    if (plan[place]) continue
    const later = [...order.slice(place + 1), ...order.slice(0, place), ...others]
    plan[place] = later.filter(id => others.includes(id) && id !== plan[place - 1] && id !== plan[place + 1])
      .reduce((best, id) => uses(id) < uses(best) ? id : best)
  }
  return plan as Minigame[]
}

// Det som faktiskt kommer att spelas. Spel som sparades innan ordningen fanns spelar julcharader.
function playedAt(game: Game, present: number): Minigame {
  if (!game.wired || !minigameAt(game)) return 'julcharader'
  const place = Number(game.phase.slice(6)) - 2
  const plan = schedule(game.order!, present)
  const planned = plan[place]!
  // Ändrat antal spelare kan ge platsen samma minispel som det nyss spelade (#916). Då tas ett annat.
  if (game.lastPlayed?.phase !== `round-${place + 1}` || game.lastPlayed.id !== planned) return planned
  return MINIGAMES.find(id => id !== 'julcharader' && id !== planned && id !== plan[place + 1] && playable(id, present))!
}

/** Minispelet efter en final utan rätt svar (#312): aldrig julcharader, och inte samma som på sista platsen. */
export function drawExtra(game: Game, present: number, draw: (size: number) => number = randomInt): Minigame {
  const last = game.order && schedule(game.order, present)[8]
  const choices = MINIGAMES.filter(id => id !== 'julcharader' && id !== last && playable(id, present))
  return choices[draw(choices.length)]!
}

/** Startar platsens minispel. */
export function startMinigame(game: Game, context: RoundContext, start = built(game)): Game {
  const present = game.players.filter(p => !game.left.includes(p) && context.online.includes(p)).length
  const id = game.wired ? playedAt(game, present) : minigameAt(game)
  const other = id && id !== 'julcharader' ? start[id]?.(game, context) : undefined
  // En julcharad från platsen innan får inte ligga kvar och synas bredvid det nya minispelet.
  const lastPlayed = id && { phase: game.phase, id: other ? id : 'julcharader' as const }
  if (other) return { ...other, lastPlayed, minigame: undefined, series: undefined }
  return { ...charades(game, context) ?? { ...game, minigame: undefined }, lastPlayed }
}
