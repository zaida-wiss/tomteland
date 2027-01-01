import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { narrationManuscript } from './narration.js'
import { NISSAR } from './nisseTexter.js'
import { nameClip } from './quips.js'
import { raceCloses } from './race.js'
import { skatingCloses, type Obstacle } from './skating.js'

// #1108: berättaren skojar när någon åker ut. Testgräns: play() och view() med styrd klocka.
let now = 1000
let draw = 0
const players = ['a', 'b', 'c']
const context = () => ({ now, online: players, draw: (max: number) => draw % max })
const run = (game: Game, command: Command) => {
  const next = play(game, command, context())
  if (!next) throw new Error('nekat: ' + JSON.stringify(command))
  return next
}
/** Alla i samma heat, som när man är minst sex: under det åker man ensam (#1143), och reglerna för ett delat heat prövas här. */
const together = (game: Game): Game => ({ ...game, race: { ...game.race!, heats: [game.players], racers: Object.fromEntries(game.players.map(p => [p, { ...Object.values(game.race!.racers)[0]! }])) } })
function start(minigame: 'skridskolopp' | 'skridskor') {
  now = 1000
  draw = 0
  let game = run(newGame(), { type: 'start', players, mode: 'mini' })
  game = run(game, { type: 'host', action: 'pick', minigame })
  for (const player of players) game = run(game, { type: 'ready', phase: game.phase, player })
  // Sedan ställer alla upp sig tillsammans (#1159).
  for (const player of players) game = run(game, { type: 'ready', phase: game.phase, player })
  if (game.race) game = together(game)
  now = (game.race ?? game.skating)!.start
  return run(game, { type: 'timeout' })
}
const quip = (game: Game) => {
  const id = view(game, undefined, now).narration?.split('+').pop()
  return id && /^berattare-(drivan|krasch)-/.test(id) ? id : undefined
}
const clips = (prefix: string) => Object.keys(narrationManuscript()).filter(id => id.startsWith(prefix))
const lean = (game: Game, player: string) => run(game, { type: 'lean', leans: [{ player, side: 'left', at: now }] })
/** Går tills `count` spelare har åkt ut. */
function fall(game: Game, count: number) {
  while (view(game, undefined, now).race!.racers.filter(r => r.out).length < count) {
    now = raceCloses(game.race!)
    game = run(game, { type: 'timeout' })
  }
  return game
}
/** Byter spår tills det första hindret är av sorten `kind` och åker rakt in i det. */
function crash(game: Game, player: string, kind: Obstacle['kind']) {
  const first = game.skating!.track[0]!.at
  const goal = game.skating!.track.find(o => o.at === first && o.kind === kind)!.lane
  while (game.skating!.skaters[player]!.lane !== goal) game = run(game, { type: 'skate', moves: [{ player, move: goal < game.skating!.skaters[player]!.lane ? 'left' : 'right', at: now }] })
  while (!game.skating!.skaters[player]!.out) {
    now = skatingCloses(game.skating!)
    game = run(game, { type: 'timeout' })
  }
  return game
}

describe('berättarens skämt i skridskoloppet', () => {
  it('har ungefär åtta korta repliker om snödrivan', () => {
    expect(clips('berattare-drivan-').length).toBeGreaterThanOrEqual(8)
  })

  it('säger en replik när någon åker ut, med texten på TV:n, och tystnar när den är sagd', () => {
    let game = start('skridskolopp')
    expect(quip(game)).toBeUndefined()
    game = fall(lean(game, 'a'), 1)
    const clip = quip(game)!
    expect(clip).toMatch(/^berattare-drivan-/)
    expect(view(game, undefined, now).skamt?.text).toBe(narrationManuscript()[clip])
    game = run(game, { type: 'narrated', clip })
    expect(quip(game)).toBeUndefined()
  })

  it('staplar inte: faller en till medan repliken sägs byts den inte', () => {
    let game = start('skridskolopp')
    game = lean(game, 'a')
    now += 300
    game = lean(game, 'b')
    game = fall(game, 1)
    const clip = quip(game)!
    draw = 3
    game = fall(game, 2)
    expect(quip(game)).toBe(clip)
  })

  it('riktar skämtet till den som åkte ut', () => {
    const game = fall(lean(start('skridskolopp'), 'b'), 1)
    const spoken = view(game, undefined, now, ['Pulka-Nisse', 'Kanel-Nisse', 'Snurr-Nisse'])
    expect(spoken.skamt?.seat).toBe(2)
    expect(narrationManuscript()[spoken.narration!.split('+')[0]!]).toBe('Kanel-Nisse!')
  })

  // Kroppens 30 namn gäller i hela spelet (beslut 2026-12-28), de 30 tokiga kan väljas i Bara minispel.
  it('har ett namnklipp för alla trettio nissars fasta namn och för de trettio tokiga', () => {
    expect(clips('berattare-namn-')).toHaveLength(60)
    for (const { namn } of Object.values(NISSAR)) expect(narrationManuscript()[nameClip(namn)!]).toBe(`${namn}!`)
  })

  // Mobiler som gungar hela tiden får inte hålla klockan borta från dem som inte gör något.
  it('märker avåkningen också när bara de andras skär kommer in', () => {
    let game = lean(start('skridskolopp'), 'a')
    now += 5000
    game = lean(game, 'b')
    expect(game.race!.racers.a!.out).toBeDefined()
    expect(quip(game)).toBeDefined()
  })

  it('säger aldrig samma replik två gånger i rad', () => {
    let game = start('skridskolopp')
    game = fall(lean(game, 'a'), 1)
    const first = quip(game)!
    game = run(game, { type: 'narrated', clip: first })
    // Den första reser sig (#1399) innan den andra åker i drivan.
    game = lean(game, 'b')
    while (!game.race!.racers.b!.out) { now = raceCloses(game.race!); game = run(game, { type: 'timeout' }) }
    expect(game.race!.racers.a!.out).toBeUndefined()
    expect(quip(game)).toBeDefined()
    expect(quip(game)).not.toBe(first)
  })
})

