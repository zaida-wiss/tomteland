import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { AUCTION_ITEMS, auctionManuscript } from './auction.js'
import { narration, narrationManuscript } from './narration.js'
import type { RoundContext } from './charades.js'

function run(game: Game | undefined, ...commands: Command[]) {
  for (const command of commands) {
    expect(game, JSON.stringify(command)).toBeDefined()
    game = play(game!, command)
  }
  return game
}

const ctx = (auction: RoundContext['auction'] = ['peek', 'pass'], online = ['a', 'b', 'c']): RoundContext => ({ now: 0, online, auction })

// Minispel 3 är slutspelat och fönstret efter det har gått ut, så auktionen öppnas när TV:n hoppar över.
function afterWindow(coins: Record<string, number> = { a: 100, b: 100, c: 100 }): Game {
  const start = run(newGame(), { type: 'start', players: ['a', 'b', 'c'] })!
  return { ...start, phase: 'round-3', coins, wait: { after: true, deadline: 1000 } }
}

function openAuction(game = afterWindow(), context = ctx()) {
  return play(game, { type: 'host', action: 'skip' }, context)!
}

// Efter de dolda buden följer den öppna budgivningen (#492). Utan höjningar säljs allt efter 10 sekunder.
const unraised = (game: Game, context = ctx()) => play(game, { type: 'timeout' }, { ...context, now: 10000 })!

describe('auktion efter ett minispel', () => {
  it('två spelare bjuder på samma sak, den som bjöd högst får den och betalar', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 30 }, context)!
    game = play(game, { type: 'bid', player: 'b', kind: 'peek', amount: 50 }, context)!
    game = play(game, { type: 'pass', player: 'c' }, context)!
    game = unraised(game)
    expect(game.coins).toEqual({ a: 100, b: 50, c: 100 })
    expect(game.advantages).toEqual({ b: [{ id: 'round-3-peek', kind: 'peek', price: 50 }] })
  })

  it('vid lika bud vinner det som lades först', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'b', kind: 'pass', amount: 40 }, context)!
    game = play(game, { type: 'bid', player: 'a', kind: 'pass', amount: 40 }, context)!
    game = play(game, { type: 'pass', player: 'c' }, context)!
    game = unraised(game)
    expect(game.advantages).toEqual({ b: [{ id: 'round-3-pass', kind: 'pass', price: 40 }] })
    expect(game.coins).toEqual({ a: 100, b: 60, c: 100 })
  })

  it('ett exemplar per sak: den som vinner ett bud får inte också en annan sak', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 10 }, context)!
    game = play(game, { type: 'bid', player: 'b', kind: 'pass', amount: 10 }, context)!
    game = play(game, { type: 'pass', player: 'c' }, context)!
    game = unraised(game)
    expect(game.advantages).toEqual({ a: [{ id: 'round-3-peek', kind: 'peek', price: 10 }], b: [{ id: 'round-3-pass', kind: 'pass', price: 10 }] })
  })

  it('man kan inte bjuda mer än man har', () => {
    const context = ctx()
    const game = openAuction(afterWindow({ a: 20, b: 100, c: 100 }), context)
    expect(play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 21 }, context)).toBeUndefined()
    expect(play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 0 }, context)).toBeUndefined()
    expect(play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 20 }, context)).toBeDefined()
  })

  it('dubbeltryck ger bara ett bud, och den som har avstått kan inte bjuda sedan', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 30 }, context)!
    expect(play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 60 }, context)).toBeUndefined()
    game = play(game, { type: 'pass', player: 'b' }, context)!
    expect(play(game, { type: 'bid', player: 'b', kind: 'peek', amount: 5 }, context)).toBeUndefined()
    expect(play(game, { type: 'pass', player: 'b' }, context)).toBeUndefined()
  })

  it('inget bud syns för någon annan förrän alla anslutna har bjudit eller avstått', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 30 }, context)!
    expect(JSON.stringify(view(game, 'b', 0, undefined, ['a', 'b', 'c']))).not.toContain('"amount"')
    expect(JSON.stringify(view(game, undefined, 0, undefined, ['a', 'b', 'c']))).not.toContain('"amount"')
    expect(view(game, 'a', 0, undefined, ['a', 'b', 'c']).auction?.me?.bid).toEqual({ kind: 'peek', amount: 30 })
    game = play(game, { type: 'pass', player: 'b' }, context)!
    expect(JSON.stringify(view(game, 'c', 0, undefined, ['a', 'b', 'c']))).not.toContain('"amount"')
    expect(view(game, 'a', 0, undefined, ['a', 'b', 'c']).auction?.resolved).toBe(false)
    game = play(game, { type: 'pass', player: 'c' }, context)!
    game = unraised(game)
    expect(view(game).auction?.results).toEqual([{ seat: 1, kind: 'peek', amount: 30, won: true }])
    // Mobilen får veta att auktionen är klar, utan att få se buden.
    expect(view(game, 'b', 0, undefined, ['a', 'b', 'c']).auction?.resolved).toBe(true)
    expect(JSON.stringify(view(game, 'b', 0, undefined, ['a', 'b', 'c']))).not.toContain('"amount"')
  })

  it('frånkopplade stoppar inte de andra: en frånkopplad väntas inte in', () => {
    const context = ctx(['peek'], ['a', 'b'])
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 30 }, context)!
    // c är frånkopplad och väntas inte in
    expect(unraised(play(game, { type: 'bid', player: 'b', kind: 'peek', amount: 20 }, context)!, context).advantages).toEqual({ a: [{ id: 'round-3-peek', kind: 'peek', price: 30 }] })
  })

  it('paus fryser auktionen: inga bud går igenom under paus', () => {
    const context = ctx()
    const game = { ...openAuction(afterWindow(), context), paused: true }
    expect(play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 10 }, context)).toBeUndefined()
    expect(play(game, { type: 'pass', player: 'a' }, context)).toBeUndefined()
  })

  it('går inte vidare till nästa plats förrän auktionen är klar, och TV:ns hoppa över avslutar den', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    expect(play(game, { type: 'next', player: 'a' }, context)).toBeUndefined()
    game = play(game, { type: 'host', action: 'skip' }, context)!
    expect(game.auction?.resolved).toEqual([])
    expect(game.advantages ?? {}).toEqual({})
    game = run(game, ...['a', 'b', 'c'].map(player => ({ type: 'done', player }) as Command), { type: 'next', player: 'a' })!
    expect(game.phase).toBe('round-4')
    expect(game.auction).toBeUndefined()
  })

  it('hoppas över när ingen sak finns att sälja, och på sista platsen', () => {
    expect(openAuction(afterWindow(), ctx([])).auction).toBeUndefined()
    const last = { ...afterWindow(), phase: 'round-10' as const }
    expect(play(last, { type: 'host', action: 'skip' }, ctx())!.auction).toBeUndefined()
  })
})

