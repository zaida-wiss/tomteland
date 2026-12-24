import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { MISSIONS } from './missions.js'

function run(game: Game | undefined, ...commands: Command[]) {
  for (const command of commands) {
    expect(game, JSON.stringify(command)).toBeDefined()
    game = play(game!, command)
  }
  return game
}

describe('start', () => {
  it('startar introduktionen med 2–30 spelare och avvisar fler eller färre', () => {
    expect(play(newGame(), { type: 'start', players: ['a'] })).toBeUndefined()
    expect(play(newGame(), { type: 'start', players: Array.from({ length: 31 }, (_, i) => 'p' + i) })).toBeUndefined()
    const game = run(newGame(), { type: 'start', players: ['a', 'b'] })
    expect(game?.phase).toBe('intro')
    expect(play(game!, { type: 'start', players: ['a', 'b'] })).toBeUndefined()
  })

  it('startar med 30 spelare, det högsta antalet', () => {
    const game = run(newGame(), { type: 'start', players: Array.from({ length: 30 }, (_, i) => 'p' + i) })
    expect(game?.phase).toBe('intro')
    expect(game?.players).toHaveLength(30)
  })
})

const started = () => run(newGame(), { type: 'start', players: ['a', 'b', 'c'] })!

describe('övergångar', () => {
  it('går vidare på första tryck först när alla spelare är klara', () => {
    let game = run(started(), { type: 'done', player: 'a' }, { type: 'done', player: 'b' })!
    expect(play(game, { type: 'next', player: 'a' })).toBeUndefined()
    game = run(game, { type: 'done', player: 'c' }, { type: 'next', player: 'b' })!
    expect(game.phase).toBe('round-2')
    expect(game.done).toEqual([])
    expect(play(game, { type: 'next', player: 'b' })).toBeUndefined()
  })

  it('går igenom introduktion, tio minispel och final men inte längre', () => {
    const finish = (game: Game) => run(game, ...['a', 'b', 'c'].map(player => ({ type: 'done', player }) as Command),
      { type: 'next', player: 'c' })!
    let game = started()
    const phases = [game.phase]
    while (game.phase !== 'final' && phases.length < 20) phases.push((game = finish(game)).phase)
    expect(phases).toEqual(['intro', 'round-2', 'round-3', 'round-4', 'round-5', 'round-6', 'round-7', 'round-8', 'round-9', 'round-10', 'final'])
    game = run(game, ...['a', 'b', 'c'].map(player => ({ type: 'done', player }) as Command))!
    expect(play(game, { type: 'next', player: 'a' })).toBeUndefined()
  })
})

describe('paus och återstart', () => {
  it('vilken spelare som helst pausar direkt och då stoppas klarmarkering och övergång', () => {
    const ready = run(started(), { type: 'done', player: 'a' }, { type: 'done', player: 'b' })!
    expect(play(newGame(), { type: 'pause', player: 'a' })).toBeUndefined()
    const paused = run(ready, { type: 'pause', player: 'c' })!
    expect(paused.paused).toBe(true)
    expect(play(paused, { type: 'done', player: 'c' })).toBeUndefined()
    expect(play(paused, { type: 'next', player: 'a' })).toBeUndefined()
    expect(play(paused, { type: 'pause', player: 'a' })).toBeUndefined()
    expect(paused.done).toEqual(['a', 'b'])
  })

  it.each([[2, 2], [3, 2], [4, 3]])('med %i spelare krävs %i Starta, och varje spelare räknas en gång', (count, needed) => {
    const players = ['a', 'b', 'c', 'd'].slice(0, count)
    let game = run(newGame(), { type: 'start', players }, { type: 'pause', player: 'a' })!
    expect(play(game, { type: 'resume', player: 'x' })).toBeUndefined()
    for (const player of players.slice(0, needed - 1)) game = run(game, { type: 'resume', player })!
    expect(play(game, { type: 'resume', player: players[0] })).toBeUndefined()
    expect(game.paused).toBe(true)
    game = run(game, { type: 'resume', player: players[needed - 1] })!
    expect(game.paused).toBe(false)
    expect(game.starters).toEqual([])
    expect(play(game, { type: 'resume', player: 'a' })).toBeUndefined()
    expect(run(game, { type: 'pause', player: 'b' })?.paused).toBe(true)
  })
})

