// Utvecklingsvyn: mobil, TV, mobil. Serveras bara av Vite lokalt och byggs aldrig (#244, #245).
import type { ClientEvents } from '@tomteland/shared'

// Mobil 2 behöver egen lagring för att bli en egen spelare, därför 127.0.0.1.
if (location.hostname !== 'localhost') location.hostname = 'localhost'

type Place = Parameters<ClientEvents['devJump']>[0]
const places: [Place, string][] = [
  ['lobby', 'Lobbyn'], ['intro', 'Introt'], ['wyr', 'Would you rather'],
  ['charades-start', 'Julcharader: start'], ['charades-play', 'Julcharader: pågår'], ['charades-result', 'Julcharader: resultat'],
  ['timing', 'Gissa tiden'],
  ['bet', 'Säker på det? Muntligt'],
  ['guess', 'Gissningen'],
  ...Array.from({ length: 9 }, (_, i): [Place, string] => [`round-${i + 2}` as Place, `Runda ${i + 2}`]),
  ['final', 'Finalen']
]

const frame = (id: string) => document.getElementById(id) as HTMLIFrameElement
const tv = frame('tv')
const list = document.getElementById('places')!

function item(label: string, run: () => void) {
  const button = document.createElement('button')
  button.textContent = label
  button.onclick = run
  list.append(button)
}
for (const [place, label] of places) {
  item(label, () => tv.contentWindow?.postMessage({ tomtelandJump: place }, location.origin))
}
// Minispel som ännu inte finns: inaktiv knapp märkt ”saknas” (#484, beslut 2026-12-23). Blir aktiv när minispelet byggs.
const missing = document.createElement('button')
missing.textContent = 'Rita-gissa: saknas'
missing.disabled = true
list.append(missing)

const saved = 'tomteland:dev:tv'
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, '0')).join('')
item('Nytt spel', () => { localStorage.removeItem(saved); location.reload() })

let joined = false
addEventListener('message', event => {
  const room = event.data?.tomtelandRoom
  if (!room || joined || event.source !== tv.contentWindow) return
  joined = true
  frame('phone1').src = `/join/${room}`
  frame('phone2').src = `http://127.0.0.1:${location.port}/join/${room}`
})

const id = localStorage.getItem(saved) ?? newId()
localStorage.setItem(saved, id)
tv.src = `/?tv=${id}`

function fit() {
  const scale = Math.min((innerWidth - 64) / (1280 + 2 * 390 * 0.8), (innerHeight - 100) / 720)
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
