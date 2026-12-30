import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Framkommet } from '@tomteland/shared'
import { sortera, type Grad } from './misstankar'
import { LyssnaKnapp } from './Valslista'

// #575: en lista av rader med bild, namn och fem märken för misstankegraden. Listan vet inte vad raderna är.
// Grad 0 (nedfälld) gör raden grå och flyttar den längst ner, men märkena finns kvar. Sorteringen sker här.
export type Post = { id: string, namn: string, grad: Grad, bild?: ReactNode, framkommet?: Framkommet[] }

const MARKEN = [1, 2, 3, 4, 5] as const

export function Misstankslista({ poster, onSatt }: { poster: Post[], onSatt: (id: string, grad: Grad) => void }) {
  const [stor, setStor] = useState<string | null>(null)
  // Dragspel (#685): en rad i taget är utfälld.
  const [ute, setUte] = useState<string | null>(null)
  const lista = useRef<HTMLDivElement>(null)
  // Vilken knapp som ska få fokus efter nästa uppdatering, eftersom raden flyttar sig när graden ändras.
  const fokus = useRef<string | null>(null)
  // Med 30 rader (#1217) skulle raden hoppa undan mitt i ett drag. Ordningen ligger still tills man släpper.
  const [fryst, setFryst] = useState<number[]>()
  const senast = useRef<string | null>(null)
  const dra = (ordning: number[]) => {
    if (fryst) return
    setFryst(ordning)
    const slapp = () => {
      for (const typ of ['pointerup', 'pointercancel']) window.removeEventListener(typ, slapp)
      // Raden flyttar sig nu, så fokus läggs tillbaka på knappen efteråt.
      fokus.current = senast.current
      senast.current = null
      setFryst(undefined)
    }
    for (const typ of ['pointerup', 'pointercancel']) window.addEventListener(typ, slapp)
  }
  const satt = (id: string, grad: Grad) => {
    const post = poster.find(p => p.id === id)
    if (!post || post.grad === grad) return
    fokus.current = `${id}:${grad}`
    senast.current = fokus.current
    onSatt(id, grad)
  }
  useEffect(() => {
    const nyckel = fokus.current
    if (!nyckel) return
    fokus.current = null
    const knapp = Array.from(lista.current?.querySelectorAll<HTMLElement>('[data-fokus]') ?? []).find(el => el.dataset.fokus === nyckel)
    knapp?.focus({ preventScroll: true })
  })

  const post = stor ? poster.find(p => p.id === stor) : undefined
  if (post) {
    return (
      <div ref={lista} className="misstankar misstankar-stor-vy">
        <div className="misstankar-stor" role="group" aria-label={post.namn} data-fri={post.grad === 0 ? 'true' : undefined}>
          <span className="misstankar-stor-bild">{post.bild}</span>
          <span className="misstankar-namn">{post.namn}</span>
          <LyssnaKnapp namn={post.namn} />
          <Markor id={post.id} grad={post.grad} namn={post.namn} satt={satt} />
          <Falla id={post.id} grad={post.grad} namn={post.namn} satt={satt} />
          <button type="button" className="misstankar-tillbaka" aria-label="Tillbaka till listan" data-fokus="tillbaka"
            onClick={() => { fokus.current = `bild:${post.id}`; setStor(null) }}>↩</button>
        </div>
      </div>
    )
  }

  const ordning = fryst ?? sortera(poster.map(p => p.namn), poster.map(p => p.grad))
  return (
    <div ref={lista} className="misstankar">
      {ordning.map(plats => {
        const { id, namn, grad, bild, framkommet } = poster[plats]
        return (
          <div key={id} role="group" aria-label={namn} data-rad={id} data-fri={grad === 0 ? 'true' : undefined} className="misstankar-rad">
            <button type="button" className="misstankar-bild" aria-label={`Visa ${namn} stort`} data-fokus={`bild:${id}`}
              onClick={() => { fokus.current = 'tillbaka'; setStor(id) }}>{bild}</button>
            {framkommet
              ? <button type="button" className="misstankar-ut" aria-expanded={ute === id}
                  aria-label={`Vad som framkommit om ${namn}`} title={`Vad som framkommit om ${namn}`}
                  onClick={() => setUte(ute === id ? null : id)}>
                  <span className="misstankar-namn">{namn}</span><span aria-hidden="true">{ute === id ? '▲' : '▼'}</span>
                </button>
              : <span className="misstankar-namn">{namn}</span>}
            <LyssnaKnapp namn={namn} />
            <Falla id={id} grad={grad} namn={namn} satt={satt} />
            <Markor id={id} grad={grad} namn={namn} satt={satt} dra={() => dra(ordning)} />
            {framkommet && ute === id && <Utfallt namn={namn} framkommet={framkommet} />}
          </div>
        )
      })}
    </div>
  )
}

function Utfallt({ namn, framkommet }: { namn: string, framkommet: Framkommet[] }) {
  const rader = framkommet.length
    ? framkommet.map(f => (f.private ? 'Bara du vet: ' : '') + f.text)
    : ['Inget har framkommit än.']
  return (
    <div className="misstankar-utfallt" role="region" aria-label={`Framkommet om ${namn}`}>
      <ul>{rader.map((rad, index) => <li key={index}>{rad}</li>)}</ul>
      <LyssnaKnapp namn={rader.join(' ')} />
    </div>
  )
}

function Falla({ id, grad, namn, satt }: { id: string, grad: Grad, namn: string, satt: (id: string, grad: Grad) => void }) {
  return (
    <button type="button" className="misstankar-falla" aria-label="Fri från misstanke" title={`Fäll ner ${namn}`}
      aria-pressed={grad === 0} data-fokus={`${id}:0`} onClick={() => satt(id, 0)}>✖</button>
  )
}

// Märkena: tryck på ett märke eller dra över dem. Tangentbord använder klick utan mus (detail 0).
// Fyllda märken visar graden, så den syns också utan färg.
function Markor({ id, grad, namn, satt, dra }: { id: string, grad: Grad, namn: string, satt: (id: string, grad: Grad) => void, dra?: () => void }) {
  const markor = useRef<HTMLSpanElement>(null)
  const drar = useRef(false)
  const markAt = (x: number, y: number): Grad | null => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-grad]')
    return el && markor.current?.contains(el) ? Number(el.dataset.grad) : null
  }
  return (
    <span ref={markor} className="misstankar-markor" role="presentation"
      onPointerDown={event => {
        if (event.pointerType === 'mouse' && event.button !== 0) return
        const nytt = markAt(event.clientX, event.clientY)
        if (nytt === null) return
        drar.current = true
        dra?.()
        satt(id, nytt)
      }}
      onPointerMove={event => {
        // Släpps knappen utanför märkena (eller flyttades raden under drag) slutar draget här.
        if (!drar.current) return
        if (event.buttons === 0) { drar.current = false; return }
        const nytt = markAt(event.clientX, event.clientY)
        if (nytt !== null) satt(id, nytt)
      }}
      onPointerUp={() => { drar.current = false }}
      onPointerCancel={() => { drar.current = false }}>
      {MARKEN.map(nummer => (
        <button key={nummer} type="button" data-grad={nummer} data-fokus={`${id}:${nummer}`}
          aria-label={`Misstankegrad ${nummer}`} aria-pressed={grad === nummer}
          onClick={event => { if (event.detail === 0) satt(id, nummer) }}
          title={`${namn}: misstankegrad ${nummer}`}>{nummer <= grad ? '●' : '○'}</button>
      ))}
    </span>
  )
}
