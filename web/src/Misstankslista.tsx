import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Framkommet } from '@tomteland/shared'
import { sortera, type Grad } from './misstankar'
import { LyssnaKnapp } from './Valslista'
import { Icon } from './Icon'

// #575: en lista av rader med bild, namn och fem märken för misstankegraden. Listan vet inte vad raderna är.
// Grad 0 (nedfälld) gör raden grå och flyttar den längst ner, men märkena finns kvar. Sorteringen sker här.
export type Post = { id: string, namn: string, grad: Grad, bild?: ReactNode, framkommet?: Framkommet[] }

const MARKEN = [1, 2, 3, 4, 5] as const
// Så länge ligger kortet kvar efter en ändring, innan listan sorteras om (ägaren 2026-12-31, #1394).
const VANTA = 2000

export function Misstankslista({ poster, onSatt }: { poster: Post[], onSatt: (id: string, grad: Grad) => void }) {
  const [stor, setStor] = useState<string | null>(null)
  // Dragspel (#685): en rad i taget är utfälld.
  const [ute, setUte] = useState<string | null>(null)
  const lista = useRef<HTMLDivElement>(null)
  // Vilken knapp som ska få fokus efter nästa uppdatering, eftersom raden flyttar sig när graden ändras.
  const fokus = useRef<string | null>(null)
  // Med 30 rader (#1217) skulle raden hoppa undan mitt i ett drag, och man hann inte se vad man gjorde.
  // Ordningen ligger still tills man har släppt och två sekunder har gått sedan den senaste ändringen.
  const [fryst, setFryst] = useState<number[]>()
  const drar = useRef(false)
  const klocka = useRef<number>(undefined)
  const andrad = useRef<string | null>(null)
  const ordning = fryst ?? sortera(poster.map(p => p.namn), poster.map(p => p.grad))
  const vanta = () => {
    window.clearTimeout(klocka.current)
    klocka.current = window.setTimeout(() => {
      if (drar.current) return
      // Raden flyttar sig nu, så fokus läggs tillbaka efteråt om det finns i listan.
      const har = document.activeElement
      if (har instanceof HTMLElement && lista.current?.contains(har)) fokus.current = har.dataset.fokus ?? null
      setFryst(undefined)
    }, VANTA)
  }
  useEffect(() => () => window.clearTimeout(klocka.current), [])
  const dra = () => {
    drar.current = true
    const slapp = () => {
      for (const typ of ['pointerup', 'pointercancel']) window.removeEventListener(typ, slapp)
      drar.current = false
      vanta()
    }
    for (const typ of ['pointerup', 'pointercancel']) window.addEventListener(typ, slapp)
  }
  const satt = (id: string, grad: Grad) => {
    const post = poster.find(p => p.id === id)
    if (!post || post.grad === grad) return
    fokus.current = `${id}:${grad}`
    andrad.current = id
    setFryst(ordning)
    vanta()
    onSatt(id, grad)
  }
  // Korten glider till sin nya plats, och det ändrade lyser svagt i guld. Ingen blinkning, och ingen rörelse för den som valt bort den.
  const platser = useRef(new Map<string, number>())
  const nyckel = ordning.join()
  useLayoutEffect(() => {
    const rader = Array.from(lista.current?.querySelectorAll<HTMLElement>('[data-rad]') ?? [])
    const fore = platser.current
    platser.current = new Map(rader.map(rad => [rad.dataset.rad!, rad.offsetTop]))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const rad of rader) {
      const steg = (fore.get(rad.dataset.rad!) ?? rad.offsetTop) - rad.offsetTop
      if (!steg) continue
      const lyser = rad.dataset.rad === andrad.current
      // Ett kort långt bort börjar en skärmhöjd bort, så att rörelsen blir lugn.
      const fran = Math.sign(steg) * Math.min(Math.abs(steg), window.innerHeight)
      const ljus = lyser ? { boxShadow: '0 0 1rem #ffc94d', borderColor: '#ffd36b' } : {}
      rad.animate([{ transform: `translateY(${fran}px)`, opacity: lyser ? .4 : 1, ...ljus }, { transform: 'none', opacity: 1, ...ljus, offset: .7 }, { transform: 'none', opacity: 1 }],
        { duration: 900, easing: 'ease-in-out' })
    }
  }, [nyckel])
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
      <div ref={lista} className="misstankar-rader misstankar-stor-vy">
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

  return (
    <div ref={lista} className="misstankar-rader">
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
                  <span className="misstankar-namn">{namn}</span><Icon name={ute === id ? 'up' : 'down'} />
                </button>
              : <span className="misstankar-namn">{namn}</span>}
            <LyssnaKnapp namn={namn} />
            <Falla id={id} grad={grad} namn={namn} satt={satt} />
            <Markor id={id} grad={grad} namn={namn} satt={satt} dra={dra} />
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
      aria-pressed={grad === 0} data-fokus={`${id}:0`} onClick={() => satt(id, 0)}><Icon name="close" /></button>
  )
}

// Märkena: tryck på ett märke eller dra över dem. Tangentbord använder klick utan mus (detail 0).
// Märkena är punkter på en linje, från oskyldig till misstänkt. Kulan är graden: större än punkterna, så den syns också
// utan färg (ägaren 2026-12-31, #1394).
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
          title={`${namn}: misstankegrad ${nummer}`}><span className={nummer === grad ? 'misstankar-kula' : 'misstankar-punkt'} aria-hidden="true" /></button>
      ))}
    </span>
  )
}
