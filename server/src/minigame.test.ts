import { expect, it } from 'vitest'
import { charadeManuscript, startCharade } from './charades.js'
import { newGame, play, view } from './engine.js'

function firstRound(players: string[]) {
  let game = play(newGame(), { type: 'start', players })!
  for (const player of players) game = play(game, { type: 'done', player })!
  const context = { now: 1000, online: players }
  game = play(game, { type: 'next', player: players[0] }, context)!
  // Would you rather spelas först; de här testerna gäller första rundan, så TV:n hoppar över det.
  game = play(game, { type: 'host', action: 'skip' }, context)!
  // Förbi de tre minuterna före minispelet (#322).
  game = play(game, { type: 'host', action: 'skip' }, context)!
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
  return game
}

it.each([2, 3])('startar samma julcharad för %i spelare men bara en ser uppdraget', count => {
  const players = ['a', 'b', 'c'].slice(0, count)
  const game = firstRound(players)
  const tv = view(game, undefined, 1000).minigame
  expect(tv).toMatchObject({ actor: 1, countdown: 3000, reading: 10000, remaining: 120000, finished: false })
  expect(tv).not.toHaveProperty('prompt')
  expect(view(game, 'a', 1000).minigame?.prompt).toBeTruthy()
  for (const player of players.slice(1)) {
    const phone = view(game, player, 1000).minigame
    expect(phone).toMatchObject({ actor: 1, countdown: 3000, reading: 10000, remaining: 120000, finished: false })
    expect(phone).not.toHaveProperty('prompt')
  }
  expect(play(game, { type: 'done', player: 'a' })).toBeUndefined()
})

it('bara den som visar får välja en annan aktiv vinnare och poängen ges en gång', () => {
  const online = ['a', 'b', 'c']
  const context = { now: 2100, online }
  const game = firstRound(online)
  const award = { type: 'award', phase: game.phase, player: 'a', winner: 2 } as const
  expect(play(game, { ...award, player: 'c' }, context)).toBeUndefined()
  expect(play(game, { ...award, phase: 'round-3' }, context)).toBeUndefined()
  for (const winner of [1, 0, 4, 2.5]) expect(play(game, { ...award, winner }, context)).toBeUndefined()
  const picked = play(game, award, context)!
  expect(view(picked).minigame).toMatchObject({ finished: false, pick: 2 })
  expect(view(picked, 'b').minigame?.scores).toEqual([0, 0, 0])
  const result = play(picked, { type: 'timeout' }, { now: 2100 + 10000, online })!
  // Nästa charad börjar direkt. Potten delas ut först efter den sista (#577, charades-solo.test.ts).
  expect(view(result).minigame).toMatchObject({ finished: false, turn: 2, actor: 2, scores: [1, 1, 0] })
  expect(view(result, 'b').minigame?.balance).toBe(0)
  expect(view(result).minigame).not.toHaveProperty('balance')
  expect(play(result, award, context)).toBeUndefined()
  const left = play(result, { type: 'leave', player: 'b' }, context)!
  expect(left.coins?.b).toBeUndefined()
})

it('fryser tävlingens tid och låter frånvarande spelare följa som åskådare efter omstart', () => {
  const online = ['a', 'b', 'c']
  const paused = play(firstRound(online), { type: 'pause', player: 'b' }, { now: 3000, online })!
  const context = { now: 90000, online: ['a', 'b'] }
  expect(view(paused, 'a', 90000).minigame).toMatchObject({ countdown: 1000, reading: 10000, remaining: 120000 })
  const vote = play(paused, { type: 'resume', player: 'a' }, context)!
  const resumed = play(vote, { type: 'resume', player: 'b' }, context)!
  expect(view(resumed, 'c', 90500).minigame).toMatchObject({ spectator: true, countdown: 500, reading: 10000, remaining: 120000 })
  const award = { type: 'award', phase: resumed.phase, player: 'a', winner: 3 } as const
  expect(play(resumed, award, { now: 90500, online })).toBeUndefined()
  const picked = play(resumed, { ...award, winner: 2 }, context)!
  expect(view(play(picked, { type: 'timeout' }, { now: 100500, online: ['a', 'b'] })!).minigame?.scores).toEqual([1, 1, 0])
})

const picked = () => {
  const online = ['a', 'b', 'c']
  const game = firstRound(online)
  const context = { now: 20000, online }
  const award = { type: 'award', phase: game.phase, player: 'a', winner: 2 } as const
  return { online, game, context, award, picked: play(game, award, context)! }
}

// Fyra spelare spelar i lag (#554, charades-teams.test.ts). Röstningsreglerna gäller varje omgång med tre
// röstande, så här sätts en enda charad med alla fyra upp direkt, utan lagindelning.
function singleRound(online: string[]) {
  const game = firstRound(online)
  return { ...game, teams: undefined, minigame: startCharade({ ...game, minigame: undefined }, { now: 1000, online }) }
}

