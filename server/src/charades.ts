import { randomInt } from 'node:crypto'
import type { MinigameView, Tone } from '@tomteland/shared'
import type { Game } from './engine.js'
import type { Kind } from './auction.js'
import { TRAITS } from './wyr.js'
import { cardSymbols, type CardList } from './charadeCards.js'
import { splitTeams } from './drawingMatch.js'
import { remember, turnsFor, wanted } from './turns.js'
import { sharedPoints, showPoints, timePoints } from './timePoints.js'

export type RoundContext = {
  now: number
  online: string[]
  /** Sant när de byggda minispelen ska spelas på sina platser. Annars julcharader överallt. */
  wired?: boolean
  /** Slumpar ett tal från 0 till size - 1. Tester styr utfallet med den. */
  draw?: (size: number) => number
  /** Fördelarna som får säljas på nästa auktion (#491). Tom eller saknad: ingen auktion. */
  auction?: Kind[]
  /** Byns allergier (#1148), lottade före mysteriet så att ledtrådarna stämmer (#904). */
  allergies?: import('./clues.js').Allergies
  // Spelare som har valt barn (#544). De får barnfraser i stället för jargongens.
  child?: string[]
}

export type Charade = {
  actor: string
  participants: string[]
  prompt: string
  played: string[]
  deadline: number
  frozen?: number
  finished: boolean
  // De som har valt rätt kort, i den ordning de tryckte (#974).
  // Saknas i spel som sparades före dess.
  correct?: string[]
  /** Poängen för var och en av de rätta, i samma ordning (#1218). Blir tomtepengar när minispelet är slut (#974). */
  won?: number[]
  // Bildkorten (#906): listan frasen kommer ur och varje gissares egna kort, som id.
  list: CardList
  cards: Record<string, string[]>
  // Fel tryck (#906): klockans återstående tid när spelarens lås släpper. Står stilla under paus, som klockan.
  locks?: Record<string, number>
  // Över tio spelare (ägaren 2026-12-27) visar ett i varje lag samtidigt. `actor`, `prompt` och `list` är det första lagets.
  acts?: Act[]
  // Varje gissares senaste valda kort, för utfallet på TV:n. Saknas i spel som sparades före dess.
  picks?: Record<string, string>
  /** De som har använt Friköp på den här omgången (#557). De lottas inte igen. */
  passed?: string[]
}

export type Act = { team: number, actor: string, prompt: string, list: CardList, players: string[] }

// Lagets charad för en spelare. Utan lag finns bara en.
export const actsOf = (round: Charade): Act[] =>
  round.acts ?? [{ team: 0, actor: round.actor, prompt: round.prompt, list: round.list, players: round.participants }]
const actOf = (round: Charade, player: string | undefined) => actsOf(round).find(act => act.players?.includes(player!)) ?? actsOf(round)[0]!
export const isActor = (round: Charade, player: string) => actsOf(round).some(act => act.actor === player)

// Julcharader utan lag (#974): alla gissar själva, poängen summeras över charaderna och delas ut efteråt.
export type Series = {
  turns: number
  index: number
  // De som var med när minispelet började. Andra är åskådare.
  players: string[]
  // Högst sex spelare (#1011): de turas om i fast ordning. Fler lottas, sex olika.
  order?: string[]
  // Poäng och, när minispelet är slut, utdelade tomtepengar per plats (0-baserat).
  points: number[]
  shown: string[]
  done?: boolean
  payouts?: number[]
  // Över tio spelare: lagen, fasta under hela minispelet.
  teams?: string[][]
  // Bara de här visar, när den som styr TV:n har valt det (#1288).
  actors?: string[]
}

// Sex omgångar oavsett antal spelare (ägaren 2026-12-27, #1011).
const turnCount = 6
const minPresent = 2

