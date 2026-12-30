import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Bana, journey } from './Bana'
import { SkridskoMobil, SkridskoTv } from './Skridsko'

// Skärmlåset behöver en webbläsare.
vi.mock('../awake', () => ({ keepAwake: () => {} }))

// Testgräns (#1052): hur långt man har kommit in, vilka bilder som syns ut.
describe('resan mot kyrkan', () => {
  it('börjar med kyrkan långt bort, utan zoom', () => {
    expect(journey(0)).toEqual({ zoom: [1, 1, 1], halfway: 0, arrived: 0 })
  })

  it('zoomar långsamt i varje bild medan den syns', () => {
    for (const [index, from, to] of [[0, 0, .3], [1, .5, .75], [2, .95, 1]] as const) {
      expect(journey(to).zoom[index]).toBeGreaterThan(journey(from).zoom[index])
      expect(journey(to).zoom[index]).toBeLessThan(1.3)
    }
  })

  it('tonar i lång korstoning, utan hopp, till halvvägs och sedan framme', () => {
    const strokes = Array.from({ length: 31 }, (_, pos) => journey(pos / 30))
    for (const part of ['halfway', 'arrived'] as const) {
      const shown = strokes.map(s => s[part])
      expect([shown[0], shown.at(-1)]).toEqual([0, 1])
      // Varje tag ändrar bara lite, och toningen pågår i många tag.
      expect(Math.max(...shown.slice(1).map((v, i) => v - shown[i]!))).toBeLessThan(.15)
      expect(shown.filter(v => v > 0 && v < 1).length).toBeGreaterThanOrEqual(8)
    }
    expect(journey(.6)).toMatchObject({ halfway: 1, arrived: 0 })
  })

  it('håller sig inom banan', () => {
    expect(journey(-1)).toEqual(journey(0))
    expect(journey(2)).toEqual(journey(1))
  })

  // Alla tre ligger i sidan från början, så att de är hämtade innan de tonas in.
  it('har alla tre bilderna från start och visar dem i ordning till mål', () => {
    const at = (pos: number) => renderToStaticMarkup(<Bana racer={() => ({ name: 'Nisse', portrait: null })} skating={{
      stage: 'racing', round: 1, rounds: 6, length: 30, glide: 1000, remaining: 1000, track: [], racers: [{ seat: 1, pos, lane: 1, stop: 30 }]
    }} />)
    expect([...at(0).matchAll(/class="skridsko-vy" src="([^"]+)"/g)].map(m => m[1])).toEqual([
      '/bakgrunder/skridskobanan.webp', '/bakgrunder/skridskobanan-halvvags.webp', '/bakgrunder/skridskobanan-framme.webp'
    ])
    const top = (pos: number) => [...at(pos).matchAll(/--syns:([\d.]+)/g)].map(m => Number(m[1]) > .5).lastIndexOf(true)
    expect([0, 18, 30].map(top)).toEqual([0, 1, 2])
  })
})


