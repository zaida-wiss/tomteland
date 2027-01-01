import { randomInt } from 'node:crypto'
import type { Game, RoundContext } from './engine.js'
import { NISSAR } from './nisseTexter.js'
import { NISSE_NAMES } from './profiles.js'
import type { Trouble } from './race.js'
import { silenced } from './narration.js'
import { hits } from './wyr.js'

// #1108 och #1115: berättarens skämt och tips till en viss nisse, i alla minispel. Förinspelat, utan namn och aldrig hånfullt. Skridskoloppet har skämt om
// snödrivan, skridskobanan med hinder har egna för det man krockade med. Banorna delar inga repliker.
const SKAMT = {
  drivan: [
    'Hoppsan! Där blev det en snöängel, med näsan först.',
    'Oj då! Snödrivan ville visst ha en stor kram.',
    'Duns i drivan! Nu har byn fått en ny snögubbe.',
    'Titta! Nu letas det julklappar djupt nere i snön.',
    'En fin landning. Mjuk, vit och alldeles lagom kall.',
    'Hihi! Nu sticker bara tomteluvan upp ur snön.',
    'Snödrivan tackar för besöket. Välkommen tillbaka!',
    'Pladask! Ingen fara, snö är Tomtelands mjukaste kudde.'
  ],
  'krasch-line': [
    'Oj! Du fastnade visst bland julstrumporna.',
    'Rakt in i tvätten! Nu blir det att hänga på tork.',
    'Hoppsan! Klädlinan ville visst ha en strumpa till.'
  ],
  'krasch-branch': [
    'En stor kram från granen! Nu doftar mössan av barr.',
    'Prassel och pling! Försökte du bli julgranspynt?',
    'Granbågen sa hej, och hej blev det.'
  ],
  'krasch-hole': [
    'Plums! Det var ett kallt litet fotbad.',
    'Oj, oj! Ville du hälsa på fiskarna?',
    'Plask! Nu behövs torra strumpor och varm choklad.'
  ],
  'charad-gissat': [
    'Snyggt gissat! Du har visst tittat noga.',
    'Där satt den! Vilka skarpa tomteögon.',
    'Bravo! Det där gick undan.'
  ],
  paket: [
    'Pang! Det där paketet var visst väldigt ivrigt.',
    'Poff! Nu har du glitter ända in i öronen.',
    'Oj då! Paketet ville stanna just hos dig.'
  ],
  wyr: [
    'Fint gissat! Du känner visst din tomtekompis.',
    'Vilken träffsäkerhet! Kan du läsa tankar?',
    'Rätt gissat! Ni har nog delat många pepparkakor.'
  ],
  sort: [
    'Först klar! Snabbare än en nisse på julafton.',
    'Vilken fart! Dina händer är riktiga verktyg.',
    'Färdig redan! Nu får du pusta en stund.'
  ],
  'saker-klarat': [
    'Du klarade det! Tomten lyfter på luvan.',
    'Snyggt jobbat! Det var säkert gjort.',
    'Titta där! Det satt som en smäck.'
  ],
  'saker-miss': [
    'Bra kämpat! Nästa gång sitter den.',
    'Den var klurig. Modigt försökt!',
    'Inte den här gången. Men vilken insats!'
  ],
  bokstav: [
    'Första ordet är löst! Gröten börjar klarna.',
    'Snyggt! Du rör i gröten som ett proffs.',
    'Ett ord klart! Mmm, det smakar bra.'
  ],
  'rita-gissat': [
    'Snyggt gissat! Du har konstnärsögon.',
    'Rätt! Du såg vad strecken ville säga.',
    'Där satt den! Vilken klipsk nisse.'
  ],
  'tips-charad': [
    'Ett litet tips! Visa stort, med hela kroppen.',
    'Ett litet tips! Prova att visa det på ett nytt sätt.'
  ],
  'tips-wyr': [
    'Ingen brådska! Välj det som känns mest som du.',
    'Det finns inga fel svar. Tryck på det du gillar.'
  ],
  'tips-foto': [
    'Ett litet tips! Gör din bästa min och ta fotot i mobilen.'
  ],
  'tips-saker': [
    'När du är redo kan du börja. Ingen brådska.'
  ],
  'tips-bokstav': [
    'Ett litet tips! Börja med den första bokstaven.',
    'Ett litet tips! Säg bokstäverna högt, så hörs ordet.'
  ],
  'tips-rita': [
    'Ett litet tips! Börja med den stora formen.',
    'Ett litet tips! Rita det som gör saken lätt att känna igen.'
  ],
  'krasch-drift': [
    'Puff! Mitt i snöhögen, med fart och allt.',
    'Snöhögen stod alldeles stilla. Det gjorde inte du.',
    'Ett snöigt stopp! Borsta av nästippen och försök igen.'
  ]
}
type Sort = keyof typeof SKAMT
/** Tipsen till den som inte får fart i loppet, efter orsaken. */
const TIPS: Record<Trouble | 'still', [id: string, text: string]> = {
  still: ['berattare-tips-still', 'Ett litet tips! Sträck ut ena handen och andra benet, och byt sedan, så tar du fart.'],
  small: ['berattare-tips-sma', 'Ett litet tips! Sträck ut handen och benet lite längre åt sidorna.'],
  unseen: ['berattare-tips-syns', 'Ett litet tips! Backa lite, så att kameran ser dig.']
}