describe('frivilligt utträde', () => {
  it('den som lämnat kan inte agera och behövs inte längre för att gå vidare', () => {
    let game = run(started(), { type: 'done', player: 'a' }, { type: 'done', player: 'b' })!
    game = run(game, { type: 'leave', player: 'c' })!
    expect(game.players).toEqual(['a', 'b', 'c'])
    for (const type of ['done', 'next', 'pause', 'resume', 'leave'] as const) {
      expect(play(game, { type, player: 'c' })).toBeUndefined()
    }
    expect(run(game, { type: 'next', player: 'a' })?.phase).toBe('round-2')
  })

  it('majoriteten räknas på kvarvarande och redan givna Starta kan räcka', () => {
    let game = run(newGame(), { type: 'start', players: ['a', 'b', 'c', 'd'] },
      { type: 'pause', player: 'a' }, { type: 'resume', player: 'a' }, { type: 'resume', player: 'd' })!
    expect(game.paused).toBe(true)
    game = run(game, { type: 'leave', player: 'd' })!
    expect(game.paused).toBe(true)
    game = run(game, { type: 'leave', player: 'c' })!
    expect(game.paused).toBe(true)
    expect(run(game, { type: 'resume', player: 'b' })?.paused).toBe(false)
    const fewer = run(newGame(), { type: 'start', players: ['a', 'b', 'c'] },
      { type: 'pause', player: 'a' }, { type: 'resume', player: 'a' }, { type: 'leave', player: 'c' })!
    expect(fewer.paused).toBe(true)
    expect(run(newGame(), { type: 'start', players: ['a', 'b', 'c', 'd'] }, { type: 'pause', player: 'a' },
      { type: 'resume', player: 'a' }, { type: 'resume', player: 'b' }, { type: 'leave', player: 'c' })?.paused).toBe(false)
  })
})

describe('frånvarande nissar stoppar inte spelet', () => {
  const online = { now: 0, online: ['a', 'b'] }

  it('går vidare utan en frånkopplad nisse som inte har lämnat spelet', () => {
    let game = play(started(), { type: 'done', player: 'a' }, online)!
    game = play(game, { type: 'done', player: 'b' }, online)!
    const next = play(play(game, { type: 'next', player: 'a' }, online)!, { type: 'host', action: 'skip' }, online)
    expect(next?.phase).toBe('round-2')
  })

  it('väntar fortfarande på anslutna nissar som inte är klara', () => {
    const game = play(started(), { type: 'done', player: 'a' }, online)!
    expect(play(game, { type: 'next', player: 'a' }, online)).toBeUndefined()
  })

  it('visar bara anslutna nissar i räknaren över klara', () => {
    const game = run(started(), { type: 'done', player: 'a' }, { type: 'done', player: 'c' })!
    const seen = view(game, undefined, 0, undefined, ['a', 'b'])
    expect(seen.present).toBe(2)
    expect(seen.done).toBe(1)
  })
})