// Fraserna står i docs/specs/minispel/JULCHARADER_FRASER.md (godkända 2026-12-23, #552). Ändra båda.
export const charadePrompts: Record<Tone, string[]> = {
  family: ['Kasta en snöboll', 'Klä en julgran', 'Åka pulka', 'Öppna ett paket', 'Bygga en snögubbe', 'Baka pepparkakor', 'Tända ett adventsljus', 'Åka skridskor', 'Slå in ett paket', 'Hänga upp en julstrumpa', 'Dansa runt granen', 'Skotta snö', 'Dricka varm choklad', 'Bära hem en gran', 'Öppna en lucka i julkalendern', 'Göra en snöängel', 'Skriva önskelista till tomten', 'Knäcka en nöt', 'Rulla köttbullar', 'Lägga pussel', 'Klappa en ren', 'Sjunga i ett luciatåg', 'Smyga på tomten', 'Åka skidor', 'Ta på sig för många tröjor', 'Vänta på att få öppna paketen', 'Bygga ett pepparkakshus', 'Titta på tv i soffan med en filt', 'Skala en apelsin', 'Ta ett familjefoto framför granen'],
  traditional: ['En ren drar en tung släde', 'Hänga en stjärna i grantoppen', 'Doppa en pepparkaka i mjölk', 'Sätta en morotsnäsa på en snögubbe', 'Tomten klättrar upp ur skorstenen', 'Lucia går med ljus i håret', 'Röra i en stor grötgryta', 'Hitta mandeln i gröten', 'Ställa ut gröt till gårdstomten', 'Doppa bröd i julgrytan', 'Stöpa ljus', 'Hugga en gran i skogen', 'Åka släde med bjällror', 'Griljera en julskinka', 'Binda en krans av granris', 'Tomten delar ut klappar', 'Läsa ett julklappsrim', 'Koka knäck', 'Fläta en julgranskorg', 'Kasta ut granen på tjugondag Knut', 'Tomten kammar sitt skägg', 'Hänga upp en kärve till fåglarna', 'Baka lussekatter', 'Tända fyra ljus i adventsstaken', 'En stjärngosse tappar sin strut', 'Bära in ved till spisen', 'Spela julpsalm på orgel', 'Tomten läser en lång önskelista', 'Lägga in sill', 'Dansa långdans genom hela huset'],
  playful: ['Halka på en pepparkaka', 'Fånga en flygande julskinka', 'En ren nyser i tomtens skägg', 'En nisse trasslar in sig i julgransglitter', 'Bada i en skål med gröt', 'Tomten fastnar i skorstenen', 'En snögubbe får solsting', 'Dansa tango med en julgran', 'En nisse åker rutschkana i sås', 'Jaga en köttbulle som rullar iväg', 'En ren försöker köra bil', 'Tomten har glömt byxorna', 'Tugga knäck så att tänderna fastnar', 'Slå in en katt som inte vill', 'En nisse gömmer sig i en strumpa', 'Granen ramlar gång på gång', 'Låtsas gilla en ful julklapp', 'En pepparkaksgubbe rymmer från plåten', 'Tomten provar för små skor', 'Sjunga julsång med munnen full av lussekatt', 'En snögubbe letar efter sin näsa', 'Åka slalom på en ostbricka', 'En nisse kittlar tomten', 'Brottas med en julgransfot', 'En ren vill sova i din säng', 'Äta glögg med gaffel', 'Öppna ett paket med för mycket tejp', 'Tomten övar på sitt hoho', 'En nisse blåser upp en jättestor ballong', 'Äta julmat som smakar konstigt']
}

// Barn får egna, lättare fraser i alla jargonger (beslut 2026-12-23, #558).
export const childPrompts: string[] = ['Tomten', 'En ren', 'En snögubbe', 'En nisse som smyger', 'En katt', 'En pingvin', 'En isbjörn', 'En fågel som flyger', 'En hare som hoppar', 'En ängel', 'Kasta snöboll', 'En björn som sover', 'Åka tåg', 'Klappa en hund', 'Titta i ett paket', 'Äta gröt', 'Borsta tänderna', 'Sova', 'Frysa', 'Dansa', 'Rulla en stor snöboll', 'Baka en kaka', 'Blåsa ut ett ljus', 'Ta på sig mössa och vantar', 'Dricka saft', 'Fånga snöflingor', 'Bära ett tungt paket', 'Klä granen', 'Halka på isen', 'Vinka hejdå']

const allPrompts = [...new Set([...Object.values(charadePrompts).flat(), ...childPrompts])]

// Manus för förinspelade nissröster. Bara speltext som krävs för uppdraget, aldrig status.
export function charadeManuscript(): Record<string, string> {
  return {
    'charad-visa': 'Det är din tur. Utan att prata ska du få dina medspelare att gissa vad du gör.',
    'charad-gissa': 'Nu är det någon annans tur att göra charader. Försök gissa vad som händer.',
    ...Object.fromEntries(allPrompts.map((text, index) => [`charad-uppdrag-${index + 1}`, text]))
  }
}

