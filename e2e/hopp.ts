import { expect, type Page } from '@playwright/test'
import type { ClientEvents, GameView, ServerEvents } from '@tomteland/shared'
import { io, type Socket } from 'socket.io-client'
import { BACKEND } from './ports.js'

type Place = Parameters<ClientEvents['devJump']>[0]

// Hoppar till en plats som utvecklingsvyn gör. Bygget saknar knapparna, så testet lånar TV:ns anslutning och lämnar tillbaka den.
// Den driftsatta servern har inget hopp. Där spelar testet sig fram med spelets egna kommandon, och `phones` trycker på sina knappar (#641).
export async function jump(tv: Page, place: Place, phones: Page[] = []) {
  const token = await tv.evaluate(() => {
    const key = 'tomteland:tv:' + new URLSearchParams(location.search).get('tv')
    return JSON.parse(localStorage.getItem(key)!).token as string
  })
  const socket: Socket<ServerEvents, ClientEvents> = io(BACKEND, { auth: { token }, reconnection: false })
  if (process.env.TEST_DEV === '1') await playTo(socket, place, phones)
  else await new Promise<void>((resolve, reject) => {
    socket.once('connect_error', reject)
    socket.once('room', () => {
      socket.on('game', game => { if (game.phase !== 'lobby') resolve() })
      socket.emit('devJump', place)
    })
    socket.emit('create')
  })
  await tv.reload()
}

const finished = (game: GameView) => !!game.minigame?.finished && game.summary === 'outcome'

const reached: Partial<Record<Place, (game: GameView) => boolean>> = {
  intro: game => game.phase === 'intro' && !game.wyr,
  wyr: game => !!game.wyr,
  'charades-start': game => game.phase === 'round-2' && !!game.preparation,
  'charades-play': game => game.phase === 'round-2' && !!game.minigame && !game.minigame.finished,
  'charades-result': game => game.phase === 'round-2' && finished(game),
  guess: game => game.phase === 'round-7' && finished(game),
  final: game => game.phase === 'final'
}

// Går framåt från där spelet är, ett steg i taget, tills platsen är nådd.
async function playTo(socket: Socket<ServerEvents, ClientEvents>, place: Place, phones: Page[]) {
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
    await forward(socket, game!, phones)
    await expect.poll(() => step(game!), { message: `vidare från ${before}` }).not.toBe(before)
  }
}

async function forward(socket: Socket<ServerEvents, ClientEvents>, game: GameView, phones: Page[]) {
  const tap = (phone: Page, name: string) => phone.getByRole('button', { name, exact: true }).click()
  if (game.phase === 'lobby') socket.emit('start')
  else if (game.phase === 'intro' && !game.wyr) socket.emit('host', 'introdone')
  else if (game.preparation) await Promise.all(phones.map(phone => tap(phone, 'Redo')))
  // Auktionen direkt efter Would you rather säljer inget mer när TV:n hoppar över (#897).
  else if (game.wyr || game.news || game.summary || game.auction && !game.auction.resolved || game.wait || game.minigame && !game.minigame.finished) socket.emit('host', 'skip')
  else {
    await Promise.all(phones.map(phone => tap(phone, 'Klar')))
    await tap(phones[0], 'Nästa')
  }
}