describe('öppen budgivning efter det dolda budet (#492)', () => {
  const at = (now: number) => ({ ...ctx(), now })
  // a bjuder 30 och b 50 på Tjuvkika, c avstår.
  function war(context = ctx()) {
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 30 }, context)!
    game = play(game, { type: 'bid', player: 'b', kind: 'peek', amount: 50 }, context)!
    return play(game, { type: 'pass', player: 'c' }, context)!
  }

  it('den som inte lade ett dolt bud på saken får inte höja på den', () => {
    const game = war()
    expect(play(game, { type: 'raise', player: 'c', amount: 60 }, at(1000))).toBeUndefined()
    expect(play(game, { type: 'raise', player: 'a', amount: 60 }, at(1000))).toBeDefined()
  })

  it('ett nytt bud måste vara minst 1 högre och högst så mycket man har', () => {
    const game = war()
    expect(play(game, { type: 'raise', player: 'a', amount: 50 }, at(1000))).toBeUndefined()
    expect(play(game, { type: 'raise', player: 'a', amount: 101 }, at(1000))).toBeUndefined()
    expect(play(game, { type: 'raise', player: 'a', amount: 51.5 }, at(1000))).toBeUndefined()
    expect(play(game, { type: 'raise', player: 'a', amount: 51 }, at(1000))).toBeDefined()
    expect(play(game, { type: 'raise', player: 'a', amount: 100 }, at(1000))).toBeDefined()
  })

  it('den som leder kan inte höja på sig själv', () => {
    expect(play(war(), { type: 'raise', player: 'b', amount: 60 }, at(1000))).toBeUndefined()
  })

  it('saken är såld när ingen har höjt på 10 sekunder, och varje nytt bud startar om nedräkningen', () => {
    let game = war()
    expect(game.coins).toEqual({ a: 100, b: 100, c: 100 })
    expect(play(game, { type: 'timeout' }, at(9999))).toBeUndefined()
    game = play(game, { type: 'raise', player: 'a', amount: 60 }, at(9000))!
    expect(play(game, { type: 'timeout' }, at(18999))).toBeUndefined()
    game = play(game, { type: 'timeout' }, at(19000))!
    expect(game.coins).toEqual({ a: 40, b: 100, c: 100 })
    expect(game.advantages).toEqual({ a: [{ id: 'round-3-peek', kind: 'peek', price: 60 }] })
    expect(play(game, { type: 'raise', player: 'b', amount: 70 }, at(19000))).toBeUndefined()
  })

  it('ett bud efter att tiden gått ut avvisas, även före klockslaget har körts', () => {
    expect(play(war(), { type: 'raise', player: 'a', amount: 60 }, at(10000))).toBeUndefined()
  })

  it('budkrig om olika saker pågår samtidigt med var sin nedräkning', () => {
    const context: RoundContext = { ...ctx(), online: ['a', 'b', 'c'] }
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 10 }, context)!
    game = play(game, { type: 'bid', player: 'b', kind: 'pass', amount: 10 }, context)!
    game = play(game, { type: 'bid', player: 'c', kind: 'pass', amount: 20 }, context)!
    game = play(game, { type: 'raise', player: 'b', amount: 30 }, at(5000))!
    game = play(game, { type: 'timeout' }, at(10000))!
    // Tjuvkika är såld, Friköp går att höja på i fem sekunder till.
    expect(view(game, undefined, 10000).auction!.war).toEqual([
      { kind: 'peek', seat: 1, amount: 10 },
      { kind: 'pass', seat: 2, amount: 30, remaining: 5000 }
    ])
    expect(play(game, { type: 'raise', player: 'c', amount: 31 }, at(10000))).toBeDefined()
    game = play(game, { type: 'timeout' }, at(15000))!
    expect(game.coins).toEqual({ a: 90, b: 70, c: 100 })
    expect(view(game, undefined, 15000).auction!.resolved).toBe(true)
  })

  it('paus fryser nedräkningen', () => {
    let game = war()
    game = play(game, { type: 'pause', player: 'a' }, at(4000))!
    expect(play(game, { type: 'raise', player: 'a', amount: 60 }, at(5000))).toBeUndefined()
    expect(play(game, { type: 'timeout' }, at(60000))).toBeUndefined()
    expect(view(game, undefined, 60000).auction!.war![0]!.remaining).toBe(6000)
    game = play(game, { type: 'resume', player: 'b' }, at(60000))!
    game = play(game, { type: 'resume', player: 'c' }, at(60000))!
    expect(play(game, { type: 'timeout' }, at(65999))).toBeUndefined()
    expect(play(game, { type: 'timeout' }, at(66000))!.coins).toEqual({ a: 100, b: 50, c: 100 })
  })

  it('mobilen ser bara högsta budet på sin egen sak, TV:n alla', () => {
    const game = war()
    expect(view(game, 'a', 1000).auction!.me!.war).toEqual({ high: 50, leading: false, remaining: 9000 })
    expect(view(game, 'b', 1000).auction!.me!.war).toEqual({ high: 50, leading: true, remaining: 9000 })
    expect(view(game, 'c', 1000).auction!.me!.war).toBeUndefined()
    expect(view(game, 'a', 1000).auction!.war).toBeUndefined()
    expect(view(game, undefined, 1000).auction!.war).toEqual([{ kind: 'peek', seat: 2, amount: 50, remaining: 9000 }])
  })
})

