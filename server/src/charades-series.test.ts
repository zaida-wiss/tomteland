import { describe, expect, it } from 'vitest'
import { newGame, view, type Game } from './engine.js'
import { play } from './testPlay.js'

// Testgräns: play() och view() för julcharader utan lag (#974, julcharader.md "Omgångar och poäng").
const names = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']
const ctx = (now: number, online: string[]) => ({ now, online })

function started(count: number, traits?: Record<string, number[]>, short?: true): { game: Game, now: number, players: string[] } {
  const players = names.slice(0, count)
  const context = ctx(1000, players)
  let game = play(newGame(), { type: 'start', players })!
  for (const player of players) game = play(game, { type: 'done', player })!
  game = play(game, { type: 'next', player: players[0] }, context)!
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  for (let step = 0; step < 3; step++) game = play(game, { type: 'host', action: 'skip' }, context)!
  if (traits) game = { ...game, traits }
  if (short) game = { ...game, short }
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
  return { game, now: 1000, players }
}

type State = ReturnType<typeof started>
const seen = (s: State, player?: string) => view(s.game, player, s.now).minigame!
const actorOf = (s: State) => s.players[seen(s).actor - 1]
const guessersOf = (s: State) => s.players.filter(p => p !== actorOf(s) && !s.game.left.includes(p))
const seats = (s: State, players: string[]) => players.map(p => s.players.indexOf(p) + 1)

// Gissaren trycker på det rätta kortet när klockan går.
function tap(s: State, guesser: string, online = s.players, after = 0): State {
  const now = Math.max(s.now, s.game.minigame!.deadline - 120000 + after)
  const answer = view(s.game, actorOf(s), now).minigame!.prompt
  const card = view(s.game, guesser, now).minigame!.cards!.find(c => c.text === answer)!.id
  return { ...s, now, game: play(s.game, { type: 'charadeguess', phase: s.game.phase, player: guesser, card }, ctx(now, online))! }
}
function timeout(s: State, online = s.players): State {
  const now = s.game.minigame!.deadline
  return { ...s, now, game: play(s.game, { type: 'timeout' }, ctx(now, online))! }
}
// Alla trycker Klar på resultatet efter charaden.
function klar(s: State, who = s.players.filter(p => !s.game.left.includes(p)), online = s.players): State {
  return { ...s, game: who.reduce((game, player) => play(game, { type: 'done', player }, ctx(s.now, online))!, s.game) }
}
// En hel charad där `right` gissar rätt, följd av Klar om spelet fortsätter.
function turn(s: State, right: string[] = []): State {
  let next = right.reduce((state, player) => tap(state, player), s)
  if (!next.game.minigame!.finished) next = timeout(next)
  return view(next.game).summary === 'round' ? klar(next) : next
}

