import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, expect, it, vi } from 'vitest'
import { createServer } from './server.js'
import { localStore, mongoStore, type Session, type Store } from './store.js'

// #691, beslut 2026-12-24: varje natt vid midnatt (svensk tid) tas utgångna data bort.
const DAY = 86400000
const HOUR = 3600000
// 10 januari 2027 kl. 23.00 svensk tid. Midnatt infaller en timme senare.
const ELEVEN = Date.UTC(2027, 0, 10, 22)
const MIDNIGHT = ELEVEN + HOUR

let server: ReturnType<typeof createServer> | undefined
let directory: string | undefined

afterEach(async () => {
  vi.useRealTimers()
  await server?.io.close()
  server = undefined
  if (directory) rmSync(directory, { recursive: true })
  directory = undefined
})

const session = (_id: string, change: Partial<Session> = {}): Session =>
  ({ _id, owner: _id, code: _id, members: {}, rings: 0, version: 0, expires: new Date(ELEVEN + 14 * DAY), ...change })

async function save(store: Store, ...sessions: Session[]) {
  for (const each of sessions) await store.save(each)
}

// Läser tabellen direkt: Store.find rensar själv och skulle dölja en utebliven nattrensning.
function stored(path: string) {
  const db = new DatabaseSync(path)
  try {
    return db.prepare('SELECT id FROM sessions ORDER BY id').all().map(row => String(row.id))
  } finally {
    db.close()
  }
}

function database() {
  directory = mkdtempSync(join(tmpdir(), 'tomteland-cleanup-'))
  return join(directory, 'sessions.sqlite')
}

async function start(path: string, now: () => number) {
  server = createServer(path, now)
  server.http.listen(0, '127.0.0.1')
  await once(server.http, 'listening')
}

it('en sovande server rensar vid start utgångna spel och spel som avslutades före senaste midnatt', async () => {
  const path = database()
  const store = localStore(path)
  await save(store,
    session('expired', { expires: new Date(ELEVEN) }),
    session('finished-yesterday', { finishedAt: ELEVEN - DAY }),
    session('finished-today', { finishedAt: ELEVEN - HOUR }),
    session('paused', { expires: new Date(ELEVEN + 1) }))
  store.close()

  await start(path, () => ELEVEN)

  await expect.poll(() => stored(path)).toEqual(['finished-today', 'paused'])
})

it('vid midnatt tas dagens avslutade och utgångna spel bort utan att någon frågar efter dem', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  const path = database()
  let now = ELEVEN
  await start(path, () => now)
  const store = localStore(path)
  await save(store,
    session('expires-tonight', { expires: new Date(MIDNIGHT - 1) }),
    session('finished', { finishedAt: ELEVEN }),
    session('paused'))
  store.close()

  now = MIDNIGHT - 1000
  await vi.advanceTimersByTimeAsync(60000)
  expect(stored(path)).toEqual(['expires-tonight', 'finished', 'paused'])

  now = MIDNIGHT + 1000
  await vi.advanceTimersByTimeAsync(60000)
  await expect.poll(() => stored(path)).toEqual(['paused'])
})

// Samma rensning i databasen som används i drift.
it.runIf(process.env.TEST_MONGO === '1')('MongoDB rensar utgångna och avslutade spel men inte öppna rum', async () => {
  const store = await mongoStore('mongodb://127.0.0.1:27027/test_' + randomUUID())
  try {
    const later = new Date(Date.now() + DAY)
    await save(store,
      session('finished', { expires: later, finishedAt: MIDNIGHT - 1 }),
      session('open', { expires: later, finishedAt: MIDNIGHT - 1 }),
      session('finished-today', { expires: later, finishedAt: MIDNIGHT }),
      session('paused', { expires: later }))

    await store.purge(new Date(), MIDNIGHT, ['open'])

    const left = await Promise.all(['finished', 'open', 'finished-today', 'paused']
      .map(async _id => (await store.find({ _id }, new Date()))?._id))
    expect(left).toEqual([undefined, 'open', 'finished-today', 'paused'])
  } finally {
    store.close()
  }
}, 20000)
