// För tester av annat än väntan inför nästa runda (#1075, prövas i rounds.test.ts): alla trycker Redo på en gång.
import * as engine from './engine.js'
import { releaseRound } from './rounds.js'

// En vuxens klocka i Säker på det? går igång av sig själv (#1262, prövas i clock-start.test.ts). I andra tester
// betyder `begin` för en vuxen på tur att den gör det vid den tidpunkten.
const adultStart = (game: engine.Game, player: string, context: Parameters<typeof engine.play>[2]) =>
  !!context && !game.paused && game.bet?.stage === 'ready' && game.bet.queue[0] === player && !game.bet.children.includes(player)

export const play: typeof engine.play = (game, command, context) => {
  if (command.type === 'begin' && adultStart(game, command.player, context))
    return engine.play({ ...game, bet: { ...game.bet!, until: context!.now } }, { type: 'timeout' }, context)
  const next = engine.play(game, command, context)
  return next?.between && context ? releaseRound(next, context.now) : next
}

// Säker på det? (#1095): alla som tittade röstar som klockan visade, så att utmaningen avgörs.
export function confirmVote(game: engine.Game, now: number, players: string[]): engine.Game {
  const cleared = !!game.bet!.attempt!.cleared
  return players.reduce((next, player) => engine.play(next, { type: 'vote', phase: next.phase, player, cleared }, { now, online: players, child: [] }) ?? next, game)
}
