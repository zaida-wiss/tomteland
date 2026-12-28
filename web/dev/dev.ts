// Utvecklingsvyn: mobil, TV, mobil. Serveras bara av Vite lokalt och byggs aldrig (#244, #245).
import { io, type Socket } from 'socket.io-client'
import { platshallare } from '../src/platshallare'
import { SPEL } from '../src/Meny'
import type { ClientEvents, ServerEvents } from '@tomteland/shared'

// Mobil 2 behöver egen lagring för att bli en egen spelare, därför 127.0.0.1.
if (location.hostname !== 'localhost') location.hostname = 'localhost'

type Place = Parameters<ClientEvents['devJump']>[0]
type Step = Parameters<ClientEvents['devJump']>[1]

const frame = (id: string) => document.getElementById(id) as HTMLIFrameElement
const tv = frame('tv')
const nav = document.getElementById('places')!

// En rubrik per grupp. Knapparna står i den ordning spelet spelas (SPELORDNING_SPEC).
let list: HTMLElement
function group(title: string) {
  const section = document.createElement('section')
  const heading = document.createElement('h2')
  heading.textContent = title
  list = document.createElement('div')
  section.append(heading, list)
  nav.append(section)
}
function item(label: string, run: () => void) {
  const button = document.createElement('button')
  button.textContent = label
  button.onclick = run
  list.append(button)
}
function place(label: string, to: Place, step?: Step) {
  item(label, () => { dropExtras(); tv.contentWindow?.postMessage({ tomtelandJump: to, tomtelandStep: step }, location.origin) })
}

group('Spelets gång: start')
place('Lobbyn', 'lobby')
place('Introt', 'intro')
place('Would you rather', 'wyr')
place('Resultat efter Would you rather', 'wyr-scores')
place('Vad som har hänt', 'news')

// Ett varv: auktion, väntan i detektivstugan, ny plats och minispelet. Rundorna går direkt till ett visst varv.
group('Varje runda')
place('Nisseauktionen', 'auction')
place('Väntan efter minispelet', 'round-2', 'wait')
place('Köp samtal', 'call')
place('Snart minispel', 'charades-start')
place('Utfallet', 'charades-result')
place('Resultatlistan', 'scores')
for (let round = 2; round <= 10; round++) place(`Runda ${round}`, `round-${round}`)

group('Minispel')
// En knapp per byggt minispel, ur menyns namnlista: ett nytt minispel kommer med av sig självt.
for (const [id, [, namn]] of Object.entries(SPEL)) {
  // Would you rather står först i spelets gång.
  if (id === 'would-you-rather') continue
  if (id === 'julcharader') {
    place(namn, 'charades-play')
    // Lagspel i julcharader (#554) kräver fyra spelare.
    item('Julcharader: lag', () => charadeTeams())
  } else place(id === 'saker-pa-det-muntligt' ? 'Säker på det? Muntligt' : namn, id)
}

group('Spelets gång: slutet')
place('Gissningen', 'guess')
place('Finalen', 'final')

// Julcharader i lag: två extra spelare utan egen mobilruta går med i lobbyn, sedan startar charaden.
let room: string | undefined
let extras: Promise<unknown> | undefined
const sockets: Socket<ServerEvents, ClientEvents>[] = []
// De två extra spelarna kan inte trycka på något. Andra knappar kopplar därför från dem, så att spelet bara väntar på de två mobilerna.
function dropExtras() {
  for (const socket of sockets.splice(0)) socket.disconnect()
  extras = undefined
}
function extra() {
  return new Promise<void>(resolve => {
    const socket: Socket<ServerEvents, ClientEvents> = io({ auth: { token: crypto.randomUUID() } })
    sockets.push(socket)
    socket.once('private', () => socket.emit('level', 'adult', () => resolve()))
    socket.once('connect', () => socket.emit('join', room!))
  })
}
const jump = (place: Place) => tv.contentWindow?.postMessage({ tomtelandJump: place }, location.origin)
function charadeTeams() {
  if (!room) return
  if (!extras) jump('lobby')
  extras ??= Promise.all([extra(), extra()])
  void extras.then(() => jump('charades-play'))
}

const saved = 'tomteland:dev:tv'
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, '0')).join('')
function newRoom(hash: string) {
  localStorage.removeItem(saved)
  location.hash = hash
  location.reload()
}
group('Verktyg')
item('Nytt spel', () => newRoom(''))
// Lagspelet i Rita-gissa (#738) behöver fyra spelare som kan rita och trycka. De går med i ett nytt spels lobby.
item('Fyra mobiler', () => newRoom('fyra'))

const extraPhones: [number, string][] = location.hash === '#fyra' ? [[3, 'localhost'], [4, '127.0.0.1']] : []
for (const [nr] of extraPhones) {
  const box = document.createElement('div')
  box.className = 'box'
  box.dataset.w = '390'
  box.dataset.h = '844'
  const view = document.createElement('iframe')
  view.id = 'phone' + nr
  view.title = 'Mobil ' + nr
  view.allow = 'camera'
  box.append(view)
  document.querySelector('main')!.append(box)
}

// Platshållarna (#843): ett minispel per plats, i spelets ordning. Ordningen kommer från TV:ns ruta.
function showOrder(order: string[]) {
  document.getElementById('order')!.replaceChildren(...platshallare(order).map(({ plats, namn, ram }) => {
    const row = document.createElement('li')
    const name = document.createElement('strong')
    name.textContent = `${plats}. ${namn}`
    const frame = document.createElement('span')
    frame.textContent = ram
    row.append(name, frame)
    return row
  }))
  document.getElementById('order-state')!.textContent = order.length ? 'Spelordningen' : 'Minispelen (ordningen lottas när spelet startar)'
}
showOrder([])
addEventListener('message', event => {
  if (event.data?.tomtelandOrder && event.source === tv.contentWindow) showOrder(event.data.tomtelandOrder)
})

addEventListener('message', event => {
  if (room || !event.data?.tomtelandRoom || event.source !== tv.contentWindow) return
  room = event.data.tomtelandRoom as string
  frame('phone1').src = `/join/${room}`
  frame('phone2').src = `http://127.0.0.1:${location.port}/join/${room}`
  for (const [nr, host] of extraPhones) frame('phone' + nr).src = `http://${host}:${location.port}/join/${room}?mobil=${nr}`
})

const id = localStorage.getItem(saved) ?? newId()
localStorage.setItem(saved, id)
tv.src = `/?tv=${id}`

function fit() {
  const phones = document.querySelectorAll('.box').length - 1
  const scale = Math.min((innerWidth - 32 - 16 * phones) / (1280 + phones * 390 * 0.8), (document.querySelector('main')!.clientHeight - 16) / 720)
  for (const box of document.querySelectorAll<HTMLElement>('.box')) {
    const width = Number(box.dataset.w), height = Number(box.dataset.h)
    const own = width > height ? scale : scale * 0.8
    const view = box.firstElementChild as HTMLElement
    Object.assign(view.style, { width: `${width}px`, height: `${height}px`, transform: `scale(${own})` })
    Object.assign(box.style, { width: `${width * own}px`, height: `${height * own}px` })
  }
}
addEventListener('resize', fit)
fit()