// Klippens nummer: först de tokiga (1–30), sedan kroppens namn för N01–N30 (31–60).
const spokenNames = () => [...NISSE_NAMES, ...Object.values(NISSAR).map(nisse => nisse.namn)]

const ids = (sort: Sort) => SKAMT[sort].map((_, i) => `berattare-${sort}-${i + 1}`)
export const quipManuscript = (): Record<string, string> =>
  Object.fromEntries([...(Object.keys(SKAMT) as Sort[]).flatMap(sort => ids(sort).map((id, i) => [id, SKAMT[sort][i]!] as const)), ...Object.values(TIPS),
    ...spokenNames().map((name, i) => [`berattare-namn-${i + 1}`, `${name}!`] as const)])

/** Klippet med nissenamnet, som sägs före repliken. Ett eget namn har inget klipp. */
export function nameClip(name?: string) {
  const i = name === undefined ? -1 : spokenNames().indexOf(name)
  return i < 0 ? undefined : `berattare-namn-${i + 1}`
}

/** Så länge en replik får ligga osagd (tyst TV) innan en ny avåkning får en ny. */
const STUCK = 10000

/** Så länge ett spel får stå stilla innan berättaren tipsar. */
export const TIP_WAIT = { charad: 45000, wyr: 30000, foto: 20000, saker: 20000, bokstav: 60000, rita: 20000 }
/** Så länge ett tips väntar när berättaren har annat att säga. */
const LATER = 5000

/**
 * `done`: TV:n har sagt klart. `player`: vem repliken gäller. Nissenamnet sägs först, och namnet syns stort på TV:n.
 * `key`: omgången den gäller, så att det blir högst en per omgång. `over`: berättartexten den följde på, som inte spelas om.
 */
export type Quip = { clip: string, at: number, phase: string, key?: string, over?: string, done?: true, player?: string }
export type Nudge = { key: string, at: number, done?: true }