const fourth = () => {
  const online = ['a', 'b', 'c', 'd']
  const game = singleRound(online)
  const award = { type: 'award', phase: game.phase, player: 'a', winner: 2 } as const
  return { online, award, p: play(game, award, { now: 20000, online })! }
}

it('en protest startar en omröstning där alla utom den som visade kan rösta', () => {
  const { online, p } = fourth()
  const protest = { type: 'protest', phase: p.phase } as const
  expect(view(p, 'c', 20000).minigame).toMatchObject({ pick: 2, protest: true, pickRemaining: 10000 })
  for (const who of ['a', undefined]) expect(view(p, who, 20000).minigame).not.toHaveProperty('protest')
  expect(play(p, { ...protest, player: 'a' }, { now: 21000, online })).toBeUndefined()
  expect(play(p, { ...protest, player: 'c' }, { now: 30000, online })).toBeUndefined()
  const voting = play(p, { ...protest, player: 'c' }, { now: 25000, online })!
  expect(view(voting, 'd', 25000).minigame).toMatchObject({ pick: 2, voting: true, canVote: true, pickRemaining: 10000 })
  expect(view(voting, 'c', 25000).minigame).toMatchObject({ voting: true })
  expect(view(voting, 'c', 25000).minigame).not.toHaveProperty('canVote')
  expect(view(voting, 'a', 25000).minigame).toMatchObject({ voting: true })
  expect(view(voting, 'a', 25000).minigame).not.toHaveProperty('canVote')
  expect(view(voting, 'd', 25000).minigame).not.toHaveProperty('protest')
  expect(play(voting, { ...protest, player: 'd' }, { now: 25000, online })).toBeUndefined()
  const vote = { type: 'vote', phase: p.phase, agree: false } as const
  expect(play(voting, { ...vote, player: 'a' }, { now: 26000, online })).toBeUndefined()
  expect(play(voting, { ...vote, player: 'd' }, { now: 36000, online })).toBeUndefined()
  expect(play(p, { ...vote, player: 'd' }, { now: 26000, online })).toBeUndefined()
})

it('omröstningen underkänner valet vid majoritet mot, och då väljer den som visade igen med slutgiltigt val', () => {
  const { online, p, award } = fourth()
  const protest = { type: 'protest', phase: p.phase, player: 'c' } as const
  const vote = (player: string, agree: boolean) => ({ type: 'vote', phase: p.phase, player, agree }) as const
  let game = play(p, protest, { now: 25000, online })!
  game = play(game, vote('b', true), { now: 26000, online })!
  expect(play(game, vote('b', false), { now: 26500, online })).toBeUndefined()
  expect(view(game, 'b', 26000).minigame).not.toHaveProperty('canVote')
  expect(view(game, 'a', 26000).minigame).toMatchObject({ voting: true, pick: 2 })
  expect(game.coins).toBeUndefined()
  game = play(game, vote('d', false), { now: 27000, online })!
  expect(view(game, 'a', 27000).minigame).toMatchObject({ finished: false, choosing: true })
  expect(view(game, 'a', 27000).minigame).not.toHaveProperty('pick')
  expect(view(game, 'a', 27000).minigame).not.toHaveProperty('voting')
  expect(play(game, { type: 'protest', phase: p.phase, player: 'd' }, { now: 27000, online })).toBeUndefined()
  const second = play(game, { ...award, winner: 3 }, { now: 28000, online })!
  expect(view(second).minigame).toMatchObject({ finished: true, winner: 3 })
  expect(second.minigame?.winner).toBe(3)
})

it('omröstningen låter valet stå vid oavgjort eller majoritet för, även när alla inte hunnit rösta', () => {
  const { online, p } = fourth()
  const protest = { type: 'protest', phase: p.phase, player: 'c' } as const
  const vote = (player: string, agree: boolean) => ({ type: 'vote', phase: p.phase, player, agree }) as const
  const tie = play(play(p, { ...protest, player: 'c' }, { now: 25000, online })!, vote('b', true), { now: 26000, online })!
  const tied = play(tie, { type: 'timeout' }, { now: 35000, online })!
  expect(view(tied).minigame).toMatchObject({ finished: true, winner: 2 })
  expect(tied.minigame?.winner).toBe(2)
  const more = play(tie, vote('d', true), { now: 27000, online })!
  expect(view(more).minigame).toMatchObject({ finished: true, winner: 2 })
  const alone = play(p, protest, { now: 25000, online })!
  expect(play(alone, { type: 'timeout' }, { now: 34999, online })).toBeUndefined()
  const rejected = play(alone, { type: 'timeout' }, { now: 35000, online })!
  expect(view(rejected, 'a', 35000).minigame).toMatchObject({ finished: false, choosing: true })
})

