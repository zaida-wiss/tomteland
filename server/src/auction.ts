import type { Advantage } from '@tomteland/shared'

export type Kind = Advantage['kind']
/** Utbudet i koden. Allt säljs bara i utvecklingsläget (#491). */
export const AUCTION_ITEMS: Kind[] = ['reveal', 'peek', 'pass', 'hacker', 'point']
/** Det som säljs i spelet: bara det som går att använda (#1219). */
export const SOLD_ITEMS: Kind[] = ['reveal', 'peek', 'pass', 'hacker', 'point']
/** Vad varje sak är (#1074). Mobilen visar texten, TV:n berättar den, och båda spelas upp ur förinspelade klipp. */
export const ITEMS: Record<Kind, { name: string, text: string }> = {
  reveal: { name: 'Avslöja uppdrag', text: 'Välj en spelare och få veta om hen har ett uppdrag. Då misslyckas det.' },
  peek: { name: 'Tjuvkika', text: 'Välj en spelare och få hens nyaste ledtråd.' },
  pass: { name: 'Friköp', text: 'Skicka uppgiften vidare när du blir utpekad.' },
  hacker: { name: 'Tjuvknep', text: 'Välj en spelare, stå över minispelet och få dubbelt så mycket som hen tjänar.' },
  point: { name: 'Peka ut', text: 'Bestäm vem som får göra en uppgift.' }
}
/** Nissrösten i mobilen: ett klipp per sak. */
export const auctionManuscript = () => Object.fromEntries(AUCTION_ITEMS.map(kind => [`fordel-${kind}`, `${ITEMS[kind].name}: ${ITEMS[kind].text}`]))
/** Ett dolt bud. Listan är i den ordning buden lades, så att första budet vinner vid lika belopp. */
export type Bid = { player: string, kind: Kind, amount: number }
/**
 * `war` finns under den öppna budgivningen (#492): när varje sak med bud säljs. Under paus står i stället tiden som är kvar.
 * `opening` är auktionen efter Would you rather, före väntan vid plats 2 (#897).
 * `resolved` är satt när allt är sålt och vinnarna betalat. Då går spelet vidare med ”Klar”.
 */
export type Auction = { items: Kind[], bids: Bid[], passed: string[], war?: War, resolved?: Bid[], opening?: true }
export type War = Partial<Record<Kind, { closes: number, frozen?: number }>>
/** Saken är såld när ingen har höjt så här länge. */
export const RAISE_TIME = 10000

/** Ingen auktion när det inte finns något att sälja. */
export function openAuction(items: Kind[]): Auction | undefined {
  return items.length ? { items: [...items], bids: [], passed: [] } : undefined
}

export function hasActed(auction: Auction, player: string) {
  return auction.passed.includes(player) || auction.bids.some(bid => bid.player === player)
}

/** Ett bud per spelare, på en sak som finns i utbudet, och högst det man har. */
export function placeBid(auction: Auction, player: string, kind: Kind, amount: number, balance: number): Auction | undefined {
  if (auction.resolved || hasActed(auction, player) || !auction.items.includes(kind)) return
  if (!Number.isInteger(amount) || amount < 1 || amount > balance) return
  return { ...auction, bids: [...auction.bids, { player, kind, amount }] }
}

export function passAuction(auction: Auction, player: string): Auction | undefined {
  if (auction.resolved || hasActed(auction, player)) return
  return { ...auction, passed: [...auction.passed, player] }
}

/** Högsta budet på varje sak från spelare som räknas. Vid lika belopp vinner det som lades först. */
export function winningBids(auction: Auction, counts: (player: string) => boolean): Bid[] {
  const live = auction.bids.filter(bid => counts(bid.player))
  return auction.items.flatMap(kind => {
    let best: Bid | undefined
    for (const bid of live) if (bid.kind === kind && (!best || bid.amount > best.amount)) best = bid
    return best ? [best] : []
  })
}

/** Den öppna budgivningen börjar med en nedräkning för varje sak som har fått bud. Utan bud finns ingen. */
export function openWar(auction: Auction, counts: (player: string) => boolean, now: number): War | undefined {
  const sold = winningBids(auction, counts)
  return sold.length ? Object.fromEntries(sold.map(bid => [bid.kind, { closes: now + RAISE_TIME }])) : undefined
}

/** Bara den som lade ett dolt bud på saken får höja, minst 1 över ledaren och högst det man har. */
export function raiseBid(auction: Auction, player: string, amount: number, balance: number, counts: (player: string) => boolean, now: number): Auction | undefined {
  const own = auction.bids.find(bid => bid.player === player)
  const clock = own && auction.war?.[own.kind]
  if (!own || !clock || clock.frozen !== undefined || clock.closes <= now) return
  const leader = winningBids(auction, counts).find(bid => bid.kind === own.kind)!
  if (leader.player === player || !Number.isInteger(amount) || amount <= leader.amount || amount > balance) return
  return { ...auction, bids: auction.bids.map(bid => bid === own ? { ...own, amount } : bid), war: { ...auction.war, [own.kind]: { closes: now + RAISE_TIME } } }
}

export const soldOut = (war: War, now: number) => Object.values(war).every(clock => clock.frozen === undefined && clock.closes <= now)
export const nextSale = (war: War) => Math.min(...Object.values(war).filter(clock => clock.frozen === undefined).map(clock => clock.closes))