// Första varvet börjar också med auktionen, direkt efter Would you rather (#897).
describe('auktion direkt efter Would you rather', () => {
  const afterQuestions = (context = ctx()) => {
    let game = run(newGame(), { type: 'start', players: ['a', 'b', 'c'] })!
    game = play(game, { type: 'host', action: 'introdone' }, context)!
    expect(game.wyr).toBeDefined()
    // Förbi Would you rather och skärmen med vad som har hänt (#946).
    game = play(game, { type: 'host', action: 'skip' }, context)!
    game = play(game, { type: 'host', action: 'skip' }, context)!
    return play(game, { type: 'host', action: 'skip' }, context)!
  }
  const klara = (game: Game, context = ctx()) => {
    for (const player of ['a', 'b', 'c']) game = play(game, { type: 'done', player }, context)!
    return play(game, { type: 'next', player: 'a' }, context)!
  }

  it('öppnas före väntan vid plats 2', () => {
    const game = afterQuestions()
    expect(game.phase).toBe('round-2')
    expect(game.auction).toMatchObject({ bids: [], passed: [] })
    expect(game.wait).toBeUndefined()
    expect(view(game).wyr).toBeUndefined()
  })

  it('när alla har bjudit eller avstått går spelet vidare till redo-steget på plats 2 med Klar och Nästa', () => {
    const context = ctx()
    let game = afterQuestions(context)
    for (const player of ['a', 'b', 'c']) game = play(game, { type: 'pass', player }, context)!
    expect(game.auction?.resolved).toEqual([])
    game = klara(game, context)
    expect(game.phase).toBe('round-2')
    expect(game.auction).toBeUndefined()
    expect(game.wait).toBeUndefined()
    expect(view(game).preparation).toBeDefined()
    expect(game.done).toEqual([])
  })

  it('TV:ns hoppa över går direkt till redo-steget på plats 2, och buden som finns räknas', () => {
    const context = ctx()
    let game: Game = { ...afterQuestions(context), coins: { a: 100 } }
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 10 }, context)!
    game = play(game, { type: 'host', action: 'skip' }, context)!
    expect(game.coins).toEqual({ a: 90 })
    expect(game.phase).toBe('round-2')
    expect(game.auction).toBeUndefined()
    expect(game.wait).toBeUndefined()
    expect(view(game).preparation).toBeDefined()
  })

  it('en fördel köpt här blandas inte ihop med en köpt efter plats 2', () => {
    const context = ctx()
    let game: Game = { ...afterQuestions(context), coins: { a: 100 } }
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 10 }, context)!
    for (const player of ['b', 'c']) game = play(game, { type: 'pass', player }, context)!
    game = unraised(game)
    expect(game.advantages?.a?.[0]?.id).toBe('wyr-peek')
  })

  // Ersatt av #946: larmet har en egen skärm före auktionen och kommer inte tillbaka.
  it('larmet hörs inte under auktionen och spelas inte om efter den', () => {
    const context = ctx()
    const game = afterQuestions(context)
    expect(view(game).story).toBeUndefined()
    // Berättaren säger bara vad sakerna är (#1074).
    expect(view(game).narration).toBe('berattare-auktion')
    const next = play(game, { type: 'host', action: 'skip' }, context)!
    expect(view(next).story).toBeUndefined()
    // Redo-steget kommer direkt efter auktionen (ägaren 2026-12-27), med sitt eget klipp.
    expect(view(next).narration).toBe('berattare-minispel')
  })

  it('utan auktion går spelet direkt till redo-steget', () => {
    const game = afterQuestions(ctx([]))
    expect(game.phase).toBe('round-2')
    expect(game.auction).toBeUndefined()
    expect(game.wait).toBeUndefined()
    expect(view(game).preparation).toBeDefined()
  })
})