function speech(round: Charade, player: string | undefined): string[] | undefined {
  if (!player || !round.participants.includes(player)) return
  const act = actOf(round, player)
  if (player !== act.actor) return ['charad-gissa']
  return ['charad-visa', promptClip(act.prompt)]
}

// Nedräkning 3-2-1, sedan 10 sekunders läsning och en timer på 2 minuter.
const countdownTime = 3000
const readingTime = 10000
const playTime = 120000
// Fel kort låser spelaren så länge (#906, ägaren 2026-12-27).
const lockTime = 10000
const adultCards = 20
const childCards = 10

// Klippet heter efter frasens plats bland alla fraser, samma nummer som i charadeManuscript().
const promptClip = (prompt: string) => `charad-uppdrag-${allPrompts.indexOf(prompt) + 1}`

const listOf = (list: CardList) => list === 'child' ? childPrompts : charadePrompts[list]
const cardId = (list: CardList, index: number) => `${list}-${String(index + 1).padStart(2, '0')}`
function card(id: string) {
  const [list, number] = id.split('-') as [CardList, string]
  const index = Number(number) - 1
  const text = listOf(list)[index]
  return { id, text, symbol: cardSymbols[list][index], clip: promptClip(text) }
}

// Spel sparade före bildkorten saknar listan. Då visas svaret utan bild.
function answerCard({ list, prompt }: Pick<Charade, 'list' | 'prompt'>) {
  const index = list ? listOf(list).indexOf(prompt) : -1
  if (index < 0) return undefined
  const { id, symbol } = card(cardId(list, index))
  return { id, symbol }
}

// Varje gissare får det rätta kortet och slumpade andra ur samma lista, utan dubbletter och i slumpad ordning.
function deal(list: CardList, prompt: string, guessers: string[], context: RoundContext): Record<string, string[]> {
  const draw = context.draw ?? randomInt
  const correct = listOf(list).indexOf(prompt)
  return Object.fromEntries(guessers.map(player => {
    const others = listOf(list).map((_, index) => index).filter(index => index !== correct)
    const count = context.child?.includes(player) ? childCards : adultCards
    const hand = [correct]
    while (hand.length < count && others.length) hand.push(...others.splice(draw(others.length), 1))
    hand.splice(draw(hand.length), 0, ...hand.splice(0, 1))
    return [player, hand.map(index => cardId(list, index))]
  }))
}
export function startCharade(game: Game, context: RoundContext): Charade | undefined {
  const participants = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || participants.length < 2) return
  return prompted(game, inTurn(game, participants)[0], participants, context)
}

// Deltagarna i turordning: efter den som visade senast. Den utpekade går före turordningen och lotten (#493).
function inTurn(game: Game, participants: string[]): string[] {
  const offset = game.minigame ? game.players.indexOf(game.minigame.actor) + 1 : 0
  const order = [...game.players.slice(offset), ...game.players.slice(0, offset)].filter(p => participants.includes(p))
  const pointed = game.pointing?.target
  // Den som betalade för att slippa visar inte först, även om ingen ny valdes (#494).
  const first = Math.max(0, pointed ? order.indexOf(pointed) : order.findIndex(p => !game.pointing?.escaped?.includes(p)))
  return [...order.slice(first), ...order.slice(0, first)]
}

// Flera lag: varje lag får sin egen visande, fras och sina egna kort, med samma klocka.
function together(game: Game, cast: { team: number, actor: string, players: string[] }[], context: RoundContext): Charade {
  let played = game.minigame?.played ?? []
  const rounds = cast.map(({ actor, players }) => {
    const round = prompted({ ...game, minigame: { ...game.minigame!, played } }, actor, players, context)
    played = round.played
    return round
  })
  const acts = cast.map((entry, i) => ({ ...entry, prompt: rounds[i]!.prompt, list: rounds[i]!.list }))
  return {
    ...rounds[0]!, played, acts,
    participants: cast.flatMap(entry => entry.players),
    cards: Object.assign({}, ...rounds.map(round => round.cards))
  }
}

