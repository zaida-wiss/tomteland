import { randomUUID } from 'node:crypto'
import { createServer as createHttpServer } from 'node:http'
import { Server, type Socket } from 'socket.io'
import type { ClientEvents, ServerEvents } from '@tomteland/shared'

type Client = Socket<ClientEvents, ServerEvents>
type Room = {
  id: string
  tv: Client
  players: Set<Client>
  rings: number
}

function publish(room: Room) {
  const state = { players: room.players.size, rings: room.rings }
  room.tv.emit('state', state)
  for (const player of room.players) player.emit('state', state)
}

export function createServer() {
  const http = createHttpServer((request, response) => {
    if (request.url?.split('?')[0] === '/revision.txt') {
      response.writeHead(200, { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' })
        .end(process.env.RENDER_GIT_COMMIT ?? 'local')
    } else if (request.url === '/health') response.writeHead(200).end('ok')
    else response.writeHead(404).end()
  })
  const frontend = process.env.FRONTEND_ORIGIN ?? 'https://tomteland-dev.vercel.app'
  const url = new URL(frontend)
  if (url.origin !== frontend || url.protocol !== 'https:') {
    throw new Error('FRONTEND_ORIGIN måste vara ett HTTPS-ursprung utan sökväg')
  }
  function allowed(origin: string | undefined) {
    if (!origin || origin === frontend) return true
    return !process.env.RENDER && process.env.NODE_ENV !== 'production' &&
      /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+):(4173|5173)$/.test(origin)
  }
  const io = new Server<ClientEvents, ServerEvents>(http, {
    cors: { origin: (origin, done) => done(null, allowed(origin)) },
    allowRequest: (request, done) => done(null, allowed(request.headers.origin))
  })
  const rooms = new Map<string, Room>()

  io.on('connection', socket => {
    let room: Room | undefined
    socket.on('create', () => {
      if (room) return socket.emit('rejected')
      room = { id: randomUUID(), tv: socket, players: new Set(), rings: 0 }
      rooms.set(room.id, room)
      socket.emit('room', room.id)
      publish(room)
    })

    socket.on('join', id => {
      const target = typeof id === 'string' && rooms.get(id)
      if (room || !target || target.players.size >= 4) return socket.emit('rejected')
      room = target
      room.players.add(socket)
      socket.emit('private', randomUUID())
      publish(room)
    })

    socket.on('ring', () => {
      if (room?.tv !== socket) return
      room.rings++
      publish(room)
    })

    socket.on('disconnect', () => {
      if (!room) return
      if (room.tv === socket) {
        rooms.delete(room.id)
        for (const player of room.players) player.emit('rejected')
        room.players.clear()
      } else if (room.players.delete(socket)) {
        publish(room)
      }
    })
  })

  return { http, io }
}
