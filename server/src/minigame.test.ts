import { expect, it } from 'vitest'
import { charadeManuscript, startCharade } from './charades.js'
import { newGame, play, view } from './engine.js'

function firstRound(players: string[]) {
  let game = play(newGame(), { type: 'start', players })!
  for (const player of players) game = play(game, { type: 'done', player })!
  const context = { now: 1000, online: players }
  game = play(game, { type: 'next', player: players[0] }, context)!
  // Would you rather spelas först; de här testerna gäller första rundan, så TV:n hoppar över det.
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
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

// Klockan går efter 3 s nedräkning och 10 s läsning.
const rightCard = (game: ReturnType<typeof firstRound>, guesser: string, now: number) =>
  view(game, guesser, now).minigame!.cards!.find(card => card.text === view(game, 'a', now).minigame!.prompt)!.id

it('bara gissarna får trycka, och det första rätta trycket ger poäng en gång', () => {
  const online = ['a', 'b', 'c']
  const context = { now: 14000, online }
  const game = firstRound(online)
  const tap = { type: 'charadeguess', phase: game.phase, player: 'b', card: rightCard(game, 'b', 14000) } as const
  expect(play(game, { ...tap, player: 'a' }, context)).toBeUndefined()
  expect(play(game, { ...tap, phase: 'round-3' }, context)).toBeUndefined()
  for (const card of ['', 'family-00', 'family-31']) expect(play(game, { ...tap, card }, context)).toBeUndefined()
  const result = play(game, tap, context)!
  // Charaden fortsätter tills alla har gissat rätt. Poängen blir tomtepengar först efteråt (#974).
  expect(view(result).minigame).toMatchObject({ finished: false, turn: 1, actor: 1, correct: [2], points: [0, 50, 0] })
  expect(view(result, 'b').minigame).toMatchObject({ solved: true, balance: 0 })
  expect(view(result).minigame).not.toHaveProperty('balance')
  expect(play(result, tap, context)).toBeUndefined()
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
  const card = view(resumed, 'b', 103000).minigame!.cards!.find(c => c.text === view(resumed, 'a', 103000).minigame!.prompt)!.id
  const tap = { type: 'charadeguess', phase: resumed.phase, player: 'c', card } as const
  expect(play(resumed, tap, { now: 103000, online })).toBeUndefined()
  expect(view(play(resumed, { ...tap, player: 'b' }, { now: 103000, online: ['a', 'b'] })!).minigame).toMatchObject({ finished: true, correct: [2], points: [0, 50, 0] })
})

// Flera charader i rad (charades-series.test.ts). Här sätts en enda charad upp direkt, utan omgångar och poäng.
function singleRound(online: string[]) {
  const game = firstRound(online)
  return { ...game, series: undefined, minigame: startCharade({ ...game, minigame: undefined }, { now: 1000, online }) }
}

it('stänger charaden utan pris vid tidsgränsen, även om tryck och timer kommer samtidigt', () => {
  const online = ['a', 'b']
  const game = firstRound(online)
  const context = { now: 134000, online }
  const tap = { type: 'charadeguess', phase: game.phase, player: 'b', card: rightCard(game, 'b', 14000) } as const
  expect(play(game, tap, context)).toBeUndefined()
  expect(play(game, { type: 'timeout' }, { ...context, now: 133999 })).toBeUndefined()
  const expired = play(game, { type: 'timeout' }, context)!
  expect(view(expired, 'b').minigame).toMatchObject({ finished: true, correct: [], points: [0, 0], balance: 0 })
  expect(play(expired, tap, context)).toBeUndefined()
})

it('avslutar utan pris om den som visar eller sista gissaren lämnar', () => {
  for (const player of ['a', 'b']) {
    const online = ['a', 'b']
    const game = firstRound(online)
    const context = { now: 2100, online }
    const result = play(game, { type: 'leave', player }, context)!
    expect(view(result).minigame).toMatchObject({ finished: true })
    expect(view(result).minigame?.correct).toEqual([])
    const other = player === 'a' ? 'b' : 'a'
    // Förbi utfallet och resultatlistan (#760).
    const after = play(play(result, { type: 'host', action: 'skip' }, context)!, { type: 'host', action: 'skip' }, context)!
    expect(play(after, { type: 'done', player: other }, context)?.done).toEqual([other])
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
      // Förbi Would you rather och skärmen med vad som har hänt (#946).
      if (turn === 0) game = play(game, { type: 'host', action: 'skip' }, context)!
      if (turn === 0) game = play(game, { type: 'host', action: 'skip' }, context)!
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
      // Förbi utfallet, resultatlistan (#760) och de tre minuterna efter minispelet.
      game = play(game, { type: 'host', action: 'skip' }, context)!
      game = play(game, { type: 'host', action: 'skip' }, context)!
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
    // Förbi utfallet, resultatlistan (#760), de tre minuterna efter minispelet och efter Nästa de tre före.
    game = play(game, { type: 'host', action: 'skip' }, context)!
    game = play(game, { type: 'host', action: 'skip' }, context)!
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