// Ett uppdrag ur kortleken. Kortleken börjar om när uppdragen är slut, men aldrig med det nyss spelade.
function prompted(game: Game, actor: string, participants: string[], context: RoundContext): Charade {
  const played = game.minigame?.played ?? []
  // Den visande får barnfraser om hen har valt barn, annars spelets jargong. Ingen fras upprepas
  // i spelet så länge det finns oanvända kvar. När de är slut börjar det om, men aldrig med det nyss spelade.
  const list: CardList = context.child?.includes(actor) ? 'child' : game.mystery?.tone ?? 'family'
  const all = listOf(list)
  const unused = all.filter(prompt => !played.includes(prompt))
  const deck = unused.length ? unused : all.filter(prompt => prompt !== played.at(-1))
  const prompt = deck[randomInt(deck.length)]
  return {
    actor, participants, list, cards: deal(list, prompt, participants.filter(p => p !== actor), context),
    prompt, played: [...played, prompt], deadline: context.now + countdownTime + readingTime + playTime, finished: false, correct: []
  }
}

// De i laget som får visa: de valda, eller alla när ingen av dem är kvar.
function able(players: string[], actors?: string[]): string[] {
  const chosen = players.filter(p => actors?.includes(p))
  return chosen.length ? chosen : players
}

// Upp till sex spelare turas om i fast ordning tills sex charader är spelade. Fler lottas (julcharader.md).
export function startCharades(game: Game, context: RoundContext): Game {
  const participants = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  // Poängen från en tidigare runda ska inte följa med till den här.
  if (!game.phase.startsWith('round-') || participants.length < minPresent) return { ...game, series: undefined, minigame: undefined }
  // Förra rundans minispel ligger kvar tills nu, så att inga fraser upprepas.
  const chosen = game.actors?.filter(p => participants.includes(p))
  const actors = chosen?.length ? chosen : undefined
  const teams = splitTeams(participants, context.draw ?? randomInt, actors)
  // Så många turer att alla som visar hinner (#1288).
  const largest = Math.max(...teams.map(team => able(team, actors).length))
  return nextTurn({
    ...game,
    series: {
      players: participants, turns: turnsFor(game, largest, turnCount), index: 0, shown: [], points: game.players.map(() => 0),
      ...actors && { actors },
      ...teams.length > 1 ? { teams } : participants.length <= turnCount && { order: inTurn(game, participants) }
    }
  }, context)
}

// Nedräkningen och läsningen (#557): så länge har ingen sett charaden visas.
const showing = (round: Charade, now: number) => timeLeft(round, now) <= playTime

// De i samma lag som kan lottas i den här omgången när `player` använder Friköp (#557). Tom: det går inte.
export function swapCandidates(game: Game, player: string, now: number, online?: string[]): string[] {
  const round = game.minigame
  if (!game.series || !round || round.finished || game.paused || !isActor(round, player) || showing(round, now)) return []
  const team = round.acts ? actOf(round, player).players : round.participants
  return able(team, game.series.actors).filter(p => p !== player && !game.left.includes(p) && !round.passed?.includes(p) && (!online || online.includes(p)))
}

// Friköp för den lottade (#557): en ny i samma lag, enligt samma regler, med egen fras. Klockan börjar om.
export function swapActor(game: Game, player: string, context: RoundContext): Game | undefined {
  const candidates = swapCandidates(game, player, context.now, context.online)
  if (!candidates.length) return
  const round = game.minigame!
  const series = game.series!
  const act = actOf(round, player)
  const shown = [...series.shown]
  shown.splice(shown.lastIndexOf(player), 1)
  const before = { ...game, series: { ...series, shown } }
  const team = series.teams?.[act.team]
  const order = series.teams ? team!.length <= turnCount ? team : undefined : series.order
  const actor = order ? rotate(before, order, candidates) : draw(before, candidates, context)
  const fresh = prompted(game, actor, round.acts ? act.players : round.participants, context)
  const passed = [...round.passed ?? [], player]
  let minigame: Charade = { ...fresh, passed }
  if (round.acts) {
    const acts = round.acts.map(each => each.actor === player ? { ...each, actor, prompt: fresh.prompt, list: fresh.list } : each)
    const cards = { ...round.cards, ...fresh.cards }
    delete cards[actor]
    const { actor: first, prompt, list } = acts[0]!
    minigame = { ...round, actor: first, prompt, list, acts, cards, played: fresh.played, deadline: fresh.deadline, passed }
  }
  return { ...game, series: { ...series, shown: [...shown, actor] }, minigame }
}