it('fryser omröstningen vid paus', () => {
  const { online, p } = fourth()
  const voting = play(p, { type: 'protest', phase: p.phase, player: 'c' }, { now: 25000, online })!
  const paused = play(voting, { type: 'pause', player: 'b' }, { now: 28000, online })!
  expect(view(paused, 'd', 90000).minigame).toMatchObject({ voting: true, pickRemaining: 7000 })
  const context = { now: 90000, online }
  let resumed = paused
  for (const player of ['a', 'b', 'c']) resumed = play(resumed, { type: 'resume', player }, context)!
  expect(view(resumed, 'c', 91000).minigame).toMatchObject({ voting: true, pickRemaining: 6000 })
  expect(view(resumed, 'c', 91000).minigame).not.toHaveProperty('canVote')
  expect(view(resumed, 'd', 91000).minigame).toMatchObject({ canVote: true })
})

it('efter timern får den som visade tid att välja innan spelet går vidare och utan val får ingen pris', () => {
  const { online, game, award } = picked()
  expect(play(game, { type: 'timeout' }, { now: 1000 + 133000, online })).toBeUndefined()
  const late = { now: 1000 + 133000 + 5000, online }
  expect(view(game, 'a', late.now).minigame).toMatchObject({ choosing: true, remaining: 0 })
  expect(play(game, award, late)).toBeDefined()
  expect(play(game, { type: 'timeout' }, { now: 1000 + 133000 + 20000, online })?.minigame?.winner).toBeUndefined()
  expect(play(game, award, { now: 1000 + 133000 + 20000, online })).toBeUndefined()
})

it('stänger charaden utan pris vid tidsgränsen, även om resultat och timer kommer samtidigt', () => {
  const online = ['a', 'b']
  const game = firstRound(online)
  const context = { now: 149000, online }
  const award = { type: 'award', phase: game.phase, player: 'a', winner: 2 } as const
  expect(play(game, award, context)).toBeUndefined()
  expect(play(game, { type: 'timeout' }, { ...context, now: 45999 })).toBeUndefined()
  const expired = play(game, { type: 'timeout' }, context)!
  expect(view(expired, 'b').minigame).toMatchObject({ turn: 2, scores: [0, 0], balance: 0 })
  expect(play(expired, award, context)).toBeUndefined()
})

it('avslutar utan pris om den som visar eller sista gissaren lämnar', () => {
  for (const player of ['a', 'b']) {
    const online = ['a', 'b']
    const game = firstRound(online)
    const context = { now: 2100, online }
    const result = play(game, { type: 'leave', player }, context)!
    expect(view(result).minigame).toMatchObject({ finished: true })
    expect(view(result).minigame?.winner).toBeUndefined()
    const other = player === 'a' ? 'b' : 'a'
    expect(play(result, { type: 'done', player: other }, context)?.done).toEqual([other])
  }
})

it('visar egna sittplatser och bara möjliga vinnare för den som gestaltar', () => {
  const online = ['a', 'b', 'c', 'd']
  const game = play(singleRound(online), { type: 'leave', player: 'b' }, { now: 2100, online })!
  expect(view(game, 'a', 2100).minigame).toMatchObject({ seat: 1, guessers: [3, 4] })
  expect(view(game, 'd', 2100).minigame).toMatchObject({ seat: 4 })
  expect(view(game, 'd', 2100).minigame).not.toHaveProperty('guessers')
  expect(view(game).minigame).not.toHaveProperty('seat')
})

it('roterar uppdrag och roller i nio charadrundor och börjar om när uppdragen är slut', () => {
  const online = ['a', 'b', 'c']
  for (const tone of ['family', 'traditional', 'playful'] as const) {
    const prompts = new Set<string>()
    const context = { now: 1000, online }
    let game = play(newGame(), { type: 'start', players: online, tone })!
    for (let turn = 0; turn < 9; turn++) {
      for (const player of online) game = play(game, { type: 'done', player }, context)!
      game = play(game, { type: 'next', player: 'a' }, context)!
      if (turn === 0) game = play(game, { type: 'host', action: 'skip' }, context)!
      // Förbi de tre minuterna före minispelet (#322).
      game = play(game, { type: 'host', action: 'skip' }, context)!
      for (const player of online) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
      const actor = online[turn % online.length]
      const prompt = view(game, actor, 1000).minigame?.prompt
      expect(prompt).toBeTruthy()
      prompts.add(prompt!)
      // Minispelet har flera charader (#577). Det hoppas över efter den första.
      game = play(game, { type: 'host', action: 'skip' }, context)!
      // Förbi de tre minuterna efter minispelet.
      game = play(game, { type: 'host', action: 'skip' }, context)!
    }
    // Ingen fras kommer tillbaka i samma spel, och nio rundor ryms i jargongens 30 fraser.
    expect(prompts.size).toBe(9)
  }
})