describe('fördelar', () => {
  const own = [{ id: 'f1', kind: 'peek' as const, price: 40 }, { id: 'f2', kind: 'hacker' as const, price: 100 }]
  const withAdvantages = () => ({ ...started(), advantages: { a: own } })

  it('syns bara i ägarens egen vy, aldrig på TV:n eller hos någon annan', () => {
    const game = withAdvantages()
    expect(view(game, 'a').advantages).toEqual(own)
    expect(view(game, 'b')).not.toHaveProperty('advantages')
    expect(view(game)).not.toHaveProperty('advantages')
    for (const other of [undefined, 'b', 'c']) expect(JSON.stringify(view(game, other))).not.toMatch(/f1|f2|hacker/)
  })

  it('försvinner när spelaren lämnar, men de andras är kvar', () => {
    const others = [{ id: 'f3', kind: 'pass' as const, price: 20 }]
    const game = run({ ...started(), advantages: { a: own, b: others } }, { type: 'leave', player: 'a' })!
    expect(game.advantages).toEqual({ b: others })
    expect(view(game, 'a')).not.toHaveProperty('advantages')
    expect(view(game, 'b').advantages).toEqual(others)
  })
})

describe('uppdrag (#496)', () => {
  const ctx = (draw?: (size: number) => number) => ({ now: 0, online: ['a', 'b', 'c'], draw })

  it('syns bara i ägarens egen vy som en symbol utan text, aldrig hos TV:n eller någon annan', () => {
    const game = { ...started(), missions: { a: [{ id: 'm1' }] } }
    expect(view(game, 'a').missions).toEqual([{ id: 'm1' }])
    expect(view(game, 'b')).not.toHaveProperty('missions')
    expect(view(game)).not.toHaveProperty('missions')
  })

  it('startar ett uppdrag som visar texten bara för ägaren', () => {
    const game = { ...started(), missions: { a: [{ id: 'm1' }] } }
    const played = play(game, { type: 'mission', player: 'a', id: 'm1' }, ctx(() => 0))!
    expect(view(played, 'a').missions?.[0].text).toBe(MISSIONS[0])
    expect(view(played, 'b')).not.toHaveProperty('missions')
    expect(JSON.stringify(view(played)).includes(MISSIONS[0])).toBe(false)
  })

  it('avvisar start av ett uppdrag som inte är köpt eller redan är startat', () => {
    const game = { ...started(), missions: { a: [{ id: 'm1', task: 0 }] } }
    expect(play(game, { type: 'mission', player: 'a', id: 'm2' }, ctx(() => 0))).toBeUndefined()
    expect(play(game, { type: 'mission', player: 'a', id: 'm1' }, ctx(() => 0))).toBeUndefined()
  })

  it('ett startat uppdrag är borta efter platsbytet, och ett som inte har startats är kvar', () => {
    const game = { ...started(), phase: 'intro' as const, missions: { a: [{ id: 'm1', task: 0 }, { id: 'm2' }] } }
    const next = play(game, { type: 'host', action: 'introdone' })!
    expect(next.phase).not.toBe('intro')
    expect(next.missions?.a).toEqual([{ id: 'm2' }])
  })

  it('ett startat uppdrag är kvar när introt går över i Would you rather, för det är samma plats', () => {
    const game = { ...started(), phase: 'intro' as const, missions: { a: [{ id: 'm1', task: 0 }] } }
    const next = play(game, { type: 'host', action: 'introdone' }, ctx(() => 0))!
    expect(next.wyr).toBeDefined()
    expect(next.missions?.a).toEqual([{ id: 'm1', task: 0 }])
    const left = play(next, { type: 'host', action: 'skip' }, ctx(() => 0))!
    expect(left.phase).not.toBe('intro')
    expect(left.missions?.a).toEqual([])
  })

  it('samma uppdrag kommer bara en gång per spel', () => {
    const game = { ...started(), missions: { a: [{ id: 'm1' }, { id: 'm2' }] } }
    const first = play(game, { type: 'mission', player: 'a', id: 'm1' }, ctx(() => 0))!
    const second = play(first, { type: 'mission', player: 'a', id: 'm2' }, ctx(() => 0))!
    const texts = view(second, 'a').missions!.map(mission => mission.text)
    expect(new Set(texts).size).toBe(2)
    expect(second.missionsUsed).toHaveLength(2)
  })

  it('börjar listan om när den tagit slut', () => {
    const used = MISSIONS.map((_, index) => index).filter(index => index !== 5)
    const game = { ...started(), missionsUsed: used, missions: { a: [{ id: 'm1' }, { id: 'm2' }] } }
    const first = play(game, { type: 'mission', player: 'a', id: 'm1' }, ctx(() => 0))!
    expect(view(first, 'a').missions?.[0].text).toBe(MISSIONS[5])
    const second = play(first, { type: 'mission', player: 'a', id: 'm2' }, ctx(() => 0))!
    expect(second.missionsUsed).toHaveLength(1)
  })

  it('försvinner när spelaren lämnar', () => {
    const game = run({ ...started(), missions: { a: [{ id: 'm1' }], b: [{ id: 'm2' }] } }, { type: 'leave', player: 'a' })!
    expect(game.missions).toEqual({ b: [{ id: 'm2' }] })
  })
})