describe('omgångar utan lag', () => {
  // #1011: sex omgångar. #1288 (ägaren 2026-12-30): fler när det behövs för att alla ska få visa, om inte kortare spel väljs.
  it.each([[2, 6], [3, 6], [4, 6], [5, 6], [6, 6], [7, 7], [9, 9]])('%i spelare spelar %i charader', (count, turns) => {
    let s = started(count)
    const actors: string[] = []
    for (let number = 1; number <= turns; number++) {
      expect(seen(s)).toMatchObject({ turn: number, turns, finished: false })
      actors.push(actorOf(s))
      s = turn(s)
    }
    expect(seen(s).finished).toBe(true)
    expect(view(s.game).summary).toBe('outcome')
    // Upp till sex spelare: flera varv i fast ordning. Fler lottas, alla olika.
    if (count <= 6) expect(actors).toEqual(actors.slice(0, 6).map((_, i) => actors[i % count]))
    expect(new Set(actors).size).toBe(count)
    expect(seen(s)).not.toHaveProperty('teams')
  })

  it.each([4, 5])('med %i spelare går de extra omgångarna först till dem som gärna står i centrum (#556)', count => {
    const shy = names[0]!
    let s = started(count, Object.fromEntries(names.map(p => [p, p === shy ? [0, 0, 0, 0, 0] : [0, 0, 1, 0, 0]])))
    const actors: string[] = []
    while (!seen(s).finished) { actors.push(actorOf(s)); s = turn(s) }
    expect(actors.filter(actor => actor === shy)).toHaveLength(1)
  })

  it('alla utom den som visar gissar', () => {
    const s = started(6)
    expect(seen(s, actorOf(s)).guessers).toEqual(seats(s, guessersOf(s)))
    for (const player of guessersOf(s)) expect(seen(s, player)).toHaveProperty('cards')
  })

  it.each([1, 2, 3, 4, 5, 6])('lottar den som inte gärna står i centrum först när inga andra är kvar, körning %i (#556)', () => {
    const bold = ['a', 'b', 'c', 'd', 'e', 'f']
    let s = started(9, Object.fromEntries(names.map(p => [p, bold.includes(p) ? [0, 0, 1, 0, 0] : [0, 0, 0, 0, 0]])), true)
    const actors: string[] = []
    while (!seen(s).finished) { actors.push(actorOf(s)); s = turn(s) }
    expect([...actors].sort()).toEqual(bold)
  })

  it('med två och tre spelare visar även den som inte gärna står i centrum', () => {
    let s = started(3, { a: [0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0], c: [0, 0, 0, 0, 0] })
    const actors: string[] = []
    while (!seen(s).finished) { actors.push(actorOf(s)); s = turn(s) }
    expect(actors.filter(actor => actor === 'a')).toHaveLength(2)
    expect(actors).toHaveLength(6)
  })
})

describe('gissa tills alla har rätt eller tiden är ute', () => {
  it('omgången fortsätter efter första rätta, och de rätta står i den ordning de tryckte', () => {
    let s = started(4)
    const [first, second, third] = guessersOf(s).reverse()
    s = tap(s, first)
    expect(seen(s)).toMatchObject({ finished: false, correct: seats(s, [first]) })
    expect(seen(s, first)).toMatchObject({ solved: true })
    expect(seen(s, first)).not.toHaveProperty('cards')
    expect(seen(s, second)).toHaveProperty('cards')
    expect(seen(s)).not.toHaveProperty('answer')
    s = tap(s, second)
    expect(seen(s).finished).toBe(false)
    s = tap(s, third)
    expect(seen(s)).toMatchObject({ finished: true, correct: seats(s, [first, second, third]), answer: s.game.minigame!.prompt,
      answerCard: { id: expect.stringMatching(/^[a-z]+-\d\d$/), symbol: expect.any(String) } })
    expect(view(s.game).summary).toBe('round')
  })

  it('ett andra tryck av samma spelare räknas inte', () => {
    let s = started(3)
    const [guesser] = guessersOf(s)
    const card = seen({ ...s, now: 14000 }, guesser).cards!.find(c => c.text === s.game.minigame!.prompt)!.id
    s = tap(s, guesser)
    expect(play(s.game, { type: 'charadeguess', phase: s.game.phase, player: guesser, card }, ctx(s.now, s.players))).toBeUndefined()
  })

  it('går tiden ut visas de som hann', () => {
    let s = started(4)
    const [one] = guessersOf(s)
    s = timeout(tap(s, one))
    expect(seen(s)).toMatchObject({ finished: true, correct: seats(s, [one]) })
    expect(view(s.game).summary).toBe('round')
  })

  it('en frånkopplad gissare stoppar inte omgången', () => {
    let s = started(4)
    const [one, two, gone] = guessersOf(s)
    const online = s.players.filter(p => p !== gone)
    s = tap(tap(s, one, online), two, online)
    expect(seen(s)).toMatchObject({ finished: true })
  })

  it('den sista som saknas kopplar från i bakgrunden: omgången avslutas', () => {
    let s = started(3)
    const [one, gone] = guessersOf(s)
    s = tap(s, one)
    const game = play(s.game, { type: 'sync' }, ctx(s.now, s.players.filter(p => p !== gone)))!
    expect(view(game).minigame).toMatchObject({ finished: true })
  })

  it('den sista som saknas lämnar: omgången avslutas', () => {
    let s = started(3)
    const [one, gone] = guessersOf(s)
    s = tap(s, one)
    const game = play(s.game, { type: 'leave', player: gone }, ctx(s.now, s.players))!
    expect(view(game).minigame).toMatchObject({ finished: true })
  })
})

