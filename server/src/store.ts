import type { Villager } from './profiles.js'
import { DatabaseSync } from 'node:sqlite'
import { dirname } from 'node:path'
import { mkdirSync } from 'node:fs'
import { MongoClient } from 'mongodb'
import type { ElfProfile } from '@tomteland/shared'
import type { Game } from './engine.js'
import { forgetDeparted } from './departed.js'

export type Session = {
  _id: string
  code?: string
  owner: string
  profiles?: Record<string, Pick<ElfProfile, 'id' | 'seat' | 'face' | 'name' | 'playerName' | 'level'>>
  villagers?: Villager[]
  rings: number
  members: Record<string, string>
  expires: Date
  version: number
  game?: Game
  // När spelet blev avslutat. Nattrensningen tar bort det efter nästa midnatt.
  finishedAt?: number
}

export interface Store {
  find(filter: { owner: string } | { _id: string } | { code: string }, now: Date): Promise<Session | undefined>
  save(session: Session): Promise<void>
  countFailures(device: string, now: Date): Promise<number>
  recordFailure(device: string, expires: Date): Promise<void>
  // Nattrensningen: utgångna spel, spel avslutade före `finishedBefore` som inte har ett öppet rum,
  // och riktiga namn på dem som lämnade före dess. Öppna rum sköter servern själv.
  purge(now: Date, finishedBefore: number, open: string[]): Promise<void>
  close(): void
}

export function localStore(path: string): Store {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(path)
  db.exec(`CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY, owner TEXT UNIQUE, expires INTEGER, data TEXT);
    CREATE TABLE IF NOT EXISTS failures (device TEXT, expires INTEGER);
    CREATE INDEX IF NOT EXISTS failure_expiry ON failures(expires);
    CREATE INDEX IF NOT EXISTS expiry ON sessions(expires);
    CREATE UNIQUE INDEX IF NOT EXISTS game_code ON sessions(json_extract(data, '$.code'))`)
  const remove = db.prepare('DELETE FROM sessions WHERE expires <= ?')
  return {
    async find(filter, now) {
      remove.run(now.getTime())
      const row = 'code' in filter
        ? db.prepare("SELECT data FROM sessions WHERE json_extract(data, '$.code')=?").get(filter.code)
        : 'owner' in filter
        ? db.prepare('SELECT data FROM sessions WHERE owner=?').get(filter.owner)
        : db.prepare('SELECT data FROM sessions WHERE id=?').get(filter._id)
      if (!row) return
      const data = JSON.parse(String(row.data))
      return { ...data, expires: new Date(data.expires) }
    },
    async save(session) {
      const data = JSON.stringify(session)
      if (session.version === 0) {
        db.prepare('INSERT INTO sessions VALUES (?,?,?,?)')
          .run(session._id, session.owner, session.expires.getTime(), data)
        return
      }
      const result = db.prepare(`UPDATE sessions SET expires=?, data=?
        WHERE id=? AND owner=? AND json_extract(data, '$.version')=?`)
        .run(session.expires.getTime(), data, session._id, session.owner, session.version - 1)
      if (!result.changes) throw new Error('Sessionen har ändrats')
    },
    async countFailures(device, now) {
      db.prepare('DELETE FROM failures WHERE expires <= ?').run(now.getTime())
      return Number(db.prepare('SELECT count(*) AS n FROM failures WHERE device=?').get(device)?.n)
    },
    async recordFailure(device, expires) {
      db.prepare('INSERT INTO failures VALUES (?,?)').run(device, expires.getTime())
    },
    async purge(now, finishedBefore, open) {
      remove.run(now.getTime())
      db.prepare('DELETE FROM failures WHERE expires <= ?').run(now.getTime())
      db.prepare(`DELETE FROM sessions WHERE json_extract(data, '$.finishedAt') < ?
        AND id NOT IN (SELECT value FROM json_each(?))`).run(finishedBefore, JSON.stringify(open))
      const rows = db.prepare(`SELECT id, data FROM sessions WHERE json_extract(data, '$.game.away') IS NOT NULL
        AND id NOT IN (SELECT value FROM json_each(?))`).all(JSON.stringify(open))
      for (const row of rows) {
        const stored = JSON.parse(String(row.data)) as Session
        const { session } = forgetDeparted(stored, finishedBefore)
        if (session !== stored) db.prepare('UPDATE sessions SET data=? WHERE id=?').run(JSON.stringify(session), String(row.id))
      }
    },
    close: () => db.close()
  }
}

export async function mongoStore(uri: string): Promise<Store> {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
  const failures = client.db().collection('joinFailures')
  await failures.createIndex({ expires: 1 }, { expireAfterSeconds: 0 })
  await failures.createIndex({ device: 1 })
  const sessions = client.db().collection<Session>('sessions')
  await sessions.createIndex({ code: 1 }, { unique: true, sparse: true })
  await sessions.createIndex({ owner: 1 }, { unique: true })
  await sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 })
  return {
    async find(filter, now) {
      // TTL cleanup is asynchronous. Never return an expired session.
      const doc = await sessions.findOne(filter)
      if (doc && doc.expires > now) return doc
      if (doc) await sessions.deleteOne({ _id: doc._id, expires: { $lte: now } })
    },
    async save(session) {
      if (!session.version) {
        await sessions.insertOne(session)
        return
      }
      const result = await sessions.replaceOne(
        { _id: session._id, version: session.version - 1 }, session)
      if (!result.matchedCount) throw new Error('Sessionen har ändrats')
    },
    countFailures: (device, now) => failures.countDocuments({ device, expires: { $gt: now } }),
    async recordFailure(device, expires) {
      await failures.insertOne({ device, expires })
    },
    async purge(now, finishedBefore, open) {
      // TTL-indexen tar utgångna dokument även när servern sover. Detta är samma sak utan fördröjning.
      await failures.deleteMany({ expires: { $lte: now } })
      await sessions.deleteMany({ $or: [
        { expires: { $lte: now } }, { finishedAt: { $lt: finishedBefore }, _id: { $nin: open } }
      ] })
      for await (const stored of sessions.find({ 'game.away': { $exists: true }, _id: { $nin: open } })) {
        const { session } = forgetDeparted(stored, finishedBefore)
        if (session !== stored) await sessions.replaceOne({ _id: stored._id, version: stored.version }, session)
      }
    },
    close: () => { void client.close() }
  }
}