it('fortsätter i platsordning när en tidigare aktör lämnar', () => {
  const online = ['a', 'b', 'c']
  let game = firstRound(online)
  for (const turn of [2,3]) {
    const context = { online: online.filter(p => !game.left.includes(p)), now: turn * 149000 }
    // Minispelet hoppas över. Nästa börjar hos den efter den som visade senast.
    game = play(game, { type: 'host', action: 'skip' }, context)!
    if (turn === 3) game = play(game, { type: 'leave', player: 'a' }, context)!
    // Förbi de tre minuterna efter minispelet, och efter Nästa de tre före.
    game = play(game, { type: 'host', action: 'skip' }, context)!
    for (const player of online.slice(turn - 2)) game = play(game, { type: 'done', player }, context)!
    game = play(game, { type: 'next', player: 'b' }, context)!
    game = play(game, { type: 'host', action: 'skip' }, context)!
    for (const player of online.slice(turn - 2)) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
    expect(view(game).minigame?.actor).toBe(turn)
  }
})

it('ger bara den visande ett uppläsningsbart uppdrag och håller det borta från andra och TV:n', () => {
  const players = ['a', 'b', 'c']
  const game = firstRound(players)
  const actor = view(game, 'a', 1000).minigame!
  expect(actor.speech).toHaveLength(2)
  expect(actor.speech![0]).toBe('charad-visa')
  expect(actor.speech![1]).toMatch(/^charad-uppdrag-\d+$/)
  for (const player of ['b', 'c']) {
    expect(view(game, player, 1000).minigame?.speech).toEqual(['charad-gissa'])
  }
  expect(view(game, undefined, 1000).minigame).not.toHaveProperty('speech')
})

it('har ett manus för varje uppläsningsbart klipp, med uppdragets exakta text', () => {
  const players = ['a', 'b', 'c']
  const game = firstRound(players)
  const manuscript = charadeManuscript()
  const actor = view(game, 'a', 1000).minigame!
  for (const id of [...actor.speech!, ...view(game, 'b', 1000).minigame!.speech!]) {
    expect(manuscript[id]).toBeTruthy()
  }
  expect(manuscript[actor.speech![1]]).toBe(actor.prompt)
  expect(Object.keys(manuscript).filter(id => id.startsWith('charad-uppdrag-'))).toHaveLength(120)
  for (const text of Object.values(manuscript)) expect(text).not.toMatch(/tomtepeng|poäng/i)
})

it('räknar ner 3, 2, 1 före läsningen; klienten visar uppdraget först efter nedräkningen', () => {
  const game = firstRound(['a', 'b'])
  const at = (ms: number, player = 'a') => view(game, player, 1000 + ms).minigame
  expect(at(0)).toMatchObject({ countdown: 3000, reading: 10000, remaining: 120000 })
  expect(at(2999)).toMatchObject({ countdown: 1 })
  expect(at(3000)).toMatchObject({ countdown: 0, reading: 10000, remaining: 120000 })
  expect(at(3000)?.prompt).toBeTruthy()
  expect(at(3000)?.speech).toHaveLength(2)
  expect(at(3000, 'b')?.speech).toEqual(['charad-gissa'])
  expect(at(8000)).toMatchObject({ countdown: 0, reading: 5000, remaining: 120000 })
  expect(at(13000)).toMatchObject({ countdown: 0, reading: 0, remaining: 120000 })
  expect(at(43000)).toMatchObject({ reading: 0, remaining: 90000 })
  expect(at(133000)).toMatchObject({ countdown: 0, reading: 0, remaining: 0 })
})

it('fryser protesttiden vid paus och fortsätter med resten efter omstart', () => {
  const { online, picked: p } = picked()
  const paused = play(p, { type: 'pause', player: 'b' }, { now: 24000, online })!
  expect(view(paused, 'c', 90000).minigame).toMatchObject({ pick: 2, pickRemaining: 6000 })
  const context = { now: 90000, online }
  const vote = play(paused, { type: 'resume', player: 'a' }, context)!
  const resumed = play(vote, { type: 'resume', player: 'b' }, context)!
  expect(view(resumed, 'c', 93000).minigame).toMatchObject({ pick: 2, pickRemaining: 3000, protest: true })
  expect(play(resumed, { type: 'timeout' }, { now: 95999, online })).toBeUndefined()
  expect(view(play(resumed, { type: 'timeout' }, { now: 96000, online })!).minigame?.scores).toEqual([1, 1, 0])
})