// Testgräns (#1077): vad banan och mobilen visar av spår, hinder och krascher.
describe('spår och krascher', () => {
  type Skating = Parameters<typeof Bana>[0]['skating']
  const base: Skating = { stage: 'racing', round: 1, rounds: 6, length: 30, glide: 1000, remaining: 1000, track: [], racers: [] }
  const banan = (skating: Partial<Skating>) => renderToStaticMarkup(<Bana racer={() => ({ name: 'Nisse', portrait: null })} skating={{ ...base, ...skating }} />)
  const vansterkant = (html: string, seat: number) => Number(html.match(new RegExp(`data-seat="${seat}"[^>]*?style="left:([\\d.]+)%`))![1])
  const bredd = (html: string, seat: number) => Number(html.match(new RegExp(`data-seat="${seat}"[^>]*?width:([\\d.]+)%`))![1])

  it('ritar hindren var för sig i fyra spår, från vänster till höger', () => {
    const html = banan({ track: [0, 1, 2, 3].map(lane => ({ at: 6, lane, kind: (['line', 'branch', 'hole', 'drift'] as const)[lane]!, ...lane === 3 && { side: 'left' as const } })), racers: [{ seat: 1, pos: 4, lane: 1, stop: 6 }] })
    const hinder = [...html.matchAll(/data-lane="(\d)" data-kind="(\w+)"[^>]*?style="left:([\d.]+)%/g)]
    expect(hinder.map(m => [m[1], m[2]])).toEqual([['0', 'line'], ['1', 'branch'], ['2', 'hole'], ['3', 'drift']])
    const x = hinder.map(m => Number(m[3]))
    expect([...x].sort((a, b) => a - b)).toEqual(x)
    // Fyra spår målade i isen, och tipspilen i snödrivans spår.
    // Linjerna slingrar sig med banan (#1052), så de är inte längre raka streck.
    expect((html.match(/data-spar=/g) ?? []).length).toBe(5)
    expect(html).toContain('alt="Tips: byt spår åt vänster"')
  })

  it('två i samma spår ligger bredvid varandra, aldrig ovanpå', () => {
    const html = banan({ racers: [{ seat: 1, pos: 4, lane: 1, stop: 6 }, { seat: 2, pos: 4, lane: 1, stop: 6 }] })
    expect(Math.abs(vansterkant(html, 1) - vansterkant(html, 2))).toBeGreaterThanOrEqual((bredd(html, 1) + bredd(html, 2)) / 2)
  })

  it.each(['line', 'branch', 'hole', 'drift'] as const)('visar kraschen (%s) och den stoppade tiden vid namnet, utan textruta', kind => {
    const html = banan({ racers: [{ seat: 1, pos: 6, lane: 1, stop: 6, out: { kind, ms: 6000 } }] })
    expect(html).toContain(`data-out="${kind}"`)
    expect(html).toContain('💥 6,0 s')
    expect(html).not.toMatch(/Du |role="alert"/)
  })

  it('visar senaste rörelsen på nissen', () => {
    expect(banan({ racers: [{ seat: 1, pos: 4, lane: 1, stop: 6, act: { move: 'jump', at: 4000 } }] })).toContain('data-act="jump"')
  })

  it.each([
    ['line', 'Du åkte in i klädlinan.'], ['branch', 'Du åkte in i granbågen.'], ['hole', 'Du plumsade i isvaken.'], ['drift', 'Du hamnade i snödrivan.']
  ] as const)('säger i mobilen vad man åkte in i (%s) och vilken tid man fick', (kind, text) => {
    const html = renderToStaticMarkup(<SkridskoMobil send={() => {}} skating={{ ...base, me: { seat: 1, pos: 6, lane: 1, stop: 6, out: { kind, ms: 14000 } } }} />)
    expect(html).toMatch(/role="alert"/)
    expect(html).toContain(text)
    expect(html).toContain('Din tid: 14,0 s.')
    expect(html).toContain('Du kraschade. Titta på TV:n.')
    expect(html).toContain('💥')
  })

  it('säger i mobilen vad som står i ens spår', () => {
    const html = renderToStaticMarkup(<SkridskoMobil send={() => {}} skating={{ ...base, me: { seat: 1, pos: 2, lane: 1, stop: 6, ahead: { kind: 'line', in: 4000 } } }} />)
    expect(html).toContain('I ditt spår: ⤵ Ducka!')
  })
})

// Ägaren 2026-12-28: ”från 5 sekunder räknas det ner även på mobilen”.
describe('de sista fem sekunderna före start', () => {
  type Skating = Parameters<typeof Bana>[0]['skating']
  const skating = (remaining: number): Skating => ({ stage: 'countdown', round: 1, rounds: 6, length: 30, glide: 1000, remaining, track: [], racers: [], me: { seat: 1, pos: 0, lane: 1, stop: 6 } })

  it('räknas ner stort på mobilen och på TV:n', () => {
    for (const html of [renderToStaticMarkup(<SkridskoMobil send={() => {}} skating={skating(4000)} />), renderToStaticMarkup(<SkridskoTv skating={skating(4000)} profiles={[]} />)]) {
      expect(html).toMatch(/class="skridsko-nedrakning"[^>]*>4</)
    }
  })

  it('syns inte före dess', () => {
    expect(renderToStaticMarkup(<SkridskoMobil send={() => {}} skating={skating(9000)} />)).not.toContain('skridsko-nedrakning')
  })
})

// Testgräns (#1190): bilden vid sidorna av banan ur serverns vy. Den styrs bara av hur långt man har åkt.
describe('rörelsen vid sidorna av banan', () => {
  const banan = (...pos: number[]) => renderToStaticMarkup(<Bana racer={() => ({ name: 'Nisse', portrait: null })} skating={{
    stage: 'racing', round: 1, rounds: 6, length: 30, glide: 1000, remaining: 1000, track: [], racers: pos.map((p, i) => ({ seat: i + 1, pos: p, lane: i, stop: 30 }))
  }} />)
  const saker = (html: string) => new Map([...html.matchAll(/data-sak="([\w-]+)"[^>]*?translate\(([-\d.]+)cqw, ([-\d.]+)cqh\) scale\(([\d.]+)\)/g)]
    .map(([, key, x, y, scale]) => [key!, { x: Number(x), y: Number(y), scale: Number(scale) }]))

  it('har granar, lyktor och snödrivor på båda sidor om isen, aldrig på den', () => {
    const things = [...saker(banan(3))]
    for (const kind of ['gran', 'lykta', 'driva']) for (const side of ['v', 'h']) expect(things.some(([key]) => key.startsWith(`${kind}-${side}`)), kind + side).toBe(true)
    for (const [key, { x, y }] of things.filter(([key]) => /^(gran|lykta|driva)-/.test(key))) {
      const isHalf = (y - 42.3) / (77 - 42.3) * 49.5
      expect(key.includes('-v') ? 50.5 - x : x - 50.5, key).toBeGreaterThan(isHalf)
    }
  })

  it('står helt stilla när ingen kommer framåt', () => {
    expect(saker(banan(3, 5))).toEqual(saker(banan(3, 5)))
  })

  it('kommer närmare och förbi när klungan åker, mer ju längre man har kommit', () => {
    const before = saker(banan(3)), little = saker(banan(3.2)), much = saker(banan(4))
    const same = [...before.keys()].filter(key => little.has(key) && much.has(key))
    expect(same.length).toBeGreaterThan(5)
    for (const key of same) {
      expect(little.get(key)!.scale, key).toBeGreaterThan(before.get(key)!.scale)
      expect(much.get(key)!.scale, key).toBeGreaterThan(little.get(key)!.scale)
      expect(much.get(key)!.y, key).toBeGreaterThan(before.get(key)!.y)
    }
  })

  // Samma kamera som hindren: mitten av klungan.
  it('följer klungan som hindren', () => {
    expect(saker(banan(2, 6))).toEqual(saker(banan(4)))
  })

  it('ligger under hinder och åkare', () => {
    const html = banan(3)
    expect(html.indexOf('skridsko-omgivning')).toBeGreaterThan(-1)
    expect(html.indexOf('skridsko-omgivning')).toBeLessThan(html.indexOf('skridsko-banor'))
  })
})
