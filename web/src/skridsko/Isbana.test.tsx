import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Bana } from './Bana'
import { kurva, SVANGAR } from './kurva'

type Skating = Parameters<typeof Bana>[0]['skating']
const banan = (skating: Partial<Skating> = {}) => renderToStaticMarkup(<Bana racer={() => ({ name: 'Nisse', portrait: null })} skating={{
  stage: 'racing', round: 1, rounds: 6, length: 30, glide: 1000, remaining: 1000, track: [], racers: [], ...skating
}} />)
/** En åkare på `pos` ger kameran på `pos` - 1. */
const vid = (pos: number, lane = 1) => ({ racers: [{ seat: 1, pos, lane, stop: 30 }] })
const skyltar = (html: string) => [...html.matchAll(/<img[^>]*data-svang="(left|right)"[^>]*>/g)].map(([tag, hall]) => ({
  hall, alt: tag.match(/alt="([^"]*)"/)![1], src: tag.match(/src="([^"]*)"/)![1], x: Number(tag.match(/left:([-\d.]+)%/)![1]), y: Number(tag.match(/top:([-\d.]+)%/)![1])
}))
/** Punkterna (x, y) i ett spår målat i isen. */
const spar = (html: string, k: number) => html.match(new RegExp(`data-spar="${k}"[^>]*?points="([^"]+)"`))![1]!.split(' ').map(p => p.split(',').map(Number) as [number, number])
/** Mittspårets sidoläge i halva isbredder, räknat som i perspektivet. */
const utslag = ([x, y]: [number, number]) => (x - 50.5) / ((y - 42.3) / (77 - 42.3) * 49.5)
const stilla = () => vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce'), addEventListener() {}, removeEventListener() {} }))
afterEach(() => vi.unstubAllGlobals())

// Testgräns (#1052): banans form ut ur sträckan, och det TV-banan visar ur serverns vy.
describe('den slingrande isbanan', () => {
  it('svänger åt båda håll, mjukt, och är rak vid start och mål', () => {
    const points = Array.from({ length: 341 }, (_, i) => kurva(i / 10 - 2))
    expect(Math.max(...points)).toBeGreaterThan(.2)
    expect(Math.min(...points)).toBeLessThan(-.2)
    expect(Math.max(...points.map(Math.abs))).toBeLessThanOrEqual(.3)
    expect(Math.max(...points.slice(1).map((v, i) => Math.abs(v - points[i]!)))).toBeLessThan(.03)
    for (const s of [-2, 0, 30, 33]) expect(kurva(s)).toBe(0)
  })

  it('har svängar växelvis åt höger och vänster, dit banan verkligen går', () => {
    expect(SVANGAR.length).toBeGreaterThanOrEqual(3)
    SVANGAR.forEach(({ from, to, hall }, i) => {
      expect(Math.sign(kurva(to) - kurva(from))).toBe(hall === 'right' ? 1 : -1)
      if (i) expect(hall).not.toBe(SVANGAR[i - 1]!.hall)
    })
  })

  it('är en gemensam is där spåren slingrar sig bredvid varandra', () => {
    const html = banan(vid(3))
    // Sista punkten ligger på horisonten, där bredden är noll.
    const mitt = spar(html, 2).slice(0, -1).map(utslag)
    expect(Math.max(...mitt) - Math.min(...mitt)).toBeGreaterThan(.3)
    // Alla fem linjerna följer samma kurva, ett spårs bredd isär.
    for (const k of [0, 1, 3, 4]) spar(html, k).slice(0, -1).forEach((point, i) => expect(utslag(point) - mitt[i]!).toBeCloseTo((k - 2) * .36, 1))
    expect(html.match(/data-is="bana"/g)).toHaveLength(1)
  })

  it('nissar och hinder följer svängen', () => {
    const x = (html: string, what: string) => Number(html.match(new RegExp(`${what}[^>]*?left:([\\d.]+)%`))![1])
    const hinder = (lane: number) => ({ at: 12, lane, kind: 'hole' as const })
    // Kameran på 8 och 14: banan ligger längst åt höger respektive vänster.
    const hoger = banan({ ...vid(9), track: [hinder(1)] }), vanster = banan({ ...vid(15), track: [{ at: 18, lane: 1, kind: 'hole' }] })
    expect(x(hoger, 'data-seat="1"')).toBeGreaterThan(x(vanster, 'data-seat="1"'))
    const rak = () => { stilla(); const html = banan({ ...vid(9), track: [hinder(1)] }); vi.unstubAllGlobals(); return html }
    expect(x(hoger, 'data-kind="hole"')).not.toBe(x(rak(), 'data-kind="hole"'))
  })

  it('visar en stor pil före varje sväng, på ytterkanten utanför isen', () => {
    for (const svang of SVANGAR) {
      // Kameran en bit före svängens början.
      const html = banan(vid(svang.from - 1))
      const skylt = skyltar(html).find(s => s.hall === svang.hall)
      expect(skylt, `sväng vid ${svang.from}`).toBeDefined()
      expect(skylt!.alt).toBe(svang.hall === 'right' ? 'Sväng åt höger' : 'Sväng åt vänster')
      // Formen skiljer höger från vänster, inte färgen.
      expect(skylt!.src).toContain(svang.hall === 'right' ? 'hoger' : 'vanster')
      expect(skylt!.y).toBeLessThan(96)
      const ute = utslag([skylt!.x, skylt!.y])
      expect(svang.hall === 'right' ? ute < -.6 : ute > .6).toBe(true)
    }
  })

  it('visar högst två pilar åt gången', () => {
    for (let pos = 0; pos <= 30; pos++) expect(skyltar(banan(vid(pos))).length).toBeLessThanOrEqual(2)
  })

  it('är rak och utan svängpilar med mindre rörelse, så att bara hindren flyttar sig', () => {
    stilla()
    const html = banan(vid(3))
    expect(skyltar(html)).toEqual([])
    for (const point of spar(html, 2)) expect(point[0]).toBeCloseTo(50.5, 5)
  })
})