type Kind = 'charad' | 'paket' | 'wyr' | 'tid' | 'sort' | 'foto' | 'saker' | 'bokstav' | 'rita'
/** Omgången som pågår. `wait`: det man väntar på just nu, så att tipset räknas därifrån. */
export function spot(game: Game): { kind: Kind, key: string, wait: string } | undefined {
  const at = (kind: Kind, round: unknown = '', step = '') => {
    const key = `${kind}|${game.phase}|${round}`
    return { kind, key, wait: `${key}|${step}` }
  }
  const { minigame, parcel, wyr, timing, sorting, reaction, bet, letters, drawing } = game
  if (wyr) return at('wyr', wyr.index)
  if (parcel) return at('paket', parcel.round)
  if (timing) return at('tid', timing.start)
  if (sorting) return at('sort', sorting.round)
  if (reaction) return at('foto', reaction.phrase, reaction.phase)
  if (bet) return at('saker', bet.queue.length, bet.stage)
  if (letters) return at('bokstav')
  const turn = drawing?.find(t => t.stage === 'drawing') ?? drawing?.filter(t => t.stage === 'finished').at(-1)
  if (turn) return at('rita', turn.nr, turn.stage)
  if (minigame) return at('charad', `${minigame.actor}|${minigame.prompt}`)
}

type Said = { sort: Sort, player: string } | undefined
const said = (sort: Sort, player: string | undefined): Said => player === undefined ? undefined : { sort, player }
const solved = (game: Game) => Object.entries(game.letters!.players).find(([, p]) => p.solved.length)?.[0]

// Tydliga händelser som redan syns för alla. Aldrig något hemligt: uppdrag, rätt svar, val eller satsningar.
const EVENTS: Partial<Record<Kind, (before: Game, after: Game) => Said>> = {
  charad: (b, a) => b.minigame!.correct?.length ? undefined : said('charad-gissat', a.minigame!.correct?.[0]),
  paket: (b, a) => a.parcel!.stage === 'boom' && b.parcel!.stage !== 'boom' ? said('paket', a.parcel!.holder) : undefined,
  wyr: (b, a) => a.wyr!.stage === 'reveal' && b.wyr!.stage !== 'reveal' ? said('wyr', hits(a.wyr!)[0]?.guesser) : undefined,
  // Ballongtävlingen är tyst medan den pågår (#526).
  sort: (b, a) => a.sorting!.kind || b.sorting!.stops.some(s => !s.missed) ? undefined : said('sort', a.sorting!.stops.find(s => !s.missed)?.player),
  saker: (b, a) => a.bet!.stage === 'result' && b.bet!.stage !== 'result' ? said(a.bet!.attempt?.cleared ? 'saker-klarat' : 'saker-miss', a.bet!.queue[0]) : undefined,
  bokstav: (b, a) => solved(b) ? undefined : said('bokstav', solved(a)),
  rita: (b, a) => said('rita-gissat', a.drawing!.find(turn => turn.correct.length && !b.drawing!.find(t => t.nr === turn.nr)?.correct.length)?.correct[0])
}

// Vem som har kört fast just nu, och bara sådant som ändå syns: vem som inte har svarat, börjat eller löst något.
const STUCK_ON: Partial<Record<Kind, (game: Game) => Said>> = {
  charad: ({ minigame }) => minigame!.finished || minigame!.correct?.length ? undefined : said('tips-charad', minigame!.actor),
  wyr: ({ wyr, players, left }) => wyr!.stage !== 'placing' || !Object.keys(wyr!.picks).length ? undefined
    : said('tips-wyr', players.find(p => !left?.includes(p) && !(p in wyr!.picks))),
  foto: ({ reaction }) => reaction!.phase === 'photos' ? said('tips-foto', reaction!.players.find(p => !reaction!.submitted.includes(p))) : undefined,
  saker: ({ bet }) => bet!.stage === 'ready' ? said('tips-saker', bet!.queue[0]) : undefined,
  bokstav: ({ letters }) => letters!.finished ? undefined : said('tips-bokstav', Object.entries(letters!.players).find(([, p]) => !p.solved.length)?.[0]),
  rita: ({ drawing }) => {
    const turn = drawing!.find(t => t.stage === 'drawing')
    return turn && !turn.strokes.length ? said('tips-rita', turn.drawer) : undefined
  }
}

