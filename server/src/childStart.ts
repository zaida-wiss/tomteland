// Tidtagningar där spelaren stoppar en klocka (#1262): vuxnas går igång av sig själv vid den gemensamma starten.
// Ett barn trycker på Start och får tiden räknad från sitt eget tryck. Trycker ingen går klockan igång efter en stund.

/** Så länge väntar en gemensam klocka på barnets Start. */
export const CHILD_WAIT = 10000

export type ChildClock = {
  /** När den gemensamma klockan startar. */
  start: number
  participants: string[]
  /** De som har valt barn, sparat när spelet börjar. */
  children?: string[]
  /** När barnen själva startade sin klocka. */
  starts?: Record<string, number>
}

/** Från när spelarens tid räknas. */
export const ownStart = (clock: ChildClock, player: string) =>
  clock.starts?.[player] ?? clock.start + (clock.children?.includes(player) ? CHILD_WAIT : 0)

/** Om spelaren har en Start att trycka på, nu eller när den gemensamma klockan går. */
export const waitsForStart = (clock: ChildClock, player: string, now: number) =>
  !!clock.children?.includes(player) && clock.starts?.[player] === undefined && now < clock.start + CHILD_WAIT

/** Barnets tryck på Start. */
export function pressStart<T extends ChildClock>(clock: T, player: string, now: number): T | undefined {
  if (now < clock.start || !clock.participants.includes(player) || !waitsForStart(clock, player, now)) return
  return { ...clock, starts: { ...clock.starts, [player]: now } }
}

/** Nästa gång servern ska starta ett barns klocka, annars aldrig. */
export const startsItself = (clock: ChildClock) =>
  clock.participants.some(p => clock.children?.includes(p) && clock.starts?.[p] === undefined) ? clock.start + CHILD_WAIT : Infinity

/** Startar klockan för de barn som inte har tryckt i tid. */
export function startWaiting<T extends ChildClock>(clock: T, now: number): T {
  if (now < startsItself(clock)) return clock
  return { ...clock, starts: Object.fromEntries(clock.participants.filter(p => clock.children?.includes(p)).map(p => [p, ownStart(clock, p)]).concat(Object.entries(clock.starts ?? {}))) }
}