// #1074: man ska få veta vad föremålen är. TV:n berättar först, och mobilen kan höra om den valda saken.
describe('föremålen berättas', () => {
  it('TV:n berättar om föremålen medan de dolda buden läggs, sedan tystnar berättaren', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    expect(narration(game)).toBe('berattare-auktion')
    expect(view(game).narrationText).toBe(narrationManuscript()['berattare-auktion'])
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 30 }, context)!
    game = play(game, { type: 'pass', player: 'b' }, context)!
    game = play(game, { type: 'pass', player: 'c' }, context)!
    expect(game.auction?.war).toBeDefined()
    expect(narration(game)).toBeUndefined()
    expect(narration(unraised(game))).toBeUndefined()
  })

  it('TV:ns berättelse beskriver varje sak i utbudet med samma text som mobilen', () => {
    for (const kind of AUCTION_ITEMS) expect(narrationManuscript()['berattare-auktion'], kind).toContain(auctionManuscript()[`fordel-${kind}`])
  })

  it('spelaren får texten om varje sak som säljs', () => {
    const about = view(openAuction(), 'a').auction!.about!
    expect(Object.keys(about)).toEqual(['peek', 'pass'])
    expect(auctionManuscript()['fordel-peek']).toContain(about.peek)
  })
})

// Ägaren 2026-12-28: på telefonen kan man även köpa samtal och uppdrag under auktionen. De syns inte på TV:n.
describe('köp av samtal och uppdrag under auktionen', () => {
  const context = ctx()
  const shop = (game: Game, player?: string) => view(game, player, 0, context.online).call

  it('varje mobil får köpa, men TV:n får inget att visa', () => {
    const game = openAuction(afterWindow(), context)
    expect(shop(game, 'a')).toMatchObject({ price: 50, coins: 100, open: true })
    expect(shop(game)).toBeUndefined()
    expect(view(game, undefined, 0, context.online).auction!.items).toEqual(['peek', 'pass'])
  })

  it('ett köpt uppdrag läggs hos köparen, och auktionen fortsätter', () => {
    const game = play(openAuction(afterWindow(), context), { type: 'buymission', player: 'a' }, context)!
    expect(game.coins!.a).toBe(50)
    expect(game.missions!.a).toHaveLength(1)
    expect(game.auction!.resolved).toBeUndefined()
  })

  it('pengar som ligger i det egna budet går inte att handla för, så saldot blir aldrig negativt', () => {
    let game = play(openAuction(afterWindow(), context), { type: 'bid', player: 'a', kind: 'peek', amount: 60 }, context)!
    expect(shop(game, 'a')).toMatchObject({ coins: 40 })
    expect(play(game, { type: 'buymission', player: 'a' }, context)).toBeUndefined()
    game = play(game, { type: 'bid', player: 'b', kind: 'pass', amount: 50 }, context)!
    game = play(game, { type: 'buymission', player: 'b' }, context)!
    game = play(game, { type: 'pass', player: 'c' }, context)!
    game = unraised(game)
    expect(game.coins).toEqual({ a: 40, b: 0, c: 100 })
  })

  it('när allt är sålt går det inte längre att köpa', () => {
    let game = openAuction(afterWindow(), context)
    for (const player of ['a', 'b', 'c']) game = play(game, { type: 'pass', player }, context)!
    expect(game.auction!.resolved).toBeDefined()
    expect(play(game, { type: 'buymission', player: 'a' }, context)).toBeUndefined()
  })
})