// Någon har just fallit: i snödrivan, eller på hinderbanan i det hen krockade med. Man kan falla flera gånger (#1399).
function fallen(before: Game, after: Game): Said {
  const { race, skating } = after
  const off = race && Object.entries(race.racers).find(([p, r]) => r.out && before.race?.racers[p]?.out?.ms !== r.out.ms)
  if (off) return { sort: 'drivan', player: off[0] }
  const crash = skating && Object.entries(skating.skaters).find(([p, s]) => s.out && before.skating?.skaters[p]?.out?.ms !== s.out.ms)
  if (crash) return { sort: `krasch-${crash[1].out!.kind}`, player: crash[0] }
}

const talkingNow = (game: Game, context: RoundContext) => !!game.quip && !game.quip.done && context.now - game.quip.at < STUCK
/** Berättaren har sagt sin vanliga text, eller har ingen. */
const free = (game: Game, talking?: string) => !talking || game.told === talking || game.quip?.over === talking

function say(game: Game, { sort, player }: NonNullable<Said>, context: RoundContext, more: { key?: string, over?: string }): Game {
  const pool = ids(sort).filter(id => id !== game.quip?.clip)
  const list = pool.length ? pool : ids(sort)
  const clip = list[(context.draw ?? randomInt)(list.length)]!
  return { ...game, quip: { clip, at: context.now, phase: game.phase, player, ...more } }
}

/** Lottar en replik när något händer. `talking`: berättarens vanliga text just nu, som får tala till punkt. */
export function comment(before: Game, after: Game, context: RoundContext, talking?: string): Game {
  // Skämtet viker för spelet: har berättaren något nytt att säga, eller visas något annat, är det förbi och kommer inte tillbaka.
  const q = after.quip
  if (q && !q.done && (silenced(after) || q.phase !== after.phase || (talking && talking !== q.over && talking !== after.told))) after = { ...after, quip: { ...q, done: true } }
  const last = after.quip
  const busy = talkingNow(after, context)
  // Skridskoloppen (#1108) har egna regler: varje avåkning kan få sitt skämt.
  if (after.race || after.skating) {
    // Talar berättaren blir det inget skämt och inget tips.
    if (!free(after, talking)) return after
    const fall = fallen(before, after)
    const tip = after.race?.tip
    // Ett tips får vänta på sin tur, men ett fallskämt går före ett tips.
    if (!fall) return tip && !busy && tip.at !== before.race?.tip?.at ? { ...after, quip: { clip: TIPS[tip.cause][0], at: context.now, phase: after.phase, player: tip.player, over: talking } } : after
    // Ett skämt som sägs byts inte, men ett tips får avbrytas.
    return busy && !last!.clip.startsWith('berattare-tips-') ? after : say(after, fall, context, { over: talking })
  }
  const here = spot(after)
  if (!here) return after
  const wait = TIP_WAIT[here.kind as keyof typeof TIP_WAIT]
  const next = wait && !after.between && after.nudge?.key !== here.wait ? { ...after, nudge: { key: here.wait, at: context.now + wait } } : after
  const event = spot(before)?.key === here.key ? EVENTS[here.kind]?.(before, after) : undefined
  return event && !busy && last?.key !== here.key && free(after, talking) ? say(next, event, context, { key: here.key, over: talking }) : next
}

export const nudgeDue = (game: Game, now: number) => !game.paused && !!game.nudge && !game.nudge.done && game.nudge.at <= now

/** Det har stått stilla en stund: tipsa den som kört fast. */
export function nudged(game: Game, context: RoundContext, talking?: string): Game {
  const nudge = game.nudge!
  const here = spot(game)
  const done = { ...game, nudge: { ...nudge, done: true as const } }
  if (!here || here.wait !== nudge.key || game.quip?.key === here.key) return done
  if (talkingNow(game, context) || !free(game, talking)) return { ...game, nudge: { ...nudge, at: context.now + LATER } }
  const stuck = STUCK_ON[here.kind]?.(game)
  return stuck ? say(done, stuck, context, { key: here.key, over: talking }) : done
}
