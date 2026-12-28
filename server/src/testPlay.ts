// För tester av annat än väntan inför nästa runda (#1075, prövas i rounds.test.ts): alla trycker Redo på en gång.
import * as engine from './engine.js'
import { releaseRound } from './rounds.js'

export const play: typeof engine.play = (game, command, context) => {
  const next = engine.play(game, command, context)
  return next?.between && context ? releaseRound(next, context.now) : next
}

// Säker på det? (#1095): alla som tittade röstar som klockan visade, så att utmaningen avgörs.
export function confirmVote(game: engine.Game, now: number, players: string[]): engine.Game {
  const cleared = !!game.bet!.attempt!.cleared
  return players.reduce((next, player) => engine.play(next, { type: 'vote', phase: next.phase, player, cleared }, { now, online: players, child: [] }) ?? next, game)
}