// #1117: ett samtal köpt på auktionen ringer inte mitt i budgivningen utan i detektivstugan.
describe('samtal köpt på auktionen', () => {
  it('väntar till detektivstugan', () => {
    const context = ctx()
    const game = play(openAuction(afterWindow(), context), { type: 'call', player: 'a', villager: 'N05' }, context)!
    const shop = view(game, 'a', 0, context.online).call!
    expect(shop).toMatchObject({ queued: true, open: false })
    expect(shop.active).toBeUndefined()
  })
})

// #1231: Peka ut går bara att använda före julcharader, som spelas en gång. Sedan säljs den inte.
describe('Peka ut efter julcharaderna', () => {
  const rest = ['sorteringskampen', 'gissa-tiden', 'rita-gissa', 'ballongtavling', 'reaktionsfoto', 'saker-pa-det-muntligt', 'saker-pa-det-fysiskt', 'bokstavsgroten'] as const
  // Julcharader på platsen `place` (2–10) i den lottade ordningen.
  const charadesAt = (place: number): Game => ({
    ...afterWindow(), wired: true,
    order: [...rest.slice(0, place - 2), 'julcharader', ...rest.slice(place - 2)]
  })
  const sold: RoundContext['auction'] = ['point']

  it('hålls så länge julcharaderna kommer senare', () => {
    expect(openAuction(charadesAt(4), ctx(sold)).auction!.items).toEqual(['point'])
  })

  it.each([2, 3])('hålls inte när julcharaderna spelades på plats %i, och köpen i stugan finns kvar', place => {
    const window = charadesAt(place)
    expect(view(window, 'a', 0).call).toMatchObject({ open: true })
    const game = openAuction(window, ctx(sold))
    expect(game.auction).toBeUndefined()
    expect(game.wait).toBeUndefined()
  })

  it('andra saker säljs fortfarande', () => {
    expect(openAuction(charadesAt(2), ctx(AUCTION_ITEMS)).auction!.items).toEqual(['reveal', 'peek', 'pass', 'hacker'])
  })

  it.each([2, 5])('auktionen efter Would you rather säljer Peka ut när julcharaderna är på plats %i', place => {
    const news: Game = { ...charadesAt(place), phase: 'round-2', wait: undefined, news: true }
    expect(play(news, { type: 'host', action: 'skip' }, ctx(sold))!.auction).toMatchObject({ items: ['point'], opening: true })
  })
})