// #632: en köpt fördel används en gång, och bara när spelet tillåter det (före minispelet, inte under det).
describe('använd en fördel', () => {
  const own = [{ id: 'f1', kind: 'peek' as const, price: 40 }, { id: 'f2', kind: 'hacker' as const, price: 100 }]
  const context = (online = ['a', 'b', 'c']) => ({ now: 1000, online })
  // Förberedelsen ”Snart minispel”, där spelarna har fått veta vad minispelet går ut på och ska trycka redo.
  const preparing = () => ({ ...started(), phase: 'round-2' as const, ready: [], advantages: { a: own } })

  it('används en gång och försvinner ur spelarens fördelar, medan de andra ligger kvar', () => {
    const game = play(preparing(), { type: 'use', player: 'a', advantage: 'f1', target: 2 }, context())!
    expect(view(game, 'a').advantages).toEqual([own[1]])
    expect(play(game, { type: 'use', player: 'a', advantage: 'f1', target: 2 }, context())).toBeUndefined()
  })

  // I tre minuters fönster före dess vet ingen ännu vad minispelet går ut på (FORDELAR_SPEC).
  it('avvisar användning i väntetiden före förberedelsen', () => {
    const waiting = { ...started(), phase: 'round-2' as const, wait: { after: false, deadline: 300000 }, advantages: { a: own } }
    expect(play(waiting, { type: 'use', player: 'a', advantage: 'f2', target: 3 }, context())).toBeUndefined()
  })

  it('avvisar en fördel som spelaren inte äger, och en spelare som inte är med', () => {
    expect(play(preparing(), { type: 'use', player: 'a', advantage: 'finns-inte', target: 2 }, context())).toBeUndefined()
    expect(play(preparing(), { type: 'use', player: 'b', advantage: 'f1', target: 2 }, context())).toBeUndefined()
    expect(play(preparing(), { type: 'use', player: 'x', advantage: 'f1', target: 2 }, context())).toBeUndefined()
  })

  it('avvisar användning medan ett minispel pågår', () => {
    let game = play(preparing(), { type: 'ready', phase: 'round-2', player: 'a' }, context())!
    game = play(game, { type: 'ready', phase: 'round-2', player: 'b' }, context())!
    game = play(game, { type: 'ready', phase: 'round-2', player: 'c' }, context())!
    expect(game.minigame?.finished).toBe(false)
    expect(play(game, { type: 'use', player: 'a', advantage: 'f1', target: 2 }, context())).toBeUndefined()
  })

  it('avvisar användning efter minispelet, på introt och i pausat läge', () => {
    const afterMinigame = { ...started(), phase: 'round-2' as const, wait: { after: true, deadline: 300000 }, advantages: { a: own } }
    expect(play(afterMinigame, { type: 'use', player: 'a', advantage: 'f1', target: 2 }, context())).toBeUndefined()
    expect(play({ ...started(), advantages: { a: own } }, { type: 'use', player: 'a', advantage: 'f1', target: 2 }, context())).toBeUndefined()
    expect(play({ ...preparing(), paused: true }, { type: 'use', player: 'a', advantage: 'f1', target: 2 }, context())).toBeUndefined()
  })

  // Kräver fördelen en spelare väljs hen före Använd (beslut 2026-12-24). Platser räknas från 1.
  it.each(['reveal', 'peek', 'hacker'] as const)('%s kräver en annan spelare som är kvar i spelet', kind => {
    const game = { ...preparing(), advantages: { a: [{ id: 'f', kind, price: 10 }] } }
    const use = (target?: number, left: string[] = []) => play({ ...game, left }, { type: 'use', player: 'a', advantage: 'f', target }, context())
    expect(use()).toBeUndefined()
    expect(use(1)).toBeUndefined()
    expect(use(4)).toBeUndefined()
    expect(use(2, ['b'])).toBeUndefined()
    expect(use(2)?.advantages?.a).toEqual([])
  })

  // Vid Peka ut väljer man efter Använd (#493), och Friköp gäller en själv.
  it('Friköp används utan att någon spelare är vald', () => {
    const game = { ...preparing(), advantages: { a: [{ id: 'f', kind: 'pass' as const, price: 10 }] } }
    expect(play(game, { type: 'use', player: 'a', advantage: 'f', target: 2 }, context())).toBeUndefined()
    expect(play(game, { type: 'use', player: 'a', advantage: 'f' }, context())?.advantages?.a).toEqual([])
  })

  it('bara ägaren får veta vilka platser som går att välja: de andra som är kvar', () => {
    const game = { ...preparing(), left: ['b'] }
    expect(view(game, 'a').targets).toEqual([3])
    expect(view(game, 'c').targets).toBeUndefined()
    expect(view(game).targets).toBeUndefined()
  })
})

