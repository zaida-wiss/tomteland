// För tester av annat än väntan inför nästa runda (#1075, prövas i rounds.test.ts): alla trycker Redo på en gång.
import * as engine from './engine.js'
import { releaseRound } from './rounds.js'

export const play: typeof engine.play = (game, command, context) => {
  const next = engine.play(game, command, context)
  return next?.between && context ? releaseRound(next, context.now) : next
}
