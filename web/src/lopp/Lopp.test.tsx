import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { GameView, RaceRacer } from '@tomteland/shared'
import { journey, LoppMobil, LoppTv } from './Lopp'

// Skärmlåset kräver en webbläsare.
vi.mock('../awake', () => ({ keepAwake: () => () => {} }))

// Testgräns (#1107): TV:ns bild ur serverns vy.
type Race = NonNullable<GameView['race']>
const racer = (seat: number, more: Partial<RaceRacer> = {}): RaceRacer => ({ seat, pos: 0, v: 0, x: 0, side: 'mid', ...more })
const tv = (racers: RaceRacer[], more: Partial<Race> = {}) => renderToStaticMarkup(<LoppTv names={['Kanel', 'Pepparkaka', 'Lussebulle']} profiles={[]}
  race={{ stage: 'racing', round: 1, rounds: 2, length: 100, tau: 1200, drift: .0004, remaining: 50000, racers, ...more }} />)
/** Nissens placering, i procent. */
const at = (html: string, seat: number) => {
  const style = new RegExp(`<li[^>]*data-seat="${seat}"[^>]*style="left:([\\d.]+)%;top:([\\d.]+)%`).exec(html)!
  return { left: Number(style[1]), top: Number(style[2]) }
}
const shown = (progress: number) => journey(progress).map(view => view.shown)

describe('skridskoloppet på TV:n', () => {
  it('visar fyra bilder som tonar fram i ordning mot kyrkan', () => {
    expect(shown(0)).toEqual([1, 0, 0, 0])
    expect(shown(.4)).toEqual([1, 1, 0, 0])
    expect(shown(.7)).toEqual([1, 1, 1, 0])
    expect(shown(1)).toEqual([1, 1, 1, 1])
    expect(shown(.25)[1]).toBeGreaterThan(0)
    expect(shown(.25)[1]).toBeLessThan(1)
    expect(tv([racer(1)]).match(/src="[^"]*loppbanan-\d\.webp"/g)).toHaveLength(4)
  })

  it('alla börjar på samma linje, och den snabbare syns längre fram', () => {
    const start = tv([racer(1), racer(2)])
    expect(at(start, 1).top).toBe(at(start, 2).top)
    const later = tv([racer(1, { pos: 10 }), racer(2, { pos: 40 })])
    expect(at(later, 2).top).toBeLessThan(at(later, 1).top)
  })

  it('bilden följer den sista som är kvar i loppet', () => {
    expect(tv([racer(1, { pos: 5 }), racer(2, { pos: 90 })])).toContain('data-follow="5"')
    // Den som ligger i drivan åker snart vidare (#1399) och följs därför. Den som är i mål följs inte längre.
    expect(tv([racer(1, { pos: 5, x: -1, out: { ms: 4000 } }), racer(2, { pos: 70 })])).toContain('data-follow="5"')
    expect(tv([racer(1, { pos: 100, ms: 4000 }), racer(2, { pos: 70 })])).toContain('data-follow="70"')
  })

  it('driften syns mot snödrivan, och den som åker i drivan ligger där en stund', () => {
    const html = tv([racer(1, { x: -.8 }), racer(2, { x: 1, out: { ms: 4200 } })])
    expect(at(html, 1).left).toBeLessThan(20)
    expect(at(html, 2).left).toBeGreaterThan(90)
    expect(html).toContain('snosprut.webp')
    expect(html).toContain('<strong>💥</strong>')
  })

  // #1190: samma sidosaker som på hinderbanan, styrda av den sista kvar.
  it('sidorna rör sig med klungan, står stilla när ingen åker och backar aldrig', () => {
    const sidor = (html: string) => /<div class="skridsko-omgivning".*?<\/div>/.exec(html)?.[0]
    expect(sidor(tv([racer(1, { pos: 10 })]))).toContain('gran.webp')
    expect(sidor(tv([racer(1, { pos: 14 })]))).not.toBe(sidor(tv([racer(1, { pos: 10 })])))
    // En som står kvar stoppar inte de andras fart, och den som kommer i mål drar inte tillbaka bilden.
    // Den sista är före första bildbytet, så att horisonten är densamma.
    expect(sidor(tv([racer(1), racer(2, { pos: 28 })]))).toBe(sidor(tv([racer(1, { pos: 14 }), racer(2, { pos: 14 })])))
    expect(sidor(tv([racer(1, { pos: 5 }), racer(2, { pos: 100, ms: 20000 })]))).toBe(sidor(tv([racer(1, { pos: 14 }), racer(2, { pos: 91 })])))
  })

  it('har en målportal vid banans slut', () => {
    expect(tv([racer(1)])).toContain('malbage.webp')
  })

  it('resultatet visar tid, eller att man inte nådde målet', () => {
    const html = tv([], { stage: 'done', results: [{ seat: 2, place: 1, ms: 21500, amount: 60 }, { seat: 1, place: 2, amount: 0 }] })
    expect(html).toContain('21,5 s')
    expect(html).toContain('Nådde inte målet')
  })
})

describe('de sista fem sekunderna före loppet', () => {
  it('räknas ner på mobilen och på TV:n', () => {
    const race: Race = { stage: 'countdown', round: 1, rounds: 1, length: 100, tau: 1200, drift: .0004, remaining: 3000, racers: [], me: racer(1) }
    for (const html of [renderToStaticMarkup(<LoppMobil race={race} send={() => {}} />), renderToStaticMarkup(<LoppTv race={race} profiles={[]} />)]) {
      expect(html).toMatch(/class="skridsko-nedrakning"[^>]*>3</)
    }
  })
})
