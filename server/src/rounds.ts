// Redo inför varje runda (#1075): efter en runda väntar nästa tills alla har tryckt Redo. Rundan är då redan
// uppsatt, men ingen klocka går: tiderna flyttas fram med väntan när den släpps.
import type { Game, RoundContext } from './engine.js'
import { ROUNDS as BET_ROUNDS } from './bet.js'
import { ROUNDS as PARCEL_ROUNDS } from './parcel.js'
import { ROUNDS as SKATING_ROUNDS } from './skating.js'
import { sortingView } from './sorting.js'

/** `at` är när väntan började. */
export type Between = { round: number, rounds: number, at: number }

/** Turer i en match Rita-gissa (drawingMatch.ts). */
const DRAWING_TURNS = 6

// Det pågående minispelets runda. `order` växer för varje ny runda, även in i Rita-gissas utslag.
function roundOf(game: Game): { key: string, order: number, round: number, rounds: number } | undefined {
  const step = (key: string, round: number, rounds: number, order = round) => ({ key, order, round, rounds })
  const { series, minigame, bet, sorting, parcel, skating, drawingMatch: match } = game
  if (skating) return skating.finished ? undefined : step('skating', skating.round, SKATING_ROUNDS)
  if (parcel) return parcel.stage === 'done' ? undefined : step('parcel', parcel.round, PARCEL_ROUNDS)
  if (bet) return bet.finished ? undefined : step('bet', BET_ROUNDS - bet.queue.length + 1, BET_ROUNDS)
  if (sorting) return sorting.finished ? undefined
    : step('sorting', sorting.round, sortingView(game, sorting, undefined, 0).rounds ?? sorting.round)
  if (match) {
    const turns = match.playoff?.length ?? DRAWING_TURNS
    return match.result ? undefined : step('drawing', match.turn + 1, turns, (match.playoff ? DRAWING_TURNS : 0) + match.turn + 1)
  }
  if (series && !series.done && minigame) return step('charades', series.index + 1, series.turns)
}

/** Ställer spelet i väntan om kommandot förde minispelet till en ny runda. */
export function holdRound(before: Game, after: Game, context?: RoundContext): Game {
  if (!context || after.between) return after
  const next = roundOf(after)
  if (!next) return after
  const previous = before.phase === after.phase ? roundOf(before) : undefined
  // I skridskoåkningen ställer åkarna upp sig även före det första heatet.
  const fresh = previous?.key === next.key ? next.order > previous.order : next.key === 'skating'
  if (!fresh) return after
  return { ...after, ready: [], overrides: undefined, between: { round: next.round, rounds: next.rounds, at: context.now } }
}

/** De som väntan gäller: alla kvarvarande, i skridskoåkningen bara de som åker. */
export function awaited(game: Game): string[] {
  const riders = game.between && game.skating ? game.skating.heats[game.skating.round - 1] : undefined
  return (riders ?? game.players).filter(p => !game.left.includes(p))
}

/** Väntan gäller tills alla berörda är redo, en majoritet vill starta ändå eller minispelet har tagit slut. */
export function stillWaiting(game: Game, context?: RoundContext): boolean {
  if (!roundOf(game)) return false
  if (!context || game.paused) return true
  const required = awaited(game)
  const ready = required.filter(p => game.ready?.includes(p) && context.online.includes(p))
  const overrides = ready.filter(p => game.overrides?.includes(p))
  return ready.length < required.length && game.players.length - game.left.length >= 2 && overrides.length * 2 <= required.length
}

/** Rundan börjar nu. */
export function releaseRound(game: Game, now: number): Game {
  const { between, ...rest } = game
  if (!between) return game
  const waited = now - between.at
  const { minigame, sorting, parcel, skating, reaction, drawing } = rest
  return {
    ...rest, ready: undefined, overrides: undefined,
    ...minigame && !minigame.finished && { minigame: { ...minigame, deadline: minigame.deadline + waited } },
    ...sorting && { sorting: { ...sorting, countdown: sorting.countdown + waited, start: sorting.start + waited } },
    ...parcel && { parcel: { ...parcel, since: parcel.since + waited, bangAt: parcel.bangAt + waited } },
    ...skating && { skating: { ...skating, start: skating.start + waited } },
    ...reaction && { reaction: { ...reaction, start: reaction.start + waited } },
    ...drawing?.deadline !== undefined && { drawing: { ...drawing, deadline: drawing.deadline + waited } }
  }
}