describe('resultatet efter varje charad', () => {
  it('väntar på att alla har tryckt Klar, och börjar sedan nästa', () => {
    let s = turn(started(4), [])
    s = started(4)
    s = timeout(s)
    expect(view(s.game).summary).toBe('round')
    s = klar(s, s.players.slice(0, 3))
    expect(view(s.game).doneSeats).toEqual([1, 2, 3])
    expect(seen(s)).toMatchObject({ finished: true, turn: 1 })
    s = klar(s, s.players.slice(3))
    expect(view(s.game).summary).toBeUndefined()
    expect(seen(s)).toMatchObject({ finished: false, turn: 2 })
    // Klockan för nästa charad börjar när listan lämnas.
    expect(seen(s)).toMatchObject({ countdown: 3000, remaining: 120000 })
  })

  it('väntar inte på den frånkopplade, och TV:n kan gå vidare', () => {
    const s = timeout(started(4))
    expect(seen(klar(s, s.players.slice(0, 3), s.players.slice(0, 3)))).toMatchObject({ turn: 2 })
    const game = play(s.game, { type: 'host', action: 'skip' }, ctx(s.now, s.players))!
    expect(view(game, undefined, s.now).minigame).toMatchObject({ finished: false, turn: 2 })
  })
})

describe('poäng och tomtepengar', () => {
  it('ger 80 poäng till snabbaste rätta, summerar dem, och delar inte ut något under spelet', () => {
    let s = started(4)
    const [a, b] = guessersOf(s)
    s = tap(s, a)
    expect(seen(s).points![s.players.indexOf(a)]).toBe(80)
    s = klar(timeout(tap(s, b, s.players, 20000)))
    const again = guessersOf(s).includes(a) ? a : b
    s = tap(s, again)
    // a tryckte direkt förra charaden (80) och b efter 20 sekunder (70). Nu trycker en av dem direkt.
    // Den som visade i stället har fått hälften av 80.
    expect(seen(s).points![s.players.indexOf(again)]).toBe(again === a ? 160 : 150)
    expect(seen(s, again).balance).toBe(0)
    expect(s.game.coins).toBeUndefined()
    expect(seen(s)).not.toHaveProperty('payouts')
  })

  // #1218: tiden räknas på servern. Fel och inget svar ger 0.
  it('ger ett poäng mindre varannan sekund, och 0 för fel eller inget svar', () => {
    let s = started(5)
    const [first, second, wrong, silent] = guessersOf(s)
    const hand = view(s.game, wrong, s.now + 13000).minigame!.cards!
    const miss = hand.find(c => c.text !== view(s.game, actorOf(s), s.now + 13000).minigame!.prompt)!.id
    s = { ...s, game: play(s.game, { type: 'charadeguess', phase: s.game.phase, player: wrong, card: miss }, ctx(s.now + 13000, s.players))! }
    s = tap(tap(s, second), first, s.players, 20000)
    const points = (p: string) => seen(s).points![s.players.indexOf(p)]
    expect([second, first, wrong, silent].map(points)).toEqual([80, 70, 0, 0])
    // Den som visar får hälften av den bästa, inte av alla (#1397).
    expect(points(actorOf(s))).toBe(40)
    expect(seen(s)).toMatchObject({ correct: [second, first].map(p => s.players.indexOf(p) + 1), won: [80, 70] })
  })

  // Ägaren 2027-01-01 (#1397): alla rundor summeras, och den som visar får hälften av bästa gissarens poäng i den rundan.
  // Ersätter att den som har visat får lika mycket som bästa gissaren totalt.
  it('delar ut efter sista charaden: egna gissningar och hälften för det man visade', () => {
    // Med tre spelare visar a, b, c, a, b, c.
    let s = started(3)
    s = turn(s, ['b'])
    s = turn(s, ['a'])
    s = turn(s, ['a'])
    s = turn(turn(turn(s, ['c']), []), [])
    // a: 160 för gissningar och 40 + 40 för att ha visat. b: 80 + 40. c: 80 + 40. Alla kunde få fyra gissningar och två halva.
    expect(seen(s).points).toEqual([240, 120, 120])
    expect(seen(s).payouts).toEqual([48, 24, 24])
    expect(s.game.coins).toEqual({ a: 48, b: 24, c: 24 })
    const list = play(s.game, { type: 'host', action: 'skip' }, ctx(s.now, s.players))!
    expect(view(list).result!.rows.map(row => [row.earned, row.total])).toEqual([[48, 48], [24, 24], [24, 24]])
  })

  it('två spelare med olika snabba gissningar får olika många tomtepengar', () => {
    let s = started(2)
    while (!seen(s).finished) {
      const [guesser] = guessersOf(s)
      s = tap(s, guesser, s.players, guesser === 'a' ? 0 : 60000)
      if (!seen(s).payouts) s = klar(s)
    }
    const { a, b } = s.game.coins!
    // a gissar direkt (80) och b efter en minut (50): 80 + 25 mot 50 + 40, delat med en och en halv.
    expect([a, b]).toEqual([70, 60])
  })

  it('den som varken gissar rätt eller visar får inget', () => {
    let s = started(8)
    const actors: string[] = []
    const best = s.players.find(p => p !== actorOf(s))!
    while (!seen(s).finished) {
      const actor = actorOf(s)
      actors.push(actor)
      s = turn(s, actor === best ? [] : [best])
    }
    for (const [index, player] of s.players.entries()) {
      const own = seen(s).payouts![index]!
      if (player === best) expect(own).toBe(Math.max(...seen(s).payouts!))
      else if (actors.includes(player)) expect(own).toBeGreaterThan(0)
      else expect(own).toBe(0)
    }
  })

  it('betalar en gång, även vid omladdning och paus', () => {
    let s = started(3)
    while (!seen(s).finished) s = turn(s, guessersOf(s))
    const paid = s.game.coins
    const paused = play(s.game, { type: 'host', action: 'pause' }, ctx(s.now, s.players))!
    const resumed = play(paused, { type: 'host', action: 'resume' }, ctx(s.now + 1000, s.players))!
    expect(resumed.coins).toEqual(paid)
    expect((play(resumed, { type: 'timeout' }, ctx(s.now + 500000, s.players)) ?? resumed).coins).toEqual(paid)
  })

  it('hoppar TV:n över minispelet delas det som hittills är intjänat ut', () => {
    let s = started(4)
    const [guesser] = guessersOf(s)
    const actor = actorOf(s)
    s = tap(s, guesser)
    const game = play(s.game, { type: 'host', action: 'skip' }, ctx(s.now, s.players))!
    expect(view(game).minigame).toMatchObject({ finished: true })
    expect(game.coins).toEqual({ [guesser]: 80, [actor]: 80 })
    expect(view(game).summary).toBe('outcome')
  })

  it('den som har lämnat får inget', () => {
    let s = started(3)
    s = turn(s, ['b', 'c'])
    s = { ...s, game: play(s.game, { type: 'leave', player: 'c' }, ctx(s.now, ['a', 'b']))!, players: s.players }
    while (!seen(s).finished) s = turn(s)
    expect(s.game.coins?.c).toBeUndefined()
    // a visade två gånger och fick hälften av 80 en gång. b gissade rätt en gång. Delat på det var och en hade chansen till.
    expect(s.game.coins!.b).toBeGreaterThan(s.game.coins!.a!)
  })
})