// Startar nästa charad. Den som har lämnat visar ingen. Är alla spelade, eller färre än två kvar, delas pengarna ut.
// Har för många tappat nätet pausas spelet i stället, så att charaden finns kvar när de är tillbaka.
export function nextTurn(game: Game, context: RoundContext): Game {
  const series = game.series!
  const present = playing(game)
  const index = series.index
  if (index >= series.turns || present.length < minPresent) return endCharades(game)
  // Ett lag med färre än två kvar står över.
  const cast = (series.teams ?? [series.players]).flatMap((all, team) => {
    const players = all.filter(p => present.includes(p))
    if (players.length < minPresent) return []
    const order = series.teams ? all.length <= turnCount ? all : undefined : series.order
    const eligible = able(players, series.actors)
    return [{ team, players, actor: order ? rotate(game, order, eligible) : draw(game, eligible, context) }]
  })
  if (!cast.length) return endCharades(game)
  const ready = cast.every(act => context.online.includes(act.actor) && act.players.filter(p => context.online.includes(p)).length >= minPresent)
  // En charad som börjar under paus, när den som visade lämnade, fryses direkt.
  return syncCharade({
    ...game,
    ...!ready && !game.paused && { paused: true, starters: [] },
    series: { ...series, shown: [...series.shown, ...cast.map(act => act.actor)] },
    minigame: series.teams ? together(game, cast, context) : prompted(game, cast[0]!.actor, present, context)
  }, context)
}

// Turas om: den som har visat minst, i fast ordning. Med fyra eller fler går de extra omgångarna
// först till dem som gärna står i centrum (#556). Vid två och tre visar alla lika ofta (#577).
function rotate(game: Game, order: string[], present: string[]): string {
  const { shown } = game.series!
  const times = (player: string) => shown.filter(p => p === player).length
  // Först får alla sina säkra turer (#1288). De extra går sedan först till dem som gärna står i centrum.
  const done = (player: string) => times(player) >= wanted(game) ? 1 : 0
  const later = (player: string) => order.length > 3 && done(player) && stillsam(game)(player) ? 1 : 0
  return order.filter(p => present.includes(p))
    .sort((a, b) => done(a) - done(b) || later(a) - later(b) || times(a) - times(b))[0]!
}

// Lotten: den som inte visat än, helst någon ansluten som gärna står i centrum (#556). Den utpekade går före (#493).
function draw(game: Game, present: string[], context: RoundContext): string {
  const shown = game.series!.shown
  const unshown = present.filter(p => !shown.includes(p))
  const paid = shown.length ? [] : game.pointing?.escaped ?? []
  // Den som har visat minst går först (#1288), och bland dem de som inte fick visa förra gången.
  const times = (player: string) => shown.filter(p => p === player).length
  const least = Math.min(...present.map(times))
  const fewest = present.filter(p => times(p) === least)
  const free = [fewest, present].map(list => list.filter(p => !paid.includes(p))).find(list => list.length) ?? present
  const waiting = free.filter(p => game.waited?.includes(p))
  const candidates = waiting.length ? waiting : free
  const online = candidates.filter(p => context.online.includes(p))
  const pointed = game.pointing?.target
  if (pointed && unshown.includes(pointed)) return pointed
  const bold = online.filter(p => !stillsam(game)(p))
  const pool = bold.length ? bold : online.length ? online : candidates
  return pool[randomInt(pool.length)]!
}

// Stillsam är den som har 0 poäng för Extraversion i Would you rather (#556). Saknas poäng är man okej med att visa.
const extraversion = TRAITS.indexOf('Extraversion')
export const stillsam = (game: Game) => (player: string) => game.traits?.[player]?.[extraversion] === 0

const playing = (game: Game) => game.series!.players.filter(p => !game.left.includes(p))

// Efter en charad visas resultatet tills alla har tryckt Klar. Efter den sista delas tomtepengarna ut.
export function advanceSeries(game: Game): Game {
  const series = game.series
  if (!series || series.done || !game.minigame?.finished) return game
  const present = playing(game)
  // Ett resultat med för få kvar för en charad till väntar inte på Klar.
  if (game.summary && !(game.summary === 'round' && present.length < minPresent)) return game
  const more = present.length >= minPresent && series.index + 1 < series.turns
  return more ? { ...game, summary: 'round', done: [] } : endCharades(game)
}

