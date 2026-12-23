import type { Page } from '@playwright/test'
import type { ClientEvents } from '@tomteland/shared'
import { io } from 'socket.io-client'
import { API_PORT } from './ports.js'

// Hoppar till en plats som utvecklingsvyn gör. Bygget saknar knapparna, så testet lånar TV:ns anslutning och lämnar tillbaka den.
export async function jump(tv: Page, place: Parameters<ClientEvents['devJump']>[0]) {
  const token = await tv.evaluate(() => {
    const key = 'tomteland:tv:' + new URLSearchParams(location.search).get('tv')
    return JSON.parse(localStorage.getItem(key)!).token as string
  })
  const socket = io(`http://127.0.0.1:${API_PORT}`, { auth: { token }, reconnection: false })
  await new Promise<void>((resolve, reject) => {
    socket.once('connect_error', reject)
    socket.once('room', () => {
      socket.on('game', game => { if (game.phase !== 'lobby') resolve() })
      socket.emit('devJump', place)
    })
    socket.emit('create')
  })
  await tv.reload()
}
