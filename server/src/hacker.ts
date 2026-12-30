// Hacker (#362): den valda spelarens tomtepengar på minispelet ger hackern dubbelt så mycket, och hackern står över.
// Reglerna står i docs/specs/FORDELAR_SPEC.md.
import type { Game, RoundContext } from './engine.js'
import { MIN_PLAYERS } from './limits.js'

export const hacking = (game: Game, player: string) => !!game.hacks?.[player]

/** Varför spelaren inte kan hacka just nu. */
export function noHack(game: Game, player: string): 'done' | 'pointed' | 'few' | undefined {
  if (hacking(game, player)) return 'done'
  // Den utpekade har en uppgift och kan inte stå över den.
  if (game.pointing?.target === player) return 'pointed'
  const playing = game.players.filter(p => p !== player && !game.left.includes(p) && !hacking(game, p))
  return playing.length < MIN_PLAYERS ? 'few' : undefined
}

/** Minispelet blev inte av för hackaren: fördelen kommer tillbaka. */
export function refundHacks(game: Game): Game {
  if (!game.hacks) return game
  const advantages = { ...game.advantages }
  for (const [player, { advantage }] of Object.entries(game.hacks)) advantages[player] = [...advantages[player] ?? [], advantage]
  return { ...game, advantages, hacks: undefined, used: game.used?.filter(used => used.kind !== 'hacker' || !hacking(game, used.player)) }
}

/** Startar minispelet utan hackarna. Blir de andra för få spelar alla, och fördelen kommer tillbaka. */
export function startWithoutHackers(game: Game, context: RoundContext, start: (game: Game, context: RoundContext) => Game): Game {
  if (!game.hacks) return start(game, context)
  const online = context.online.filter(p => !hacking(game, p))
  const playing = game.players.filter(p => !game.left.includes(p) && online.includes(p))
  return playing.length < MIN_PLAYERS ? start(refundHacks(game), context) : start(game, { ...context, online })
}

/** Betalar en gång, när minispelet är slut och utfallet visas. */
export function payHacks(before: Game, after: Game): Game {
  if (!after.hacks || before.summary === 'outcome' || after.summary !== 'outcome') return after
  const coins = { ...after.coins }
  const earned = { ...after.earned }
  for (const [player, { target }] of Object.entries(after.hacks)) {
    const amount = after.left.includes(target) ? 0 : 2 * (after.earned?.[target] ?? 0)
    if (!amount || after.left.includes(player)) continue
    coins[player] = (coins[player] ?? 0) + amount
    earned[player] = (earned[player] ?? 0) + amount
  }
  return { ...after, coins, earned, hacks: undefined }
}