// Klar på resultatet: nästa charad.
export function leaveCharadeResult(game: Game, context: RoundContext): Game {
  return nextTurn({ ...game, summary: undefined, done: [], series: { ...game.series!, index: game.series!.index + 1 } }, context)
}

// Minispelet är slut: poängen från alla charader blir tomtepengar (#1397).
// Den som har lämnat får inget.
export function endCharades(game: Game): Game {
  const series = game.series
  if (!series || series.done) return game
  if (game.short) game = { ...game, waited: remember(game.waited, series.players, series.shown) }
  const stays = (player: string) => !game.left.includes(player)
  // En charad som avbröts för att de andra lämnade räknas inte för den som visade.
  const round = game.minigame
  const broken = round ? actsOf(round).filter(act => !act.players.some(p => round.correct?.includes(p)) && act.players.filter(p => stays(p)).length < 2).map(act => act.actor) : []
  // Delat på de charader man hade chansen i, så att antalet turer inte ger fler poäng (#1242).
  const payouts = game.players.map((player, seat) => {
    const team = series.teams?.find(members => members.includes(player)) ?? series.players
    const guesses = series.shown.filter(actor => team.includes(actor) && actor !== player).length
    return stays(player) ? sharedPoints(series.points[seat]!, guesses, series.shown.filter(actor => actor === player).length - (broken.includes(player) ? 1 : 0)) : 0
  })
  const coins = { ...game.coins }
  game.players.forEach((player, seat) => { if (payouts[seat]) coins[player] = (coins[player] ?? 0) + payouts[seat]! })
  return { ...game, ...payouts.some(Boolean) && { coins }, series: { ...series, done: true, payouts } }
}

export function syncCharade(game: Game, context: RoundContext): Game {
  const round = game.minigame
  if (!round || round.finished) return game
  const participants = round.participants.filter(p => !game.left.includes(p) &&
    (game.paused || round.frozen === undefined || context.online.includes(p)))
  // Ett lags charad utgår om den som visar lämnar eller ingen kan gissa. Utan någon kvar är omgången slut.
  const acts = actsOf(round).map(act => ({ ...act, players: act.players.filter(p => participants.includes(p)) }))
    .filter(act => act.players.includes(act.actor) && act.players.length >= 2)
  if (!acts.length) return { ...game, minigame: { ...round, participants, finished: true } }
  if (round.acts && (acts.length !== round.acts.length || participants.length !== round.participants.length)) {
    const kept = acts.flatMap(act => act.players)
    const { actor, prompt, list } = acts[0]!
    return syncCharade({ ...game, minigame: { ...round, actor, prompt, list, acts, participants: kept } }, context)
  }
  if (game.paused && round.frozen === undefined) {
    return { ...game, minigame: { ...round, frozen: timeLeft(round, context.now) } }
  }
  if (!game.paused && round.frozen !== undefined) {
    const { frozen, ...rest } = round
    return { ...game, minigame: { ...rest, participants, deadline: context.now + frozen } }
  }
  const next = participants.length === round.participants.length ? round : { ...round, participants }
  // Alla anslutna har gissat rätt: charaden är slut. En frånkopplad väntas inte in (#974).
  if (!game.paused && allSolved(next, context)) return { ...game, minigame: { ...next, finished: true } }
  return next === round ? game : { ...game, minigame: next }
}

function allSolved(round: Charade, context: RoundContext): boolean {
  const correct = round.correct ?? []
  return !!correct.length && round.participants.every(p => isActor(round, p) || correct.includes(p) || !context.online.includes(p))
}

const timeLeft = (round: Charade, now: number) => round.frozen ?? Math.max(0, round.deadline - now)

// Rundan avslutas av klockan, om ingen har valt rätt kort före det.
export function closesAt(round: Charade): number {
  return round.deadline
}

export function timeout(game: Game, context: RoundContext): Game | undefined {
  const round = game.minigame
  if (!round || round.finished || game.paused || closesAt(round) > context.now) return
  return { ...game, minigame: { ...round, finished: true } }
}

