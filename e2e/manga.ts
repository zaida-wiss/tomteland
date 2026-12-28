import type { Page } from '@playwright/test'
import type { ClientEvents, ServerEvents } from '@tomteland/shared'
import { io, type Socket } from 'socket.io-client'
import { randomUUID } from 'node:crypto'
import { BACKEND } from './ports.js'
import { expectPlayers } from './helpers.js'

type Spelare = Socket<ServerEvents, ClientEvents>

/** Fyller rummet med spelare utan att öppna en webbläsarsida var. De utan namn visar sitt nissenamn. */
export async function fyll(tv: Page, namn: (string | undefined)[], redan = 0) {
  const room = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!.match(/\/join\/([^/?]+)/)![1]
  const spelare: Spelare[] = []
  for (const name of namn) {
    const socket: Spelare = io(BACKEND, { auth: { token: randomUUID() }, reconnection: false })
    await new Promise<void>((resolve, reject) => {
      socket.once('connect_error', reject)
      socket.once('roster', () => resolve())
      socket.once('rejected', () => reject(new Error('nekad')))
      socket.emit('join', room)
    })
    socket.emit('level', 'adult')
    if (name) socket.emit('playerName', name)
    spelare.push(socket)
  }
  await expectPlayers(tv, redan + namn.length)
  return spelare
}
