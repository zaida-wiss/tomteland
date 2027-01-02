import { MAX_PLAYERS } from './limits.js'
import { saidInCall } from './allergies.js'
import { storyAllergies } from './egenheter.js'
import { aboutNissar } from './heard.js'
import { roundProfiles, assignProfiles, cleanName, roster, sillyName, isPlayer, onlyPlayers, withoutLevels, withoutPlayerNames, nextOutfit, stepName, stepOutfit, nearOutfits, newBody, isOthersName, withBodyNames, isArriving, seated } from './profiles.js'
import { NISSE_IDS } from './nisseTexter.js'
import { localStore, type Store, type Session } from './store.js'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { createServer as createHttpServer } from 'node:http'
import { Server, type Socket } from 'socket.io'
import type { ClientEvents, ServerEvents } from '@tomteland/shared'
import { closesAt } from './charades.js'
import { strokeTurn, tickTurn } from './drawing.js'
import { ATTEMPTS, connectedVotes, newGame, play, view, type Command, type Game } from './engine.js'
import { betActive, betCloses } from './bet.js'
import { AUCTION_ITEMS, SOLD_ITEMS, nextSale, type Kind } from './auction.js'
import { tipView } from './tips.js'
import { timingCloses } from './timing.js'
import { sortingCloses } from './sorting.js'
import { closes as lettersCloses, lettersActive } from './letters.js'
import { parcelActive, parcelCloses } from './parcel.js'
import { nudgeDue } from './quips.js'
import { raceActive, raceCloses, SIDES, TROUBLES, type Side, type Trouble } from './race.js'
import { MOVES, restoreSkating, skatingActive, skatingCloses, type Move } from './skating.js'
import { devJump, DEV_PLACES, DEV_STEPS, type DevPlace } from './devJump.js'
import type { MiniId } from './mini.js'
import { lastMidnight } from './midnight.js'
import { forgetDeparted } from './departed.js'
import { acceptPhoto, fetchPhotos, newVault, pruneVault, reactionCloses, type Vault } from './reaction.js'

// Ett ej avslutat spel sparas så här länge (beslut 2026-12-24).
const KEPT = 14 * 86400000

function gameCode() {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
  return Array.from(randomBytes(10), byte => alphabet[byte % 32]).join('')
}

type Client = Socket<ClientEvents, ServerEvents>
type Room = {
  /** Rörelser i skridskoåkningen (#1016) sedan förra gången. */
  skate: { player: string, move: Move, at: number }[]
  /** Lutningar i skridskoloppet (#1107) sedan förra gången. */
  lean: { player: string, side: Side, trouble?: Trouble, at: number }[]
  session: Session
  tv?: Client
  /** TV-kontrollen (#1213): spelaren som får styra, tills TV:n tar tillbaka den. Bara i minnet. */
  remote?: string
  /** Alla som har haft kontrollen: deras sena tryck ignoreras i stället för att nekas. */
  lent?: Set<string>
  /** Tittare på distans (#994): får samma vy som TV:n och får inte göra något. */
  viewers: Set<Client>
  players: Map<string, Client>
  /** Reaktionsfotona (#529): bara i minnet, aldrig i sessionen, på disk eller i loggar. */
  vault: Vault
  // Spelarnas egna bilder (#683). Bara i minnet: aldrig i databasen eller i loggar.
  photos: Map<string, { data: string, version: number }>
  /** Samtalet som senast skickades till varje mobil (#212). */
  tips: Map<string, string | undefined>
}

// 240 pixlar bred jpeg från fotoredigeraren ryms med god marginal.
const MAX_PHOTO_LENGTH = 100_000
const isPhoto = (value: unknown): value is string => typeof value === 'string' && value.length <= MAX_PHOTO_LENGTH &&
  /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)
// Ett streck är en lista punkter, färg och tjocklek. Att punkterna ligger mellan 0 och 1 kontrolleras i drawing.ts.
function isStroke(value: unknown): value is { points: [number, number][], color: string, width: number } {
  if (!value || typeof value !== 'object') return false
  const { points, color, width } = value as Record<string, unknown>
  return Array.isArray(points) && typeof color === 'string' && typeof width === 'number'
}