describe('lämnar och paus', () => {
  it('hoppar över charaderna för den som har lämnat', () => {
    let s = started(3)
    const context = ctx(2000, ['b', 'c'])
    s = { ...s, now: 2000, game: play(s.game, { type: 'leave', player: 'a' }, context)! }
    const actors: string[] = []
    while (!seen(s).payouts) {
      if (view(s.game).summary !== 'round') { actors.push(actorOf(s)); s = timeout(s, ['b', 'c']) }
      if (view(s.game).summary === 'round') s = klar(s, ['b', 'c'], ['b', 'c'])
    }
    // Charaden som a visade avbröts, sedan följer b och c i tur och ordning.
    // De två som är kvar fyller de sex omgångarna (#1011).
    expect(actors).toEqual(['b', 'c', 'b', 'c', 'b'])
  })

  it('pausar i stället för att starta när färre än två är anslutna', () => {
    let s = timeout(started(4))
    s = klar(s, ['a'], ['a'])
    expect(s.game.paused).toBe(true)
    expect(seen(s)).toMatchObject({ finished: false, turn: 2 })
  })

  it('slutar och betalar när bara en är kvar', () => {
    let s = started(2)
    s = turn(s, ['b'])
    const game = play(s.game, { type: 'leave', player: 'a' }, ctx(s.now, ['b']))!
    expect(view(game).minigame).toMatchObject({ finished: true })
    expect(game.coins).toEqual({ b: 80 })
  })
})