// Ett tryck på ett kort (#906): rätt kort ger poäng, fel kort låser spelaren. Bara medan klockan går.
export function guessCard(game: Game, player: string, id: string, context: RoundContext): Game | undefined {
  const round = game.minigame
  if (!round || round.finished || game.paused || game.left.includes(player) || isActor(round, player) || round.correct?.includes(player) ||
      !round.participants.includes(player) || !round.cards[player]?.includes(id)) return
  const left = timeLeft(round, context.now)
  const lock = round.locks?.[player]
  if (left <= 0 || left > playTime || lock !== undefined && left > lock) return
  const picks = { ...round.picks, [player]: id }
  if (card(id).text !== actOf(round, player).prompt) return { ...game, minigame: { ...round, picks, locks: { ...round.locks, [player]: left - lockTime } } }
  const points = [...game.series?.points ?? game.players.map(() => 0)]
  const reward = timePoints(playTime - left, playTime)
  const next = { ...round, picks, correct: [...round.correct ?? [], player], won: [...round.won ?? [], reward] }
  points[game.players.indexOf(player)]! += reward
  // Den första som gissar rätt är den bästa. Den som visar får hälften av det.
  const act = actOf(round, player)
  if (!round.correct?.some(p => actOf(round, p).actor === act.actor)) points[game.players.indexOf(act.actor)]! += showPoints(reward)
  // Att alla nu har rätt avgörs av syncCharade, som körs efter varje kommando.
  return { ...game, minigame: next, ...game.series && { series: { ...game.series, points } } }
}

// Felen i utfallet: varje kort med platserna som har det som senaste val, flest först.
function wrongPicks(game: Game, round: Charade) {
  const byCard = new Map<string, number[]>()
  for (const [player, id] of Object.entries(round.picks ?? {})) {
    if (game.left.includes(player) || round.correct?.includes(player)) continue
    byCard.set(id, [...byCard.get(id) ?? [], game.players.indexOf(player) + 1])
  }
  return [...byCard].map(([id, seats]) => {
    const { text, symbol } = card(id)
    return { id, text, symbol, seats: seats.sort((a, b) => a - b) }
  }).sort((a, b) => b.seats.length - a.seats.length)
}

export function charadeView(game: Game, round: Charade, player: string | undefined, now: number): MinigameView {
  const left = timeLeft(round, now)
  const total = round.finished ? 0 : left
  const visible = !game.paused && !round.finished
  const clock = playTime
  // Korten följer med redan under läsningen, så att mobilen kan visa dem när klockan startar. Aldrig vilket som är rätt.
  const solved = !!player && !!round.correct?.includes(player)
  const hand = player && visible && !solved && !isActor(round, player) && round.participants.includes(player) ? round.cards[player] : undefined
  const act = actOf(round, player)
  const seat = (p: string) => game.players.indexOf(p) + 1
  const won = round.won ?? []
  const series = game.series
  const lock = hand && round.locks?.[player!]
  return {
    actor: game.players.indexOf(act.actor) + 1,
    ...round.acts && (player
      ? round.participants.includes(player) && { team: act.team + 1 }
      : { acts: round.acts.map(each => ({
          team: each.team + 1, actor: seat(each.actor),
          correct: (round.correct ?? []).filter(p => each.players.includes(p)).map(seat),
          won: won.filter((_, i) => each.players.includes(round.correct![i]!)),
          ...round.finished && {
            answer: each.prompt, answerCard: answerCard(each),
            wrong: wrongPicks(game, { ...round, picks: Object.fromEntries(Object.entries(round.picks ?? {}).filter(([p]) => each.players.includes(p))) })
          }
        })) }),
    countdown: Math.max(0, total - clock - readingTime),
    reading: Math.min(readingTime, Math.max(0, total - clock)),
    remaining: Math.min(total, clock),
    ...player && { spectator: !round.participants.includes(player) },
    finished: round.finished,
    ...hand && { cards: hand.map(card) },
    ...lock !== undefined && left > lock && { lock: { id: lock, ms: left - lock } },
    ...round.finished && (player || !round.acts) && { answer: act.prompt, answerCard: answerCard(act), ...!round.acts && { wrong: wrongPicks(game, round) } },
    correct: (round.correct ?? []).map(seat),
    won,
    ...solved && { solved },
    ...series && {
      turn: series.index + 1, turns: series.turns, points: series.points,
      ...series.payouts && { payouts: series.payouts }
    },
    ...player && !game.left.includes(player) && {
      balance: game.coins?.[player] ?? 0,
      seat: game.players.indexOf(player) + 1
    },
    ...visible && speech(round, player) && { speech: speech(round, player) },
    ...player === act.actor && visible && {
      prompt: act.prompt,
      guessers: act.players.filter(p => p !== player).map(seat)
    }
  }
}
