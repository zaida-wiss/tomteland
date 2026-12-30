import { expect, type Page } from '@playwright/test'
import type { ClientEvents, GameView, ServerEvents } from '@tomteland/shared'
import { io, type Socket } from 'socket.io-client'
import { BACKEND } from './ports.js'

type Place = Parameters<ClientEvents['devJump']>[0]
/** En spelare: en mobil med knappar, eller en anslutning utan webbläsare (se manga.ts). */
type Player = Page | Socket<ServerEvents, ClientEvents>

// Minispel som testerna inte kan spela sig fram till i Hela spelet, eftersom de spelar julcharader där. De väljs i menyn i Bara minispel.
const menu: Partial<Record<Place, string>> = { reaction: 'Reaktionsfoto' }

// Hoppar till en plats som utvecklingsvyn gör. Bygget saknar knapparna, så testet lånar TV:ns anslutning och lämnar tillbaka den.
// Den driftsatta servern har inget hopp. Där spelar testet sig fram med spelets egna kommandon, och `players` säger Redo (#641, #1247).
export async function jump(tv: Page, place: Place, players: Player[] = []) {
  const tile = menu[place]
  if (process.env.TEST_DEV === '1' && tile) return pick(tv, tile, players.filter(isPhone))
  const token = await tv.evaluate(() => {
    const key = 'tomteland:tv:' + new URLSearchParams(location.search).get('tv')
    return JSON.parse(localStorage.getItem(key)!).token as string
  })
  // Servern läser TV:ns val av julcharader på alla platser ur anslutningen, så den lånade anslutningen måste säga samma sak (#1247).
  const socket: Socket<ServerEvents, ClientEvents> = io(BACKEND, { auth: { token, baraCharader: true }, reconnection: false })
  if (process.env.TEST_DEV === '1') await playTo(socket, place, players)
  else await new Promise<void>((resolve, reject) => {
    socket.once('connect_error', reject)
    socket.once('room', () => {
      socket.on('game', game => { if (game.phase !== 'lobby') resolve() })
      socket.emit('devJump', place)
    })
    socket.emit('create')
  })
  // TV:n ska ha tagit tillbaka spelet innan testet går vidare. Annars kan nästa hopps anslutning tas över mitt i (#1247).
  // Servern kopplar då ner den lånade anslutningen. TV:ns egen går inte att lyssna på: mot en server långt bort
  // kommer spelet ofta före websocketen, med vanliga anrop.
  const back = new Promise<void>(resolve => socket.once('disconnect', () => resolve()))
  await tv.reload()
  await back
}

const isPhone = (player: Player): player is Page => 'getByRole' in player
const tap = (phone: Page, name: string) => phone.getByRole('button', { name, exact: true }).click()

async function pick(tv: Page, tile: string, phones: Page[]) {
  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()
  await tv.locator('.meny').getByRole('button', { name: new RegExp('^' + tile) }).click()
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  for (const phone of phones) await tap(phone, 'Redo')
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toHaveCount(0)
}

const finished = (game: GameView) => !!game.minigame?.finished && game.summary === 'outcome'

const reached: Partial<Record<Place, (game: GameView) => boolean>> = {
  intro: game => game.phase === 'intro' && !game.wyr,
  wyr: game => !!game.wyr,
  'charades-start': game => game.phase === 'round-2' && !!game.preparation,
  'charades-play': game => game.phase === 'round-2' && !!game.minigame && !game.minigame.finished,
  'charades-result': game => game.phase === 'round-2' && finished(game),
  // Väntan efter sjunde platsens minispel, dit utvecklingslägets hopp går.
  guess: game => game.phase === 'round-7' && !!game.wait?.after && !game.summary,
  final: game => game.phase === 'final'
}

// Går framåt från där spelet är, ett steg i taget, tills platsen är nådd.
async function playTo(socket: Socket<ServerEvents, ClientEvents>, place: Place, players: Player[]) {
  const there = reached[place]
  if (!there) throw new Error(`${place} går inte att spela sig fram till i det driftsatta spelet`)
  let game: GameView | undefined
  socket.on('game', view => { game = view })
  await new Promise<void>((resolve, reject) => {
    socket.once('connect_error', reject)
    socket.once('rejected', () => reject(new Error('nekad')))
    socket.once('game', () => resolve())
    socket.emit('create')
  })
  const step = (view: GameView) => JSON.stringify([view.phase, !!view.wyr, view.wait?.after, !!view.preparation, view.minigame?.finished, view.auction?.resolved, view.news, view.summary])
  while (!there(game!)) {
    if (game!.phase === 'final') throw new Error(`Spelet har redan passerat ${place}`)
    const before = step(game!)
    await forward(socket, game!, players)
    await expect.poll(() => step(game!), { message: `vidare från ${before}` }).not.toBe(before)
  }
}

async function forward(socket: Socket<ServerEvents, ClientEvents>, game: GameView, players: Player[]) {
  const phones = players.filter(isPhone)
  if (game.phase === 'lobby') socket.emit('start')
  else if (game.phase === 'intro' && !game.wyr && !game.preparation) socket.emit('host', 'introdone')
  // Redo före Would you rather (#1075) går förbi med TV:ns Sluta vänta på Redo (#731): då börjar det för alla.
  else if (game.phase === 'intro' && game.preparation) socket.emit('host', 'skip', 'preparation')
  else if (game.preparation) await Promise.all(players.map(player => isPhone(player) ? tap(player, 'Redo') : void player.emit('ready', game.phase)))
  // Auktionen direkt efter Would you rather säljer inget mer när TV:n hoppar över (#897).
  else if (game.wyr || game.news || game.summary || game.auction && !game.auction.resolved || game.wait || game.minigame && !game.minigame.finished) socket.emit('host', 'skip')
  else {
    await Promise.all(phones.map(phone => tap(phone, 'Klar')))
    await tap(phones[0], 'Nästa')
  }
}
