import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ORAL_PAIRS } from './betChallenges.js'
import { createServer } from './server.js'

// Testgräns (#534): servern med styrd klocka, TV och två mobiler över Socket.IO.
const clients: Socket[] = []
let server: ReturnType<typeof createServer>
let now = 1_000_000

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const seen = (socket: Socket, check: (bet: NonNullable<GameView['bet']>, game: GameView) => boolean) => new Promise<GameView>(resolve => {
  const listen = (game: GameView) => {
    if (!game.bet || !check(game.bet, game)) return
    socket.off('game', listen)
    resolve(game)
  }
  socket.on('game', listen)
})

function connect(token: string = randomUUID()) {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  clients.push(socket)
  return socket
}

// Socket.IO håller bara ordningen inom en anslutning. Varje steg väntas därför in innan en annan skickar (#871).
// Första rostern efter join kan komma före nivån, så nivån kvitteras.
const joinAs = (phone: Socket, id: unknown, level: 'adult' | 'child') =>
  new Promise<boolean>(resolve => phone.emit('join', id).emit('level', level, resolve))

it('pausar när den som är på tur tappar anslutningen medan klockan går', async () => {
  server = createServer(':memory:', () => now, { devTools: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const first = connect()
  const second = connect()
  for (const phone of [first, second]) await joinAs(phone, id, 'adult')
  const ready = seen(tv, bet => bet.stage === 'ready')
  const betting = seen(second, bet => bet.stage === 'betting')
  tv.emit('devJump', 'bet')
  await betting
  second.emit('wager', 'abstain', 0)
  await ready
  const running = seen(tv, bet => bet.stage === 'running')
  // En vuxens klocka går igång av sig själv (#1262).
  now += 10000
  await running
  const paused = seen(tv, (_, game) => game.paused)
  first.close()
  expect((await paused).bet!.stage).toBe('running')
})

it('kör en utmaning med barnversion, en enda utbetalning, återanslutning och paus utan TV', async () => {
  server = createServer(':memory:', () => now, { devTools: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const host = randomUUID()
  const tv = connect(host)
  const [id] = await once(tv.emit('create'), 'room')
  const token = randomUUID()
  const first = connect(token)
  const second = connect()
  for (const [phone, level] of [[first, 'child'], [second, 'adult']] as const) await joinAs(phone, id, level)

  const ready = seen(tv, bet => bet.stage === 'ready')
  const betting = seen(second, bet => bet.stage === 'betting')
  tv.emit('devJump', 'bet')
  await betting
  second.emit('wager', 'abstain', 0)
  const shown = (await ready).bet!.challenge!.text
  expect(ORAL_PAIRS.map(p => p.child.text)).toContain(shown)

  let rejected = false
  first.on('rejected', () => { rejected = true })
  second.on('rejected', () => { rejected = true })
  second.emit('begin')
  const running = seen(tv, bet => bet.stage === 'running')
  first.emit('begin')
  first.emit('begin')
  await running

  // Utan TV stannar klockan, och den går vidare när spelet fortsätter.
  const paused = seen(first, (_, game) => game.paused)
  tv.close()
  await paused
  now += 600000
  const tvAgain = connect(host)
  const back = seen(tvAgain, (_, game) => game.paused)
  tvAgain.emit('create')
  expect((await back).bet!.stage).toBe('running')
  const resumed = seen(tvAgain, (_, game) => !game.paused)
  tvAgain.emit('host', 'resume')
  expect((await resumed).bet!.stage).toBe('running')

  const coins = new Promise<number>(resolve => first.on('roster', (profiles: ElfProfile[]) => { if (profiles[0]!.coins) resolve(profiles[0]!.coins) }))
  const result = seen(tvAgain, bet => bet.stage === 'result')
  now += 2000
  const challenge = ORAL_PAIRS.find(p => p.child.text === shown)!.child
  const voting = seen(tvAgain, bet => bet.stage === 'vote')
  if (challenge.hold) now += challenge.seconds! * 1000
  else { first.emit('stop'); first.emit('stop') }
  // #1095: den andra, som inte gjorde utmaningen, röstar.
  second.emit('vote', (await voting).phase, true)
  expect((await result).bet).toMatchObject({ cleared: true, reward: 26 })
  // Två spelare: tre turer var, och 80 delat på tre (#1242).
  expect(await coins).toBe(26)

  // Efter resultatet går turen vidare av sig själv.
  // #1075: nästa omgång väntar på Redo från alla.
  const held = new Promise<GameView>(resolve => {
    const listen = (game: GameView) => { if (game.preparation) { second.off('game', listen); resolve(game) } }
    second.on('game', listen)
  })
  now += 6000
  const { preparation, phase } = await held
  expect(preparation).toMatchObject({ round: 2, rounds: 6 })
  const next = seen(second, bet => bet.stage === 'betting')
  for (const phone of [first, second]) phone.emit('ready', phase)
  expect((await next).bet).toMatchObject({ actor: 2, mine: true })
  // Den som är barn tittar nu och satsar, så att klockan kan starta för den andra.
  const cleared = seen(second, bet => bet.stage === 'ready')
  first.emit('wager', 'yes', 5)
  await cleared
  // #1326: insatsen höjs över anslutningen, tills klockan startar.
  now += 2000
  const raised = seen(first, bet => bet.me?.stake?.amount === 15)
  first.emit('wager', 'raise', 10)
  expect((await raised).bet!.me).toMatchObject({ balance: 26, raise: [5, 10] })
  expect(rejected).toBe(false)
})