describe('nästa julcharad', () => {
  it('börjar om med poängen på noll och upprepar ingen fras', () => {
    let s = started(4)
    while (!seen(s).finished) s = turn(s, guessersOf(s))
    let { game } = s
    const context = ctx(s.now, s.players)
    // Förbi utfallet, resultatlistan (#760) och väntan efter minispelet.
    for (let step = 0; step < 3; step++) game = play(game, { type: 'host', action: 'skip' }, context)!
    for (const player of s.players) game = play(game, { type: 'done', player })!
    game = play(game, { type: 'next', player: 'a' }, context)!
    for (const player of s.players) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
    expect(view(game, undefined, s.now).minigame).toMatchObject({ turn: 1, turns: 6, points: [0, 0, 0, 0] })
    expect(view(game, undefined, s.now).minigame).not.toHaveProperty('payouts')
    expect(new Set(game.minigame!.played).size).toBe(7)
  })
})

// Ägaren 2026-12-27: efter charaden visas vem som valde vad.
describe('vem som valde vad', () => {
  const wrongCard = (s: State, guesser: string, now: number) => {
    const answer = view(s.game, actorOf(s), now).minigame!.prompt
    return view(s.game, guesser, now).minigame!.cards!.find(c => c.text !== answer)!
  }

  it('visar varje fel kort med platserna som har det som senaste val, först när charaden är slut', () => {
    let s = started(3)
    const [first, second] = guessersOf(s)
    const now = s.game.minigame!.deadline - 120000
    const card = wrongCard(s, first!, now)
    s = { ...s, now, game: play(s.game, { type: 'charadeguess', phase: s.game.phase, player: first!, card: card.id }, ctx(now, s.players))! }
    expect(seen(s).wrong).toBeUndefined()
    s = tap(s, second!)
    s = timeout(s)
    expect(seen(s).wrong).toEqual([{ id: card.id, text: card.text, symbol: card.symbol, seats: seats(s, [first!]) }])
  })

  it('den som sedan väljer rätt står inte kvar på det felaktiga kortet', () => {
    let s = started(3)
    const [first] = guessersOf(s)
    const now = s.game.minigame!.deadline - 120000
    s = { ...s, now, game: play(s.game, { type: 'charadeguess', phase: s.game.phase, player: first!, card: wrongCard(s, first!, now).id }, ctx(now, s.players))! }
    s = { ...s, now: now + 10000 }
    s = tap(s, first!)
    s = timeout(s)
    expect(seen(s).wrong).toEqual([])
  })
})