// #493: Peka ut används före minispelet. Man trycker på Använd, väljer sedan spelare, och den valda gör charaden.
describe('Peka ut (#493)', () => {
  const point = { id: 'p1', kind: 'point' as const, price: 50 }
  const context = (online = ['a', 'b', 'c']) => ({ now: 1000, online })
  const preparing = (advantages = { a: [point] }) => ({ ...started(), phase: 'round-2' as const, ready: [], advantages })
  const allReady = (game: Game) => run(game, { type: 'ready', phase: 'round-2', player: 'a' }, { type: 'ready', phase: 'round-2', player: 'b' }, { type: 'ready', phase: 'round-2', player: 'c' })

  it('Använd tar bort fördelen och väntar på att en spelare väljs, utan att peka ut än', () => {
    const game = play(preparing(), { type: 'use', player: 'a', advantage: 'p1' }, context())!
    expect(game.advantages?.a).toEqual([])
    expect(game.pointing).toEqual({ player: 'a' })
    expect(game.pointed).toBeUndefined()
    expect(view(game).pointing).toEqual({})
  })

  it('Använd med en spelare redan vald avvisas, eftersom valet görs efter Använd', () => {
    expect(play(preparing(), { type: 'use', player: 'a', advantage: 'p1', target: 2 }, context())).toBeUndefined()
  })

  it('den valda spelaren pekas ut: TV:n visar platsen, och fördelen är borta', () => {
    let game = play(preparing(), { type: 'use', player: 'a', advantage: 'p1' }, context())!
    game = play(game, { type: 'point', player: 'a', target: 2 }, context())!
    expect(game.pointing).toBeUndefined()
    expect(game.pointed).toBe('b')
    expect(game.advantages?.a).toEqual([])
    expect(view(game).pointing).toEqual({ seat: 2 })
    expect(view(game, 'b').pointed).toBe(true)
    expect(view(game, 'c').pointed).toBeUndefined()
  })

  it('bara den som använde fördelen väljer, och bara en spelare som är kvar', () => {
    const pending = play(preparing(), { type: 'use', player: 'a', advantage: 'p1' }, context())!
    expect(play(pending, { type: 'point', player: 'b', target: 2 }, context())).toBeUndefined()
    expect(play(pending, { type: 'point', player: 'a', target: 1 }, context())).toBeUndefined()
    expect(play(pending, { type: 'point', player: 'a', target: 4 }, context())).toBeUndefined()
    expect(play({ ...pending, left: ['b'] }, { type: 'point', player: 'a', target: 2 }, context())).toBeUndefined()
  })

  it('valet kan inte göras utan att fördelen använts', () => {
    expect(play(preparing(), { type: 'point', player: 'a', target: 2 }, context())).toBeUndefined()
  })

  it('minispelet startar inte medan valet pågår, utan först när en spelare är vald', () => {
    let game = play(preparing(), { type: 'use', player: 'a', advantage: 'p1' }, context())!
    game = allReady(game)
    expect(game.minigame).toBeUndefined()
    expect(game.ready).toEqual(['a', 'b', 'c'])
    game = play(game, { type: 'point', player: 'a', target: 3 }, context())!
    expect(game.minigame?.actor).toBe('c')
    expect(game.pointed).toBeUndefined()
  })

  it('den utpekade gör charaden i stället för den som skulle ha kommit', () => {
    // Utan Peka ut börjar den som är efter senaste visaren, här plats 1. Med Peka ut visar plats 2.
    const plain = allReady(preparing({ a: [] }))
    expect(plain.minigame?.actor).toBe('a')
    let game = play(preparing(), { type: 'use', player: 'a', advantage: 'p1' }, context())!
    game = play(game, { type: 'point', player: 'a', target: 2 }, context())!
    game = allReady(game)
    expect(game.minigame?.actor).toBe('b')
  })

  it('bara den första Peka ut gäller före ett minispel, och den andra ligger kvar', () => {
    const second = { id: 'p2', kind: 'point' as const, price: 50 }
    let game = play(preparing({ a: [point, second] }), { type: 'use', player: 'a', advantage: 'p1' }, context())!
    expect(play(game, { type: 'use', player: 'a', advantage: 'p2' }, context())).toBeUndefined()
    game = play(game, { type: 'point', player: 'a', target: 2 }, context())!
    game = allReady(game)
    expect(game.minigame?.actor).toBe('b')
    expect(game.advantages?.a).toEqual([second])
  })

  it('den som väljer tappar anslutningen: fördelen är förbrukad utan utpekning och spelet startar i vanlig ordning', () => {
    let game = play(preparing(), { type: 'use', player: 'a', advantage: 'p1' }, context())!
    game = allReady(game)
    // a är frånkopplad och väljer inte. TV:n hoppar över förberedelsen med de anslutna.
    const skipped = play(game, { type: 'host', action: 'skip', step: 'preparation' }, context(['b', 'c']))
    expect(skipped?.pointing).toBeUndefined()
    expect(skipped?.pointed).toBeUndefined()
    expect(skipped?.minigame?.actor).toBe('b')
    expect(skipped?.advantages?.a).toEqual([])
  })

  it('TV:n kan inte hoppa över förberedelsen medan valet pågår och den som väljer är ansluten', () => {
    const game = allReady(play(preparing(), { type: 'use', player: 'a', advantage: 'p1' }, context())!)
    expect(play(game, { type: 'host', action: 'skip', step: 'preparation' }, context())).toBeUndefined()
  })

  it('en utpekad som har lämnat spelet påverkar inte startordningen', () => {
    let game = play(preparing(), { type: 'use', player: 'a', advantage: 'p1' }, context())!
    game = play(game, { type: 'point', player: 'a', target: 2 }, context())!
    game = { ...game, left: ['b'] }
    game = allReady(game)
    expect(game.minigame?.actor).toBe('a')
  })

  it('TV:n och andra mobiler ser inte vem som väljer, bara platsen efter valet', () => {
    const game = play(preparing(), { type: 'use', player: 'a', advantage: 'p1' }, context())!
    expect(view(game, 'b').pointing).toEqual({})
    expect(view(game).pointing).toEqual({})
  })
})