export function createServer(source: string | Store = ':memory:', now = Date.now, { devTools = false, minigames = false } = {}) {
  const db = typeof source === 'string' ? localStore(source) : source
  const http = createHttpServer((request, response) => {
    if (request.url?.split('?')[0] === '/revision.txt') {
      response.writeHead(200, { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' })
        .end(process.env.RENDER_GIT_COMMIT ?? 'local')
    } else if (request.url === '/health') response.writeHead(200).end('ok')
    else response.writeHead(404).end()
  })
  const devFrontend = 'https://tomteland-dev.vercel.app'
  const devServer = process.env.RENDER_EXTERNAL_HOSTNAME === 'tomteland-dev.onrender.com'
  const frontend = devServer ? devFrontend : process.env.FRONTEND_ORIGIN ?? devFrontend
  const url = new URL(frontend)
  if (url.origin !== frontend || url.protocol !== 'https:') {
    throw new Error('FRONTEND_ORIGIN måste vara ett HTTPS-ursprung utan sökväg')
  }
  function allowed(origin: string | undefined) {
    if (!origin || origin === frontend) return true
    const webPorts = ['4173', '5173', process.env.TEST_WEB_PORT].filter(Boolean)
    return !process.env.RENDER && process.env.NODE_ENV !== 'production' &&
      /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+):(\d+)$/.test(origin) &&
      webPorts.includes(origin.slice(origin.lastIndexOf(':') + 1))
  }
  const io = new Server<ClientEvents, ServerEvents>(http, {
    cors: { origin: (origin, done) => done(null, allowed(origin)) },
    allowRequest: (request, done) => done(null, allowed(request.headers.origin))
  })
  http.once('close', () => db.close())
  const rooms = new Map<string, Room>()

  function restoreRoom(session: Session): Room {
    if (session.game) session = { ...session, game: restoreSkating(session.game) }
    // Ett sparat mord fortsätter aldrig med barn (#1133): tillbaka till lobbyn, där mysteriet lottas om utan mord.
    if (session.game?.mystery?.event === 'murder' && Object.values(session.profiles ?? {}).some(profile => profile.level === 'child'))
      session = { ...session, game: { ...newGame(), lastQuestionIds: session.game.lastQuestionIds } }
    const game = session.game
    if (game?.ready) session = { ...session, game: { ...game, ...connectedVotes(game, []) } }
    return { session, viewers: new Set(), players: new Map(), photos: new Map(), vault: newVault(), tips: new Map(), skate: [], lean: [] }
  }

  const online = (room: Room) => [...room.players.keys()].filter(member => isPlayer(room.session, member))
  const children = (room: Room, members: string[]) => members.filter(member => room.session.profiles?.[member]?.level === 'child')

  // Bilderna från ett avslutat spel raderas senast vid midnatt, om ingen har tryckt Avsluta (#700).
  const overnight = ({ finishedAt }: Session) => finishedAt !== undefined && finishedAt < lastMidnight(now())
  // Varje anslutning får bara det som är nytt, så att bilderna inte skickas om vid varje tryck.
  const sentPhotos = new WeakMap<Client, Map<number, number>>()
  let photoVersion = 0
  function sendPhotos(room: Room, client: Client) {
    const visible = new Map([...room.photos].filter(([member]) => room.session.profiles?.[member] && isPlayer(room.session, member))
      .map(([member, photo]) => [room.session.profiles![member].seat, photo]))
    const sent = sentPhotos.get(client) ?? new Map<number, number>()
    const changes: Record<number, string | null> = {}
    for (const seat of sent.keys()) if (!visible.has(seat)) changes[seat] = null
    for (const [seat, photo] of visible) if (sent.get(seat) !== photo.version) changes[seat] = photo.data
    if (!Object.keys(changes).length) return
    client.emit('photos', changes)
    sentPhotos.set(client, new Map([...visible].map(([seat, photo]) => [seat, photo.version])))
  }

  // TV-kontrollen (#1213) hör till en spelare i spelet. Den som har lämnat eller tagits bort har den inte längre.
  const holder = ({ remote, session }: Room) => remote && isPlayer(session, remote) && !session.game?.left.includes(remote) ? remote : undefined

  function publish(room: Room, only?: Client) {
    if (overnight(room.session)) room.photos.clear()
    // TV:n och tittarna får samma vy.
    const screens = [room.tv, ...room.viewers].filter((client): client is Client => !!client && (!only || client === only))
    const receivers = [...room.players].filter(([, client]) => !only || client === only)
    for (const screen of screens) screen.emit('roster', roster(room.session, room.players))
    const peers = roster(room.session, room.players).map(({ seat, id, name, face, playerName }) => ({
      seat, id, name, ...face && { face }, ...playerName && { playerName }
    }))
    for (const [member, client] of receivers) {
      client.emit('roster', roster(room.session, room.players, member))
      client.emit('peers', peers)
      const near = nearOutfits(room.session, member)
      if (near) client.emit('near', near)
    }
    const playing = online(room)
    const state = { players: playing.length, rings: room.session.rings }
    for (const client of [...screens, ...receivers.map(([, client]) => client)]) {
      client.emit('lifetime', Math.max(0, room.session.expires.getTime() - now()), room.session._id)
      client.emit('state', state)
      sendPhotos(room, client)
    }
    const game = room.session.game ?? newGame()
    const timestamp = now()
    // Namnen är öppna för alla i spelet. De matchar platsnumren i spelet.
    const names = Object.entries(room.session.profiles ?? {}).filter(([member]) => isPlayer(room.session, member)).sort(([, a], [, b]) => a.seat - b.seat).map(([, profile]) => profile.name)
    // TV:ns val före ett spel (#1288) följer med TV-kontrollen.
    let choices: { short?: boolean, actors?: { seat: number, on: boolean }[] } = {}
    if (screens.length) {
      const shown = view(game, undefined, timestamp, names, playing)
      const { short, actors } = shown.preparation ?? {}
      choices = { ...short !== undefined && { short }, ...actors && { actors } }
      const held = holder(room)
      const remote = held ? room.session.profiles?.[held]?.seat : undefined
      // Bara TV:n behöver veta vem som har kontrollen, inte tittarna.
      for (const screen of screens) screen.emit('game', screen === room.tv && remote ? { ...shown, remote } : shown)
    }
    const villagers = room.session.villagers?.map(({ id, name }) => ({ id, name }))
    for (const [member, client] of receivers) {
      // Den som inte är med än får inget ur spelet, bara att hen kan välja eller väntar (#1317).
      if (isArriving(room.session, member)) {
        client.emit('game', { phase: game.phase, paused: false, players: 0, present: 0, done: 0, starters: 0, needed: 0, guessOpen: false,
          joining: game.queued?.includes(member) ? 'queued' : 'choose' })
        continue
      }
      const own = view(game, member, timestamp, names, playing)
      room.tips.set(member, own.tip?.id)
      if (own.framkommet) own.nisseFramkommet = aboutNissar(game, member, room.session.villagers)
      if (own.call?.open) own.call.villagers = villagers
      if (own.call?.active) {
        const { villager } = own.call.active
        own.call.active.name = villagers?.find(v => v.id === villager)?.name ?? ''
        own.call.active.allergy = saidInCall(room.session.villagers, villager)
      }
      if (member === holder(room)) {
        own.remote = room.session.profiles?.[member]?.seat
        if (own.preparation) Object.assign(own.preparation, choices)
      }
      client.emit('game', own)
    }
  }

  // Räknas från senaste aktiviteten, aldrig från skapandet.
  const deadline = () => new Date(now() + KEPT)
  function expire() {
    for (const [id, room] of rooms) {
      if (room.session.expires.getTime() > now()) continue
      rooms.delete(id)
      room.vault.clear()
      for (const client of [room.tv, ...room.viewers, ...room.players.values()]) client?.emit('rejected')
    }
  }
  // One authoritative process. Serialize admission and writes before publishing.
  let pending = Promise.resolve()
  // Nattrensningen körs en gång efter varje midnatt, och vid start eftersom en gratis server kan ha sovit då.
  let purged: number | undefined
  function purge() {
    const midnight = lastMidnight(now())
    if (midnight === purged) return
    pending = pending.then(async () => {
      await db.purge(new Date(now()), midnight, [...rooms.keys()])
      purged = midnight
    }).catch(() => { /* Ett nytt försök görs nästa minut. */ })
  }
  purge()
  // Ett avslutat spel i ett öppet rum: bilder och riktiga namn raderas vid midnatt, om ingen har tryckt Avsluta.
  function purgeFinished() {
    for (const [id, room] of rooms) {
      pending = pending.then(async () => {
        if (rooms.get(id) !== room || !overnight(room.session)) return
        const named = Object.values(room.session.profiles ?? {}).some(profile => profile.playerName)
        if (named) {
          const updated = { ...room.session, profiles: withoutPlayerNames(room.session.profiles), version: room.session.version + 1 }
          await db.save(updated)
          room.session = updated
        }
        if (named || room.photos.size) publish(room)
      }).catch(() => { /* Ett nytt försök görs nästa minut. */ })
    }
  }
  // Vid midnatt raderas bild och riktigt namn för den som har lämnat och inte kommit tillbaka (#1306).
  async function forgetLeft(room: Room) {
    const { members, session } = forgetDeparted(room.session, lastMidnight(now()))
    let changed = false
    for (const member of members) changed = room.photos.delete(member) || changed
    if (session !== room.session) {
      const updated = { ...session, version: session.version + 1 }
      await db.save(updated)
      room.session = updated
      changed = true
    }
    if (changed) publish(room)
  }
  function purgeLeft() {
    for (const [id, room] of rooms) {
      pending = pending.then(async () => {
        if (rooms.get(id) === room) await forgetLeft(room)
      }).catch(() => { /* Ett nytt försök görs nästa minut. */ })
    }
  }
  const cleanup = setInterval(() => { expire(); purge(); purgeFinished(); purgeLeft() }, 60000).unref()
  http.once('close', () => clearInterval(cleanup))

  async function applyCommand(room: Room, order: Command, activity = true) {
    const session = room.session
    const playing = online(room)
    // Vid start räknas alla barn, även den vars mobil är borta: mysteriet låses här (#1133).
    const child = children(room, order.type === 'start' ? order.players : playing)
    // Byborna lottas före mysteriet, så att ledtrådarna kan sålla på deras allergier (#904, #1148).
    const drawn = order.type === 'start' && order.mode !== 'mini' ? roundProfiles(started(room.session, order.mode)) : undefined
    // Ett valt mysterium har fasta allergier (ägaren 2026-12-30).
    const fixed = order.type === 'start' && order.story ? storyAllergies(order.story) : undefined
    const villagers = drawn && (fixed ? drawn.map(villager => ({ ...villager, allergy: fixed[villager.id] })) : drawn)
    const allergies = villagers && Object.fromEntries(villagers.map(v => [v.id, typeof v.allergy === 'string' ? v.allergy : undefined]))
    const game = play(session.game ?? newGame(), order, { now: now(), online: playing, child, allergies, wired: minigames && room.tv?.handshake.auth.baraCharader !== true, auction: devTools ? AUCTION_ITEMS : SOLD_ITEMS })
    if (!game) return false
    await commit(room, game, order.type === 'start', activity, villagers)
    return true
  }
  // Sessionen som spelet börjar med: bara de som har valt, och i hela spelet med kroppens namn.
  function started(session: Session, mode: Game['mode']) {
    const chosen = onlyPlayers(session)
    return mode !== 'mini' ? { ...chosen, profiles: withBodyNames(chosen.profiles) } : chosen
  }

  async function commit(room: Room, game: Game, atStart: boolean, activity = true, drawn?: Session['villagers']) {
    const session = atStart ? started(room.session, game.mode) : room.session
    // Den som har kommit in får sin plats sist (#1317). Riktiga namn står kvar för vinnaren och avslöjandet (#1382).
    const places = seated(session, game)
    const profiles = withoutLevels(overnight(session) ? withoutPlayerNames(places) : places, game)
    // Lobbyn har inga bybor: efter Börja om lottas de med kropparna som gäller vid nästa start (#1168).
    const villagers = atStart ? drawn ?? roundProfiles(session) : game.phase === 'lobby' ? undefined : session.villagers
    const finishedAt = game.winner || (game.solved?.length && !game.tiebreak) ? session.finishedAt ?? now() : undefined
    const updated = { ...session, villagers, ...profiles && { profiles }, game, finishedAt, expires: activity ? deadline() : session.expires, version: session.version + 1 }
    await db.save(updated)
    room.session = updated
    // Nytt spel: TV-kontrollen (#1213) börjar hos TV:n igen.
    if (game.phase === 'lobby') room.remote = undefined
    pruneVault(game, room.vault)
    // Den som inte hann välja är inte med och får veta det.
    for (const [member, client] of room.players) if (!(member in updated.members)) {
      room.players.delete(member)
      client.emit('rejected')
    }
    publish(room)
  }
  // Expiry uses the same serialized commands as a tap arriving at the deadline.
  const tick = setInterval(() => {
    for (const [id, current] of rooms) {
      const game = current.session.game
      // Bara mobilen som ska ringa får en uppdatering. De andra märker inget.
      if (game?.tips) for (const [member, client] of current.players) {
        if (tipView(game, member, now())?.id !== current.tips.get(member)) publish(current, client)
      }
      // Skridskoåkningens rörelser (#1016) samlas, så att spelet sparas och skickas ut högst en gång per varv, hur många som än åker.
      if (current.skate.length) {
        const moves = current.skate.splice(0)
        pending = pending.then(async () => {
          if (rooms.get(id) === current) await applyCommand(current, { type: 'skate', moves })
        }).catch(() => { /* Nästa tag räknas i stället. */ })
      }
      if (current.lean.length) {
        const leans = current.lean.splice(0)
        pending = pending.then(async () => {
          if (rooms.get(id) === current) await applyCommand(current, { type: 'lean', leans })
        }).catch(() => { /* Nästa skär räknas i stället. */ })
      }
      const round = game?.minigame
      // Finalens klocka (#567) går före allt annat. Ett pågående fönster går före minispelets klocka.
      const closes = game?.finalClock && !game.timing?.utslag ? game.finalClock.deadline : Math.min(game?.wait ? game.wait.deadline : game?.bet && !game.bet.finished ? betCloses(game.bet) : game?.timing && !game.timing.finished ? timingCloses(game.timing) : game?.sorting && !game.sorting.finished ? sortingCloses(game.sorting) : game?.reaction && !game.reaction.finished ? reactionCloses(game.reaction) : game && lettersActive(game) ? lettersCloses(game.letters!) : game && parcelActive(game) ? parcelCloses(game.parcel!) : game?.skating ? skatingCloses(game.skating) : game?.race ? raceCloses(game.race) : round && !round.finished ? closesAt(round) : Infinity, Math.min(Infinity, ...game?.drawing?.map(turn => turn.frozen === undefined ? turn.deadline ?? Infinity : Infinity) ?? []), game?.auction?.war ? nextSale(game.auction.war) : Infinity)
      if (game?.paused || game?.between) continue
      if (closes > now()) {
        // Spelens egna tidsgränser går före. Ett tips (#1115) skickas bara när ingen har gått ut.
        if (game && nudgeDue(game, now())) pending = pending.then(async () => {
          if (rooms.get(id) === current) await applyCommand(current, { type: 'nudge' }, false)
        }).catch(() => { /* Tipset får komma nästa varv. */ })
        continue
      }
      pending = pending.then(async () => {
        expire()
        if (rooms.get(id) === current && current.session.game === game) {
          await applyCommand(current, { type: 'timeout' }, false)
        }
      }).catch(() => { /* Keep the expired deadline for the next retry. */ })
    }
  }, 250).unref()
  http.once('close', () => clearInterval(tick))

  io.on('connection', socket => {
    const token = socket.handshake.auth.token
    const persistent = typeof token === 'string' && /^[a-f0-9-]{36}$/i.test(token)
    const key = persistent ? createHash('sha256').update(token).digest('hex') : randomUUID()
    let room: Room | undefined
    let memberKey = ''
    function enqueue(command: () => Promise<void>) {
      pending = pending.then(async () => {
        expire()
        if (socket.connected) await command()
      }).catch(() => { socket.emit('rejected') })
    }
    function reject() { socket.emit('rejected') }
    // En tittare (#994) kan bara se. Allt annat den skickar slängs innan det når spelet.
    let watching = false
    socket.use(([event], next) => { if (!watching || event === 'reactionPhotos' || event === 'visibility') next() })

    socket.on('watch', id => {
      if (room) return
      watching = true
      enqueue(async () => {
        if (room || typeof id !== 'string' || id.length !== 36) return reject()
        const target = rooms.get(id)
        const session = target?.session ?? await db.find({ _id: id }, new Date(now()))
        if (!session) { socket.emit('missingRoom', id); return }
        if (!socket.connected) return
        room = target ?? restoreRoom(session)
        rooms.set(id, room)
        room.viewers.add(socket)
        // Samma skylt som på TV:n. Numret och QR-koden är för dem som vill spela med en mobil.
        socket.emit('room', id)
        if (session.code) socket.emit('code', session.code)
        publish(room, socket)
      })
    })

    // Startsidan frågar vilket rum mobilen är med i (#1001). Så behöver telefonen aldrig spara rumsadressen.
    socket.on('myRoom', () => enqueue(async () => {
      if (room || !persistent) return
      for (const [id, { session }] of rooms) {
        const member = createHash('sha256').update(id + key).digest('hex')
        if (session.members[member] && !session.game?.left.includes(member) && session.expires.getTime() > now()) return void socket.emit('myRoom', id)
      }
    }))

    socket.on('create', () => enqueue(async () => {
      if (room) return reject()
      let session = await db.find({ owner: key }, new Date(now()))
      if (!session) {
        session = { _id: randomUUID(), code: gameCode(), owner: key, rings: 0, members: {}, expires: deadline(), version: 0 }
        await db.save(session)
      }
      const existing = rooms.get(session._id)
      if (!session.code || (!session.profiles && Object.keys(session.members).length)) {
        session = { ...session, code: session.code ?? gameCode(), profiles: assignProfiles(session), version: session.version + 1 }
        await db.save(session)
        if (existing) existing.session = session
      }
      if (!socket.connected) return
      room = existing ?? restoreRoom(session)
      const previous = room.tv
      room.tv = socket
      previous?.disconnect(true)
      rooms.set(session._id, room)
      socket.emit('room', session._id)
      socket.emit('code', session.code!)
      publish(room)
    }))

    socket.on('join', id => enqueue(async () => {
      if (!await join(id)) reject()
    }))
    socket.on('joinCode', code => enqueue(async () => {
      if (room) return
      if (!persistent || await db.countFailures(key, new Date(now())) >= 5) return reject()
      if (typeof code === 'string' && /^[A-Z2-9]{10}$/.test(code)) {
        const session = await db.find({ code }, new Date(now()))
        if (session && await join(session._id)) {
          socket.emit('joined', session._id)
          return
        }
      }
      await db.recordFailure(key, new Date(now() + 60000))
      reject()
    }))

    async function join(id: string) {
      if (room || typeof id !== 'string' || id.length !== 36) return false
      memberKey = createHash('sha256').update(id + key).digest('hex')
      const target = rooms.get(id)
      const session = target?.session ?? await db.find({ _id: id }, new Date(now()))
      if (!session) { socket.emit('missingRoom', id); return false }
      let secret = session.members[memberKey]
      const active = target ?? restoreRoom(session)
      if (!secret) {
        // En ny kan komma in också mitt i spelet, tills mysteriet är löst (#1317).
        const over = !!session.game?.winner || !!session.game?.solved?.length
        if (!target?.tv || over || Object.keys(session.members).length >= MAX_PLAYERS) return false
        secret = randomUUID()
        const updated = { ...session, members: { ...session.members, [memberKey]: secret }, version: session.version + 1 }
        updated.profiles = assignProfiles(updated)
        await db.save(updated)
        active.session = updated
      }
      if (!socket.connected) return
      room = active
      rooms.set(id, active)
      const previous = active.players.get(memberKey)
      active.players.set(memberKey, socket)
      previous?.disconnect(true)
      socket.emit('private', secret)
      // QR-koden tar tillbaka den som har lämnat (#1306). Har midnatt passerat är namn och bild redan borta.
      // Görs före första vyn, som annars säger att spelaren har lämnat.
      let returned = false
      if (active.session.game?.left.includes(memberKey)) {
        await forgetLeft(active)
        returned = await applyCommand(active, { type: 'rejoin', player: memberKey })
      }
      // Den som inte har valt nivå syns inte för de andra än.
      if (!returned) publish(active, isPlayer(active.session, memberKey) ? undefined : socket)
      // Ritaren är tillbaka: klockan går igen (#733).
      if (active.session.game?.drawing?.some(turn => turn.away && turn.drawer === memberKey)) await applyCommand(active, { type: 'sync' }, false)
      return true
    }

    // Spelarens egen bild visas för alla (beslut 2026-12-24). `null` tar bort den.
    socket.on('photo', value => enqueue(async () => {
      if (!room || rooms.get(room.session._id) !== room || room.players.get(memberKey) !== socket) return
      if (!room.session.profiles?.[memberKey] || overnight(room.session)) return
      if (value === null) {
        if (!room.photos.delete(memberKey)) return
      } else {
        if (!isPhoto(value) || room.photos.get(memberKey)?.data === value) return
        room.photos.set(memberKey, { data: value, version: ++photoVersion })
      }
      publish(room)
    }))

    // Development accepts a fictional face selector only, never uploaded images.
    socket.on('portrait', face => enqueue(async () => {
      if (!room || rooms.get(room.session._id) !== room || room.players.get(memberKey) !== socket) return
      const session = room.session
      const profile = session.profiles?.[memberKey]
      if (!profile || (session.game && session.game.phase !== 'lobby')) return
      if (face !== 'smile' && face !== 'standard') return
      if (face === (profile.face ?? 'standard')) return
      const updatedProfile = face === 'smile' ? { ...profile, face } : { ...profile, face: undefined }
      const profiles = { ...session.profiles, [memberKey]: updatedProfile }
      const updated = { ...session, profiles, expires: deadline(), version: session.version + 1 }
      await db.save(updated)
      room.session = updated
      publish(room)
    }))

    // Profilen ändras i lobbyn. Nissenamnet bara i Bara minispel (beslut 2026-12-28): i lobbyn eller vid menyn.
    const lobby = (game?: Game) => !game || game.phase === 'lobby'
    const nameable = (game?: Game) => game?.mode === 'mini' && (lobby(game) || !!game.menu)
    function changeProfile(change: (profile: NonNullable<Session['profiles']>[string], taken: string[]) => object | undefined | false,
      acknowledge?: (ok: boolean) => void, allowed = lobby) {
      return enqueue(async () => {
        if (!room || rooms.get(room.session._id) !== room || room.players.get(memberKey) !== socket) return
        const session = room.session
        const profile = session.profiles?.[memberKey]
        // Den som inte är med än väljer nisse och namn som i lobbyn (#1317).
        if (!profile || !(allowed(session.game) || isArriving(session, memberKey))) {
          if (typeof acknowledge === 'function') acknowledge(false)
          return
        }
        const taken = Object.entries(session.profiles ?? {}).filter(([m]) => m !== memberKey).map(([, p]) => p.name)
        const next = change(profile, taken)
        if (typeof acknowledge === 'function') acknowledge(next !== false)
        if (!next) return
        const profiles = { ...session.profiles, [memberKey]: { ...profile, ...next } }
        const updated = { ...session, profiles, expires: deadline(), version: session.version + 1 }
        await db.save(updated)
        room.session = updated
        // Vuxen eller barn väljs sist: då är den som kom mitt i spelet klar att släppas in (#1317).
        if ('level' in next && isArriving(updated, memberKey) && !updated.game!.queued?.includes(memberKey)
          && await applyCommand(room, { type: 'join', player: memberKey })) return
        publish(room)
      })
    }
    socket.on('nickname', (value, acknowledge) => void changeProfile((profile, taken) => {
      // Slumpen ger aldrig samma namn som nu, så att 🎲 alltid byter.
      const fresh = () => sillyName([...taken, profile.name])
      const name = value === '' ? fresh() : cleanName(value) ?? fresh()
      // Två nissar får inte heta samma sak (skiftlägesokänsligt).
      if (taken.some(other => other.toLowerCase() === name.toLowerCase()) || isOthersName(name, profile.id)) return false
      return name === profile.name ? undefined : { name }
    }, acknowledge, nameable))
    socket.on('playerName', value => void changeProfile(profile => {
      // Ett avslutat spels namn är raderade efter midnatt och skrivs inte in igen.
      if (overnight(room!.session)) return undefined
      const playerName = cleanName(value)
      return playerName === profile.playerName ? undefined : { playerName }
    }))
    socket.on('level', (value, acknowledge) => void changeProfile(profile => {
      if (value !== 'adult' && value !== 'child') return false
      // Ett mord spelas aldrig med barn (#1133), inte heller med ett som kommer in efter start.
      if (value === 'child' && room!.session.game?.mystery?.event === 'murder') return false
      return value === profile.level ? undefined : { level: value }
    }, acknowledge))
    // Tärningen för figuren: ny dräkt och kropp, aldrig samma bild som någon annan.
    socket.on('outfit', () => void changeProfile(profile => newBody(profile,
      nextOutfit([profile.id, ...Object.values(room!.session.profiles ?? {}).map(p => p.id)]), room!.session.game?.mode === 'mini')))

    // Svep och pilar: nästa eller föregående lediga figur eller namn, var för sig.
    socket.on('browse', (what, step) => void changeProfile((profile, taken) => {
      if (step !== 1 && step !== -1) return false
      if (what === 'name') {
        const name = stepName(profile.name, taken, step)
        return name === profile.name ? undefined : { name }
      }
      if (what !== 'figure') return false
      const others = Object.entries(room!.session.profiles ?? {}).filter(([m]) => m !== memberKey).map(([, p]) => p.id)
      const id = stepOutfit(profile.id, others, step)
      return id === profile.id ? undefined : newBody(profile, id, room!.session.game?.mode === 'mini')
    }, undefined, what === 'name' ? nameable : lobby))

    socket.on('ring', () => enqueue(async () => {
      if (room?.tv !== socket || rooms.get(room.session._id) !== room) return
      const session = room.session
      const updated = { ...session, rings: session.rings + 1, expires: deadline(), version: session.version + 1 }
      await db.save(updated)
      room.session = updated
      publish(room)
    }))

    // Every accepted game command counts as game activity for the 14 days.
    function command(build: () => Command | 'ignore' | undefined) {
      enqueue(async () => {
        if (!room || rooms.get(room.session._id) !== room) return reject()
        const order = build()
        // Ett sent tryck från TV-kontrollen (#1213), till exempel just när TV:n tog tillbaka den: bara vyn skickas om.
        if (order === 'ignore') return publish(room)
        if (!order || !await applyCommand(room, order)) {
          // Ett nekat kommando från en giltig TV eller spelare (dubbeltryck, utgången tid, två samtidigt) skickar om vyn (#894).
          // Bara det som inte går att tolka, eller en spelare som har lämnat, nekas.
          if (order && !room.session.game?.left.includes(memberKey)) return publish(room)
          return reject()
        }
      })
    }
    socket.on('start', (selected, mode, story) => command(() => {
      const tone = selected ?? 'family'
      if (room?.tv !== socket || !['family', 'traditional', 'playful'].includes(tone)) return
      return { type: 'start', tone, players: Object.keys(onlyPlayers(room.session).members), ...mode === 'mini' && { mode },
        ...typeof story === 'string' && { story } }
    }))
    // Läge B (#816): bara TV:n väljer nästa minispel. Okända val nekas av spelmotorn.
    socket.on('pick', minigame => command(() => room?.tv === socket && typeof minigame === 'string'
      ? { type: 'host', action: 'pick', minigame: minigame as MiniId } : undefined))
    // Avsluta: spelet och spelarnas profiler (inklusive bilder) tas bort och rummet stängs.
    socket.on('end', () => enqueue(async () => {
      if (!room || rooms.get(room.session._id) !== room) return reject()
      if (room.tv !== socket) return reject()
      const current = room
      const session = current.session
      await db.save({ ...session, game: undefined, villagers: undefined, profiles: undefined, members: {}, expires: new Date(now()), version: session.version + 1 })
      rooms.delete(session._id)
      current.vault.clear()
      current.photos.clear()
      for (const client of [current.tv, ...current.viewers, ...current.players.values()]) client?.emit('ended')
    }))
    // Val som bara TV:n har. Ett dubbeltryck eller ett val som inte gäller just nu kastar ingen ur spelet.
    // TV-kontrollen (#1213): spelaren får bara det som för spelet framåt, och bara medan TV:n är kvar.
    // Betänketiden i finalen går inte att korta: då avgörs spelet.
    const remoteMay = (action: string, step: unknown) => !!room?.tv && room.players.get(memberKey) === socket && holder(room) === memberKey &&
      (['pause', 'resume', 'introdone', 'short', 'actor'].includes(action) || (action === 'skip' && step !== 'thinking'))
    socket.on('handover', seat => enqueue(async () => {
      if (!room || rooms.get(room.session._id) !== room || room.tv !== socket) return
      const { session } = room
      if (!session.game || session.game.phase === 'lobby') return
      room.remote = seat === null ? undefined : Object.keys(session.profiles ?? {}).find(member => session.profiles![member]!.seat === seat && isPlayer(session, member))
      if (room.remote) (room.lent ??= new Set()).add(room.remote)
      publish(room)
    }))
    socket.on('host', (action, target, to) => command(() => {
      if (!(room?.tv === socket ? ['pause', 'resume', 'restart', 'skip', 'remove', 'introdone', 'stop', 'swap', 'sortsize', 'sortmove', 'sortredo', 'menu', 'short', 'actor'].includes(action) : remoteMay(action, target))) return room?.players.get(memberKey) === socket && room.lent?.has(memberKey) ? 'ignore' : undefined
      if (action === 'skip') return { type: 'host', action, ...(target === 'discussion' || target === 'thinking' || target === 'preparation') && { step: target } }
      // Sorteringskampen (#521): gruppstorlek, och en väntande deltagare till en ny plats.
      if (action === 'sortsize') return typeof target === 'number' && Number.isInteger(target) ? { type: 'host', action, size: target } : undefined
      if (action === 'sortmove' || action === 'sortredo') return typeof target === 'number' && typeof to === 'number' && Number.isInteger(target) && Number.isInteger(to) ? { type: 'host', action, seat: target, to } : undefined
      return { type: 'host', action, ...typeof target === 'number' && Number.isInteger(target) && { seat: target } }
    }))
    // Ett sent besked om ett klipp som redan har bytts ändrar ingenting.
    socket.on('narrated', clip => command(() => room?.tv === socket && typeof clip === 'string' ? { type: 'narrated', clip } : undefined))
    for (const type of ['ready', 'override'] as const) {
      socket.on(type, phase => command(() => room?.players.get(memberKey) === socket
        ? { type, phase, player: memberKey } : undefined))
    }
    socket.on('vote', (phase, cleared) => command(() => room?.players.get(memberKey) === socket && typeof cleared === 'boolean'
      ? { type: 'vote', phase, player: memberKey, cleared } : undefined))
    socket.on('charadeguess', (phase, card) => command(() => room?.players.get(memberKey) === socket && typeof card === 'string'
      ? { type: 'charadeguess', phase, player: memberKey, card } : undefined))
    // Mobilen anger nissen med bild-id, vilken som helst av de 30 (#1217). Orden i valen kontrolleras i spelmotorn.
    socket.on('guess', (culprit, item, place, motive) => command(() => {
      if (room?.players.get(memberKey) !== socket || !NISSE_IDS.includes(culprit)
        || [item, place, motive].some(value => typeof value !== 'string')) return
      return { type: 'guess', player: memberKey, culprit, item, place, motive }
    }))
    socket.on('seal', guesses => command(() => {
      if (room?.players.get(memberKey) !== socket || !Array.isArray(guesses) || guesses.length > ATTEMPTS
        || !guesses.every(g => g && NISSE_IDS.includes(g.culprit)
          && [g.item, g.place, g.motive].every(value => typeof value === 'string'))) return
      return { type: 'seal', player: memberKey,
        guesses: guesses.map(({ culprit, item, place, motive }) => ({ culprit, item, place, motive })) }
    }))
    // Mobilen startar ett köpt uppdrag (#496). Bara spelarens egna uppdrag kan startas.
    socket.on('mission', id => command(() => room?.players.get(memberKey) === socket && typeof id === 'string'
      ? { type: 'mission', player: memberKey, id } : undefined))
    socket.on('accuse', target => command(() => room?.players.get(memberKey) === socket && Number.isInteger(target)
      ? { type: 'accuse', player: memberKey, target } : undefined))
    socket.on('wyr', (pick, guess) => command(() => room?.players.get(memberKey) === socket && Number.isInteger(pick) && Number.isInteger(guess)
      ? { type: 'wyr', player: memberKey, pick, guess } : undefined))
    socket.on('tipheard', id => command(() => room?.players.get(memberKey) === socket && typeof id === 'string'
      ? { type: 'tipheard', player: memberKey, id } : undefined))
    // Rita-gissa (#503): regler och gränser ligger i engine och drawing.ts. Här bara formen på det som kommer in.
    // En telefon kan inte starta en tur. Det gör spelet, och än så länge bara utvecklingsvyns hopp.
    socket.on('drawready', () => command(() => room?.players.get(memberKey) === socket ? { type: 'drawready', player: memberKey } : undefined))
    socket.on('stroke', stroke => command(() => room?.players.get(memberKey) === socket && isStroke(stroke)
      ? { type: 'stroke', player: memberKey, stroke } : undefined))
    // Det pågående strecket (#732) går direkt till TV:n och sparas inte. Samma regler och gränser som ett färdigt streck.
    socket.on('strokeLive', stroke => {
      const game = room?.session.game
      if (!game?.drawing || game.paused || room?.players.get(memberKey) !== socket || !isStroke(stroke)) return
      const turn = game.drawing.find(turn => turn.drawer === memberKey)
      const accepted = turn && strokeTurn(tickTurn(turn, now()), memberKey, stroke, now())
      if (accepted) for (const screen of [room.tv, ...room.viewers]) screen?.emit('strokeLive', accepted.strokes.at(-1)!, accepted.team ?? 0)
    })
    socket.on('lettersMove', (from, to, seen) => command(() => room?.players.get(memberKey) === socket
      && Number.isInteger(from) && (to === null || Number.isInteger(to)) && typeof seen === 'string'
      ? { type: 'lettersmove', player: memberKey, from, to, seen } : undefined))
    socket.on('parcelPass', () => command(() => room?.players.get(memberKey) === socket ? { type: 'parcelpass', player: memberKey } : undefined))
    // Skridskoåkningen (#1016). Mobilen skickar bara vilken rörelse den har känt igen, aldrig någon bild.
    socket.on('skate', move => {
      if (room?.players.get(memberKey) !== socket || !room.session.game?.skating || !MOVES.includes(move) || room.skate.length >= 200) return
      room.skate.push({ player: memberKey, move, at: now() })
    })
    // Skridskoloppet (#1107). Mobilen skickar bara åt vilken sida man lutar, aldrig någon bild.
    socket.on('lean', (side, trouble, full) => {
      if (room?.players.get(memberKey) !== socket || !room.session.game?.race || !SIDES.includes(side) || room.lean.length >= 200) return
      room.lean.push({ player: memberKey, side, ...trouble && TROUBLES.includes(trouble) && { trouble }, ...full === true && { full }, at: now() })
    })
    socket.on('lettersSkip', () => command(() => room?.players.get(memberKey) === socket
      ? { type: 'lettersskip', player: memberKey } : undefined))
    // Köpt fördel (#632). Mobilen anger fördel och vald plats; servern kontrollerar båda.
    socket.on('use', (advantage, target) => command(() => room?.players.get(memberKey) === socket && typeof advantage === 'string'
      && (target === undefined || Number.isInteger(target))
      ? { type: 'use', player: memberKey, advantage, ...target !== undefined && { target } } : undefined))
    // Bara en bybo i det här spelet går att ringa.
    socket.on('buyMission', () => command(() => room?.players.get(memberKey) === socket
      ? { type: 'buymission', player: memberKey } : undefined))
    socket.on('call', villager => {
      if (!room?.session.villagers?.some(v => v.id === villager)) return
      command(() => room?.players.get(memberKey) === socket ? { type: 'call', player: memberKey, villager } : undefined)
    })
    for (const type of ['drawskip', 'drawundo', 'drawclear'] as const) {
      socket.on(type, nr => command(() => room?.players.get(memberKey) === socket && Number.isInteger(nr)
        ? { type, player: memberKey, nr } : undefined))
    }
    socket.on('drawguess', card => command(() => room?.players.get(memberKey) === socket && typeof card === 'string'
      ? { type: 'drawguess', player: memberKey, card } : undefined))
    // Säker på det? (#535): ett vad på Ja eller Nej, eller att avstå. Insatsen kontrolleras av spelet.
    socket.on('wager', (pick, amount) => command(() => room?.players.get(memberKey) === socket && ['yes', 'no', 'abstain', 'raise'].includes(pick)
      ? { type: 'wager', player: memberKey, pick, amount: Number(amount) } : undefined))
    for (const type of ['done', 'next', 'pause', 'resume', 'leave', 'wyrnext', 'stop', 'begin', 'missed', 'hangup', 'redo'] as const) {
      socket.on(type, () => command(() => room?.players.get(memberKey) === socket
        ? { type, player: memberKey } : undefined))
    }

    // Reaktionsfoto (#529): fotot går till rummets minne. Spelet får bara veta att ett har skickats.
    socket.on('reactionPhoto', (photo, acknowledge) => {
      if (typeof acknowledge !== 'function') return
      enqueue(async () => {
        const current = room
        const game = current?.session.game
        if (!current || rooms.get(current.session._id) !== current || current.players.get(memberKey) !== socket
          || !game?.reaction || typeof photo !== 'string') return acknowledge(false)
        const reaction = acceptPhoto(game.reaction, current.vault, memberKey, photo, now())
        if (!reaction) return acknowledge(false)
        try {
          // Var det den sista bilden visas de direkt (#1408).
          const shown = play({ ...game, reaction }, { type: 'sync' }, { now: now(), online: online(current) })
          await commit(current, shown ?? { ...game, reaction }, false)
        } catch (error) {
          current.vault.delete(memberKey)
          throw error
        }
        acknowledge(true)
      })
    })
    socket.on('reactionvote', seat => command(() => room?.players.get(memberKey) === socket && Number.isInteger(seat)
      ? { type: 'reactionvote', player: memberKey, seat } : undefined))
    socket.on('reactionPhotos', acknowledge => {
      if (typeof acknowledge !== 'function') return
      enqueue(async () => {
        const game = room?.session.game
        if (!room || rooms.get(room.session._id) !== room || !game?.reaction) return acknowledge([])
        const photos = fetchPhotos(game.reaction, room.vault, { tv: room.tv === socket || room.viewers.has(socket) }, now())
        acknowledge(photos.map(({ player, photo }) => ({ seat: game.players.indexOf(player) + 1, photo })))
      })
    })
    // Auktionen (#491): i spelet säljs bara Peka ut (#1219), i utvecklingsläget alla fördelar.
    socket.on('bid', (kind, amount) => command(() => room?.players.get(memberKey) === socket && typeof kind === 'string' && Number.isInteger(amount)
      ? { type: 'bid', player: memberKey, kind: kind as Kind, amount } : undefined))
    socket.on('point', seat => command(() => room?.players.get(memberKey) === socket && Number.isInteger(seat)
      ? { type: 'point', player: memberKey, seat } : undefined))
    socket.on('payfree', () => command(() => room?.players.get(memberKey) === socket ? { type: 'payfree', player: memberKey } : undefined))
    socket.on('pass', () => command(() => room?.players.get(memberKey) === socket ? { type: 'pass', player: memberKey } : undefined))
    socket.on('raise', amount => command(() => room?.players.get(memberKey) === socket && Number.isInteger(amount)
      ? { type: 'raise', player: memberKey, amount } : undefined))

    // Bara lokal utveckling: TV:n hoppar till ett ställe och mobilerna följer med.
    // Spelordningen (#843): bara i utvecklingsläget och bara till TV:n, för utvecklingsvyns platshållare.
    if (devTools) socket.on('devOrder', reply => {
      if (room?.tv === socket && typeof reply === 'function') reply(room.session.game?.order?.slice(0, 9) ?? [])
    })
    if (devTools) socket.on('devJump', (place, step) => enqueue(async () => {
      if (!room || rooms.get(room.session._id) !== room || room.tv !== socket || !(DEV_PLACES as string[]).includes(place)) return
      if (step !== undefined && !DEV_STEPS.includes(step)) return
      const game = devJump(room.session.game ?? newGame(), online(room), place as DevPlace, now(), children(room, online(room)), step)
      if (!game) return
      // Som vid en riktig start är alla som har valt med, även den vars mobil är borta.
      const away = game.phase === 'lobby' ? [] : Object.keys(onlyPlayers(room.session).members).filter(member => !game.players.includes(member))
      // Lobbyn är ingen spelstart: mobiler utan vald nivå blir kvar.
      await commit(room, away.length ? { ...game, players: [...game.players, ...away] } : game, place !== 'lobby')
    }))

    let hidden = false
    socket.on('visibility', (background, acknowledge) => {
      hidden = background === true
      if (typeof acknowledge === 'function') acknowledge()
    })

    socket.on('disconnect', () => {
      const current = room
      if (!current) return
      pending = pending.then(async () => {
        if (rooms.get(current.session._id) !== current || current.viewers.delete(socket)) return
        const tvLeft = current.tv === socket
        if (tvLeft) {
          current.tv = undefined
          if (!persistent) {
            rooms.delete(current.session._id)
            for (const client of [...current.viewers, ...current.players.values()]) client.emit('rejected')
            return
          }
        } else {
          if (current.players.get(memberKey) !== socket) return
          current.players.delete(memberKey)
        }
        const game = current.session.game
        const round = game?.minigame
        if (!tvLeft && game?.drawing?.some(turn => turn.drawer === memberKey || turn.stage === 'drawing')) {
          // Ritarens klocka stannar (#733), och turen väntar inte på en gissare som kopplat från.
          if (!await applyCommand(current, { type: 'sync' }, false)) publish(current)
        } else if (tvLeft && game && (game.wait || betActive(game)) && !game.paused) {
          // Utan TV ska ingen förlora tid för samtal, uppdrag och utmaningar, inte ens när fliken legat i bakgrunden (#338).
          await applyCommand(current, { type: 'host', action: 'pause' }, false)
        } else if (!tvLeft && game?.pointing && !game.pointing.target && !game.pointing.cancelled && game.pointing.by === memberKey) {
          // Valet av vem som pekas ut avbryts, och minispelet får starta (#493).
          if (!await applyCommand(current, { type: 'sync' }, false)) publish(current)
        } else if (!tvLeft && game?.ready?.includes(memberKey)) {
          const session = current.session
          const updated = {
            ...session, version: session.version + 1,
            game: { ...game, ...connectedVotes(game, [...current.players.keys()]) }
          }
          await db.save(updated)
          current.session = updated
          publish(current)
        } else if (!tvLeft && game?.bet?.stage === 'running' && !game.bet.finished && !game.paused && game.bet.queue[0] === memberKey) {
          // Utan mobil kan den som är på tur varken stoppa eller säga att hen missade.
          await applyCommand(current, { type: 'host', action: 'pause' }, false)
        } else if (game && (skatingActive(game) || raceActive(game))) {
          // Utan TV ser ingen banan. En åkare som försvinner väntas inte in.
          if (!await applyCommand(current, { type: tvLeft && !game.paused ? 'drop' : 'sync' }, false)) publish(current)
        } else if (game && lettersActive(game)) {
          // Ett nätavbrott pausar (minispelsreglerna). En mobil i bakgrunden gör det inte: då avgörs bara om alla andra är klara.
          const lost = !hidden && !game.paused && (tvLeft || memberKey in game.letters!.players)
          if (!await applyCommand(current, { type: lost ? 'drop' : 'sync' }, false)) publish(current)
        } else if (game && parcelActive(game)) {
          // TV:ns avbrott stannar klockan. Den som håller och kopplar från lämnar paketet till nästa (#1014).
          if (!await applyCommand(current, { type: tvLeft && !game.paused ? 'drop' : 'sync' }, false)) publish(current)
        } else if (!tvLeft && (game?.summary || game?.news)) {
          // Skärmen där alla trycker Klar väntar inte på den som kopplat från (#760, #946, #974).
          if (!await applyCommand(current, { type: 'sync' }, false)) publish(current)
        } else if (!tvLeft && game?.reaction && ['photos', 'voting'].includes(game.reaction.phase) && !game.reaction.finished) {
          // Bilderna och röstningen i Reaktionsfoto väntar inte på den som kopplat från (#530, #1408).
          if (!await applyCommand(current, { type: 'sync' }, false)) publish(current)
        } else if (game?.wyr) {
          // Would you rather väntar inte på någon som kopplat från.
          if (!await applyCommand(current, { type: 'sync' }, false)) publish(current)
        } else if (!hidden && game && round && !round.finished && !game.paused && (tvLeft || round.participants.includes(memberKey))) {
          await applyCommand(current, { type: 'pause', player: round.actor }, false)
        } else if (round && !round.finished) {
          // En mobil i bakgrunden pausar inte: charaden är slut om alla andra redan har gissat rätt (#974).
          if (!await applyCommand(current, { type: 'sync' }, false)) publish(current)
        } else publish(current)
        if (!current.tv && !current.players.size) rooms.delete(current.session._id)
      }).catch(() => { publish(current) })
    })
  })

  return { http, io }
}
