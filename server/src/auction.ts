import type { Advantage } from '@tomteland/shared'

export type Kind = Advantage['kind']
/** Utbudet i koden. Säljs bara i utvecklingsläget tills en fördel går att använda i spelet (#491). */
export const AUCTION_ITEMS: Kind[] = ['reveal', 'peek', 'pass', 'hacker', 'point']
/** Ett dolt bud. Listan är i den ordning buden lades, så att första budet vinner vid lika belopp. */
export type Bid = { player: string, kind: Kind, amount: number }
/** `resolved` är satt när buden har visats och vinnarna betalat. Då går spelet vidare med ”Klar”. */
export type Auction = { items: Kind[], bids: Bid[], passed: string[], resolved?: Bid[] }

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
