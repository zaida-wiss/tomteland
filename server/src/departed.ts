import type { Session } from './store.js'

/** Den som lämnade före `midnight` och inte har kommit tillbaka får sitt riktiga namn raderat (#1306). */
export function forgetDeparted(session: Session, midnight: number) {
  const { game } = session
  const members = Object.entries(game?.away ?? {}).filter(([member, { at }]) => at < midnight && game!.left.includes(member)).map(([member]) => member)
  const named = members.filter(member => session.profiles?.[member]?.playerName)
  if (!named.length) return { members, session }
  const profiles = { ...session.profiles }
  for (const member of named) {
    const { playerName, ...rest } = profiles[member]!
    void playerName
    profiles[member] = rest
  }
  return { members, session: { ...session, profiles } }
}
