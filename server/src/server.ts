import { DatabaseSync } from 'node:sqlite'
import { dirname } from 'node:path'
import { mkdirSync } from 'node:fs'
import { createHash, randomUUID } from 'node:crypto'
import { createServer as createHttpServer } from 'node:http'
import { Server, type Socket } from 'socket.io'
import type { ClientEvents, ServerEvents } from '@tomteland/shared'

type Client = Socket<ClientEvents, ServerEvents>
type Room = {
  id: string
  tv?: Client
  players: Map<string, Client>
  rings: number
}

function publish(room: Room) {
  const state = { players: room.players.size, rings: room.rings }
  room.tv?.emit('state', state)
  for (const player of room.players.values()) player.emit('state', state)
}

export function createServer(path = ':memory:', now = Date.now) {
  mkdirSync(dirname(path), {recursive: true, mode: 0o700})
  const db = new DatabaseSync(path)
  db.exec('CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, owner TEXT UNIQUE, rings INTEGER, expires INTEGER)')

  db.exec(`CREATE TABLE IF NOT EXISTS members (
    room TEXT REFERENCES rooms(id) ON DELETE CASCADE,
    identity TEXT, secret TEXT, PRIMARY KEY(room, identity))`)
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
  http.once('close', () => db.close())
  const rooms = new Map<string, Room>()

  const deadline = () => now() + 72 * 3600000
  db.exec('CREATE INDEX IF NOT EXISTS expiration ON rooms(expires)')
  function expire() {
    for (const {id} of db.prepare('DELETE FROM rooms WHERE expires <= ? RETURNING id').all(now())) {
      const room = rooms.get(String(id))
      if (!room) continue
      rooms.delete(room.id)
      room.tv?.emit('rejected')
      for (const player of room.players.values()) player.emit('rejected')
      room.players.clear()
    }
  }
  expire()
  const cleanup = setInterval(expire, 60000).unref()
  http.once('close', () => clearInterval(cleanup))

  io.on('connection', socket => {
    const token = socket.handshake.auth.token
    const persistent = typeof token === 'string' && /^[a-f0-9-]{36}$/i.test(token)
    const key = persistent ? createHash('sha256').update(token).digest('hex') : randomUUID()
    let room: Room | undefined
    socket.on('create', () => {
      if (room) return socket.emit('rejected')
      expire()
      const saved = db.prepare('SELECT * FROM rooms WHERE owner=?').get(key)
      const id = saved ? String(saved.id) : randomUUID()
      const existing = rooms.get(id)
      if (existing?.tv) return socket.emit('rejected')
      if (!saved) db.prepare('INSERT INTO rooms VALUES (?,?,0,?)').run(id,key,deadline())
      room = existing ?? { id, players: new Map(), rings: Number(saved?.rings ?? 0) }
      room.tv = socket
      rooms.set(room.id, room)
      socket.emit('room', room.id)
      publish(room)
    })

    socket.on('join', id => {
      expire()
      if (typeof id !== 'string') return socket.emit('rejected')
      let target = rooms.get(id)
      if (!target) {
        const saved = db.prepare('SELECT rings FROM rooms WHERE id=?').get(id)
        const known = db.prepare('SELECT 1 FROM members WHERE room=? AND identity=?').get(id,key)
        if (saved && known) {
          target = {id, players: new Map(), rings: Number(saved.rings)}
          rooms.set(id, target)
        }
      }
      if (room || !target || target.players.size >= 4) return socket.emit('rejected')
      if (target.players.has(key)) return socket.emit('rejected')
      const member = db.prepare('SELECT secret FROM members WHERE room=? AND identity=?').get(id,key)
      const secret = member ? String(member.secret) : randomUUID()
      if (!member) {
        const count = db.prepare('SELECT COUNT(*) AS n FROM members WHERE room=?').get(id)
        if (Number(count?.n) >= 4) return socket.emit('rejected')
        db.prepare('INSERT INTO members VALUES (?,?,?)').run(id,key,secret)
      }
      room = target
      room.players.set(key, socket)
      socket.emit('private', secret)
      publish(room)
    })

    socket.on('ring', () => {
      expire()
      if (room?.tv !== socket || !rooms.has(room.id)) return
      db.prepare('UPDATE rooms SET rings=rings+1, expires=? WHERE id=?').run(deadline(),room.id)
      room.rings++
      publish(room)
    })

    socket.on('disconnect', () => {
      if (!room) return
      if (room.tv === socket) {
        if (persistent) {
          room.tv = undefined
          if (!room.players.size) rooms.delete(room.id)
          return
        }
        rooms.delete(room.id)
        for (const player of room.players.values()) player.emit('rejected')
        room.players.clear()
      } else if (room.players.delete(key)) {
        if (!room.tv && !room.players.size) rooms.delete(room.id)
        publish(room)
      }
    })
  })

  return { http, io }
}
