import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'

// Testgräns (#1213): socketkontraktet. TV:n lämnar kontrollen med `handover`, och servern avgör vad mobilen får.
const clients: Socket[] = []
let server: ReturnType<typeof createServer>
const latest = new WeakMap<Socket, GameView>()

function connect(token: string = randomUUID()) {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  socket.on('game', (game: GameView) => latest.set(socket, game))
  clients.push(socket)
  return socket
}

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const view = (socket: Socket) => latest.get(socket)!
const answered = { timeout: 4000 }
const sleep = () => new Promise(resolve => setTimeout(resolve, 150))

async function room(mini = false) {
  server = createServer()
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const tokens = [randomUUID(), randomUUID(), randomUUID()]
  const phones: Socket[] = []
  for (const token of tokens) {
    const phone = connect(token)
    await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
    phones.push(phone)
  }
  tv.emit('start', ...mini ? ['family', 'mini'] : [])
  await expect.poll(() => mini ? view(tv)?.menu?.length : view(tv)?.phase, answered).toBeTruthy()
  return { id: String(id), tv, phones, tokens }
}

// #1288: valen före ett spel följer med kontrollen.
it('den som har kontrollen får valet av vilka som visar, de andra inte', async () => {
  const { tv, phones: [first, second] } = await room(true)
  tv.emit('pick', 'julcharader')
  await expect.poll(() => !!view(tv).preparation?.actors, answered).toBe(true)
  tv.emit('handover', 2)
  await expect.poll(() => view(second).preparation?.actors?.length, answered).toBe(3)
  expect(view(first).preparation).not.toHaveProperty('actors')
  second.emit('host', 'actor', 1)
  await expect.poll(() => view(tv).preparation?.actors?.[0]?.on, answered).toBe(false)
})

it('TV:n lämnar kontrollen till en spelare, som får pausa, fortsätta och hoppa över', async () => {
  const { tv, phones: [first, second] } = await room()
  tv.emit('handover', 2)
  await expect.poll(() => view(second).remote, answered).toBe(2)
  expect(view(tv).remote).toBe(2)
  expect(view(first).remote).toBeUndefined()
  second.emit('host', 'pause')
  await expect.poll(() => view(tv).paused, answered).toBe(true)
  second.emit('host', 'resume')
  await expect.poll(() => view(tv).paused, answered).toBe(false)
  second.emit('host', 'introdone')
  await expect.poll(() => !!view(tv).wyr, answered).toBe(true)
  second.emit('host', 'skip')
  await expect.poll(() => !!view(tv).wyr, answered).toBe(false)
})

it('en spelare utan kontrollen kan inte styra TV:n', async () => {
  const { tv, phones: [first, second] } = await room()
  first.emit('host', 'pause')
  await sleep()
  expect(view(tv).paused).toBe(false)
  tv.emit('handover', 2)
  await expect.poll(() => view(second).remote, answered).toBe(2)
  first.emit('host', 'pause')
  first.emit('handover', 1)
  await sleep()
  expect(view(tv).paused).toBe(false)
  expect(view(tv).remote).toBe(2)
})

it('den som har kontrollen kan aldrig avsluta, börja om, ta bort spelare eller lämna den vidare', async () => {
  const { tv, phones: [first, second] } = await room()
  let ended = false
  tv.on('ended', () => { ended = true })
  tv.emit('handover', 2)
  await expect.poll(() => view(second).remote, answered).toBe(2)
  second.emit('end')
  second.emit('host', 'restart')
  second.emit('host', 'remove', 1)
  second.emit('handover', 1)
  second.emit('pick', 'julcharader')
  second.emit('start')
  await sleep()
  expect(ended).toBe(false)
  expect(view(tv).phase).toBe('intro')
  expect(view(tv).players).toBe(3)
  expect(view(tv).remote).toBe(2)
  expect(view(first).remote).toBeUndefined()
})

it('TV:n kan alltid ta tillbaka kontrollen', async () => {
  const { tv, phones: [, second] } = await room()
  tv.emit('handover', 2)
  await expect.poll(() => view(second).remote, answered).toBe(2)
  tv.emit('handover', null)
  await expect.poll(() => view(second).remote, answered).toBeUndefined()
  expect(view(tv).remote).toBeUndefined()
  second.emit('host', 'pause')
  await sleep()
  expect(view(tv).paused).toBe(false)
})

it('kontrollen finns kvar när mobilen ansluter på nytt, men inte utan TV', async () => {
  const { id, tv, phones: [, second], tokens } = await room()
  tv.emit('handover', 2)
  await expect.poll(() => view(second).remote, answered).toBe(2)
  second.close()
  const again = connect(tokens[1])
  again.emit('join', id)
  await expect.poll(() => view(again)?.remote, answered).toBe(2)
  tv.close()
  await sleep()
  again.emit('host', 'pause')
  await sleep()
  expect(view(again).paused).toBe(false)
})

it('den som lämnar spelet förlorar kontrollen', async () => {
  const { tv, phones: [, second] } = await room()
  tv.emit('handover', 2)
  await expect.poll(() => view(tv).remote, answered).toBe(2)
  second.emit('leave')
  await expect.poll(() => view(tv).players, answered).toBe(2)
  expect(view(tv).remote).toBeUndefined()
})

it('en tittare får varken lämna kontrollen eller se vem som har den', async () => {
  const { id, tv, phones: [, second] } = await room()
  const viewer = connect()
  await once(viewer.emit('watch', id), 'game')
  viewer.emit('handover', 2)
  await sleep()
  expect(view(second).remote).toBeUndefined()
  tv.emit('handover', 2)
  await expect.poll(() => view(second).remote, answered).toBe(2)
  await sleep()
  expect(view(viewer).remote).toBeUndefined()
})

it('ett sent tryck efter att TV:n tagit tillbaka kontrollen kastar inte ut mobilen', async () => {
  const { tv, phones: [, second] } = await room()
  let rejected = false
  second.on('rejected', () => { rejected = true })
  tv.emit('handover', 2)
  await expect.poll(() => view(second).remote, answered).toBe(2)
  tv.emit('handover', null)
  second.emit('host', 'skip')
  await sleep()
  expect(rejected).toBe(false)
  expect(view(tv).phase).toBe('intro')
})
