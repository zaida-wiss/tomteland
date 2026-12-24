import { spawn, type ChildProcess } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'
import { io, type Socket } from 'socket.io-client'
import { expect, it } from 'vitest'

const url = 'http://127.0.0.1:39137'

it.runIf(process.env.TEST_MONGO === '1')('ny server utan lokal disk återställer TV, klockslag och privat identitet via MongoDB', async () => {
  const database = 'test_' + randomUUID()
  let child: ChildProcess | undefined
  const sockets: Socket[] = []
  async function start() {
    child = spawn(process.execPath, ['server/dist/index.js'], {
      env: { ...process.env, PORT: '39137', SESSION_DB: ':memory:',
        MONGODB_URI: 'mongodb://127.0.0.1:27027/' + database },
      stdio: 'inherit'
    })
    for (let i = 0; i < 80; i++) {
      if (child.exitCode !== null) throw new Error('Serverstart misslyckades')
      if (await fetch(url + '/health').then(r => r.ok, () => false)) return
      await wait(100)
    }
    throw new Error('Ingen hälsosignal')
  }
  async function stop() {
    for (const socket of sockets.splice(0)) socket.close()
    if (child && child.exitCode === null && child.signalCode === null) {
      const stopped = once(child, 'exit')
      child.kill()
      await stopped
    }
  }
  function connect(token: string) {
    const client = io(url, {auth: {token}, reconnection: false})
    sockets.push(client)
    return client
  }
  function next(client: Socket, event: string) {
    return new Promise<string>(resolve => client.once(event, resolve))
  }
  const owner = randomUUID()
  const player = randomUUID()
  try {
    await start()
    const tv = connect(owner)
    const ready = next(tv, 'state')
    const room = await next(tv.emit('create'), 'room')
    await ready
    await next(tv.emit('ring'), 'state')
    const secret = await next(connect(player).emit('join', room).emit('level', 'adult'), 'private')
    await stop()
    await start()
    const resumed = connect(owner)
    const state = next(resumed, 'state')
    expect(await next(resumed.emit('create'), 'room')).toBe(room)
    expect(await state).toEqual({ players: 0, rings: 1 })
    expect(await next(connect(player).emit('join', room).emit('level', 'adult'), 'private')).toBe(secret)
  } finally {
    await stop()
  }
}, 20000)