describe('berättarens tips till den som inte får fart', () => {
  const tip = (game: Game) => {
    const id = view(game, undefined, now).narration?.split('+').pop()
    return id?.startsWith('berattare-tips-') ? id : undefined
  }
  const at = (game: Game, ms: number) => {
    while (raceCloses(game.race!) <= game.race!.start + ms) { now = raceCloses(game.race!); game = run(game, { type: 'timeout' }) }
    now = game.race!.start + ms
    return game
  }
  const said = (game: Game) => run(game, { type: 'narrated', clip: view(game, undefined, now).narration! })

  it('säger tipset efter några sekunder, till en viss nisse', () => {
    let game = start('skridskolopp')
    game = at(game, 3000)
    expect(tip(game)).toBeUndefined()
    game = at(game, 6500)
    expect(tip(game)).toBe('berattare-tips-still')
    expect(view(game, undefined, now)).toMatchObject({ skamt: { seat: 1, text: narrationManuscript()['berattare-tips-still'] } })
    // Nissenamnet sägs före tipset, som två klipp i följd.
    const spoken = view(game, undefined, now, ['Pulka-Nisse', 'Kanel-Nisse', 'Snurr-Nisse']).narration!
    expect(spoken.split('+').map(id => narrationManuscript()[id])).toEqual(['Pulka-Nisse!', narrationManuscript()['berattare-tips-still']])
    // TV:ns besked om att hela repliken är sagd godtas, och ett eget namn utan klipp sägs inte.
    expect(view(game, undefined, now, ['Någon annan']).narration).toBe('berattare-tips-still')
    game = run(game, { type: 'narrated', clip: spoken })
    expect(tip(game)).toBeUndefined()
  })

  it.each(['small', 'unseen'] as const)('anpassar tipset efter orsaken: %s', trouble => {
    let game = start('skridskolopp')
    for (const player of players) game = run(game, { type: 'lean', leans: [{ player, side: 'mid', trouble, at: now }] })
    game = at(game, 6500)
    expect(tip(game)).toBe(trouble === 'small' ? 'berattare-tips-sma' : 'berattare-tips-syns')
  })

  it('upprepar inte tätt, och en spelare får bara ett tips per heat', () => {
    let game = at(start('skridskolopp'), 6500)
    game = said(game)
    game = at(game, 9000)
    expect(tip(game)).toBeUndefined()
    game = at(game, 16000)
    expect(game.race!.tip!.player).toBe('b')
    game = at(said(game), 26000)
    game = at(said(game), 40000)
    expect(tip(game)).toBeUndefined()
  })

  it('tiger för den som har fart', () => {
    let game = start('skridskolopp')
    for (let t = 500; t <= 8000; t += 500) {
      game = at(game, t)
      for (const player of players) game = run(game, { type: 'lean', leans: [{ player, side: t % 1000 ? 'left' : 'right', at: now }] })
    }
    expect(tip(game)).toBeUndefined()
  })

  it('kommer aldrig ovanpå ett skämt om snödrivan', () => {
    let game = start('skridskolopp')
    game = fall(lean(game, 'a'), 1)
    const clip = quip(game)!
    game = at(game, now - game.race!.start + 2000)
    expect(view(game, undefined, now).narration).toBe(clip)
  })
})

describe('berättarens skämt på skridskobanan med hinder', () => {
  it('märker kraschen också när bara de andras rörelser kommer in', () => {
    let game = start('skridskor')
    now += 8000
    game = run(game, { type: 'skate', moves: [{ player: 'b', move: 'left', at: now }] })
    expect(game.skating!.skaters.a!.out).toBeDefined()
    expect(quip(game)).toBeDefined()
  })

  it.each<Obstacle['kind']>(['line', 'branch', 'hole', 'drift'])('väljer en replik efter hindret: %s', kind => {
    expect(clips(`berattare-krasch-${kind}-`).length).toBeGreaterThanOrEqual(3)
    const game = crash(start('skridskor'), 'a', kind)
    expect(quip(game)).toMatch(new RegExp(`^berattare-krasch-${kind}-`))
    expect(view(game, undefined, now).skamt?.text).toBe(narrationManuscript()[quip(game)!])
  })
})

// Ägaren 2026-12-28 (#1159): skäret är diagonalt, så berättaren säger inte längre ”gunga”.
describe('berättarens tips om skären', () => {
  it('lär ut hand och ben, inte att gunga', () => {
    const tips = Object.entries(narrationManuscript()).filter(([id]) => id.startsWith('berattare-tips-')).map(([, text]) => text)
    expect(tips.join(' ')).not.toMatch(/gung/i)
    expect(tips.join(' ')).toMatch(/handen/)
  })
})
