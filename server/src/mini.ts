// Läge B (#816): bara minispel. Ingen berättelse, ingen auktion och inga ledtrådar. TV:n väljer spel ur menyn, och efter
// resultatlistan kommer menyn igen. Poängen räknas inom varje minispel.
import type { Game, RoundContext } from './engine.js'
import { MIN_PLAYERS } from './limits.js'
import { startPicked, type Picked } from './playOrder.js'
import { startRace } from './race.js'
import { startSkating } from './skating.js'
import { startWyr } from './wyr.js'

export type MiniId = 'would-you-rather' | 'skridskor' | 'skridskolopp' | Picked

/** Startpengarna i varje minispel (#1021), så att det går att satsa direkt. Bara i läge B. */
export const START_COINS = 100

/** En ruta per byggt minispel, med minsta antalet spelare. */
export const MENU: { id: MiniId, players: number }[] = ([
  'would-you-rather', 'julcharader', 'gissa-tiden', 'sorteringskampen', 'ballongtavling', 'reaktionsfoto',
  'saker-pa-det-muntligt', 'bokstavsgroten', 'rita-gissa', 'skridskor', 'skridskolopp', 'paketet'
] as const).map(id => ({ id, players: MIN_PLAYERS }))

/** Spelet är slut eller valet ångrat. Frasen i förra charaden ligger kvar i spelet, så att den inte upprepas. */
export function toMenu(game: Game): Game {
  return { ...game, menu: true, pick: undefined, done: [], ready: undefined, overrides: undefined, summary: undefined, wait: undefined,
    pointing: undefined, series: undefined, short: undefined, actors: undefined, second: undefined, timing: undefined, sorting: undefined, reaction: undefined, bet: undefined, letters: undefined, parcel: undefined,
    skating: undefined, race: undefined, quip: undefined, nudge: undefined,
    drawing: undefined, drawingMatch: undefined, wyr: undefined, earned: undefined }
}

// De här ger var och en ett tillfälle per varv. De spelas två varv, så att alla får köra två gånger (#1288).
// Bokstavsgröten och Paketet är undantagna (ägaren 2026-12-30). Reaktionsfoto och Would you rather har egna omgångar,
// och Julcharader, Rita-gissa och Säker på det? räknar sina turer efter antalet spelare.
const TWICE: MiniId[] = ['gissa-tiden', 'sorteringskampen', 'ballongtavling', 'skridskolopp']

/** Hinderåkningen har sex heat: är man många åker var och en bara en gång per varv. */
export const skatesOnce = (players: number) => players >= 12

/** Efter första varvet: samma spel en gång till, med poängen kvar. Inget resultat när det ska tillbaka till menyn. */
export function playAgain(game: Game): Game | undefined {
  const { pick } = game
  if (!pick || game.second || game.short) return
  const again = TWICE.includes(pick) || pick === 'skridskor' && skatesOnce(new Set(game.skating?.heats.flat()).size)
  if (!again) return
  return { ...toMenu(game), menu: undefined, pick, phase: nextPhase(game), earned: game.earned, second: true, ready: [] }
}

// Fasen stegas, så att ett sent tryck från förra spelet inte räknas i det nya.
const nextPhase = (game: Game) => `round-${(Number(game.phase.slice(6)) - 1) % 9 + 2}` as Game['phase']

/** Ett val i menyn. Alla spel börjar med presentationen där alla trycker Redo (#1132). */
export function pickMinigame(game: Game, id: MiniId, context: RoundContext): Game | undefined {
  const present = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  const chosen = MENU.find(item => item.id === id)
  if (game.mode !== 'mini' || !game.menu || game.paused || !chosen || present.length < chosen.players) return
  const phase = nextPhase(game)
  const coins = Object.fromEntries(game.players.filter(p => !game.left.includes(p)).map(p => [p, START_COINS]))
  // Den som har lämnat får samma saldo som de andra om hen kommer tillbaka (#1306).
  const away = game.away && Object.fromEntries(Object.entries(game.away).map(([player, kept]) => [player, { ...kept, coins: START_COINS }]))
  const next: Game = { ...game, menu: undefined, phase, coins, ...away && { away }, earned: undefined, done: [] }
  return { ...next, pick: id, ready: [] }
}

/** När alla är redo. Går spelet inte att starta kommer menyn tillbaka. */
export function startMini(game: Game, context: RoundContext): Game {
  if (game.pick === 'would-you-rather') {
    const wyr = startWyr(game.players.filter(p => !game.left.includes(p) && context.online.includes(p)), game.lastQuestionIds)
    return { ...game, ready: undefined, overrides: undefined, wyr, lastQuestionIds: wyr.questionIds }
  }
  // Skridskoåkningen (#1016) finns bara här: spelordningen i Hela spelet är oförändrad.
  // Skridskoloppet (#1107) likaså.
  const started = game.pick === 'skridskor' ? startSkating(game, context) : game.pick === 'skridskolopp' ? startRace(game, context)
    : startPicked(game, game.pick as Picked, context)
  return started ?? toMenu(game)
}
