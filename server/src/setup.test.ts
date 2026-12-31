import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import type { MiniId } from './mini.js'

// #1288: den som styr TV:n kan före ett spel välja ett kortare spel, och vilka som ritar eller visar.
// Testgräns: play() och view().
const crowd = (count: number) => Array.from({ length: count }, (_, i) => 's' + i)

function waiting(id: MiniId, players: string[]) {
  const context = { now: 1000, online: players, wired: true }
  const started = play(newGame(), { type: 'start', players, mode: 'mini' }, context)!
  const game = play(started, { type: 'host', action: 'pick', minigame: id }, context)!
  const run = (from: Game, command: Command) => play(from, command, context)
  const tv = (from: Game) => view(from, undefined, 1000, [], players).preparation!
  const begin = (from: Game) => players.reduce((now, player) => run(now, { type: 'ready', phase: now.phase, player }) ?? now, from)
  return { game, run, tv, begin, context }
}
const short = { type: 'host', action: 'short' } as const
const actor = (seat: number) => ({ type: 'host', action: 'actor', seat }) as const

describe('kortare spel', () => {
  it('erbjuds bara TV:n, och bara när det blir långt', () => {
    const players = crowd(8)
    const { game, tv } = waiting('julcharader', players)
    expect(tv(game).short).toBe(false)
    expect(view(game, 's0', 1000, [], players).preparation).not.toHaveProperty('short')
    expect(view(game, 's0', 1000, [], players).preparation).not.toHaveProperty('actors')
    const few = waiting('julcharader', crowd(3))
    expect(few.tv(few.game)).not.toHaveProperty('short')
  })

  it('är inte förvalt, och kortar julcharaderna till sex turer när det väljs', () => {
    const { game, run, tv, begin } = waiting('julcharader', crowd(8))
    expect(begin(game).series!.turns).toBe(16)
    const chosen = run(game, short)!
    expect(tv(chosen).short).toBe(true)
    expect(begin(chosen).series!.turns).toBe(6)
    expect(tv(run(chosen, short)!).short).toBe(false)
  })

  it('spelar ett spel bara ett varv, och går sedan till menyn', () => {
    const players = crowd(4)
    const { game, run, begin, context } = waiting('gissa-tiden', players)
    let playing = begin(run(game, short)!)
    for (let i = 0; i < 10 && !playing.menu && !playing.second; i++) {
      const at = { ...context, now: 1000 + (i + 1) * 500000 }
      playing = play(playing, { type: 'timeout' }, at) ?? play(playing, { type: 'host', action: 'skip' }, at) ?? playing
    }
    expect(playing.second).toBeUndefined()
    expect(playing.menu).toBe(true)
    expect(playing.short).toBeUndefined()
  })
})

describe('vilka som ritar eller visar', () => {
  it('är alla tills någon väljs bort', () => {
    const { game, run, tv } = waiting('julcharader', crowd(4))
    expect(tv(game).actors).toEqual([1, 2, 3, 4].map(seat => ({ seat, on: true })))
    const without = run(game, actor(2))!
    expect(tv(without).actors!.map(each => each.on)).toEqual([true, false, true, true])
    expect(run(without, actor(2))!.actors).toBeUndefined()
  })

  it('bara de valda visar, och de andra gissar', () => {
    const { game, run, begin } = waiting('julcharader', crowd(4))
    const playing = begin([3, 4].reduce((now, seat) => run(now, actor(seat))!, game))
    expect(playing.series!.players).toHaveLength(4)
    expect(['s0', 's1']).toContain(playing.minigame!.actor)
  })

  it('bara de valda ritar', () => {
    const { game, run, begin } = waiting('rita-gissa', crowd(4))
    const playing = begin([2, 3, 4].reduce((now, seat) => run(now, actor(seat))!, game))
    expect(playing.drawing!.map(turn => turn.drawer)).toEqual(['s0'])
  })

  it('minst en måste vara kvar, och andra spel har inget val', () => {
    const { game, run } = waiting('julcharader', crowd(2))
    const one = run(game, actor(1))!
    expect(run(one, actor(2))).toBeUndefined()
    expect(run(one, actor(9))).toBeUndefined()
    const other = waiting('gissa-tiden', crowd(4))
    expect(other.tv(other.game)).not.toHaveProperty('actors')
    expect(other.run(other.game, actor(1))).toBeUndefined()
  })
})
