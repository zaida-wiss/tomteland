import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { duckWhile, onTalk, someoneTalking, parseTune, startJulmusik, TUNES } from './julmusik'
import { setMuted } from './sound'

// Testgräns (#1109): julmusiken på TV:n.
// startJulmusik({ context, target, activated }) börjar vid första trycket på target och returnerar stop().
// duckWhile(klipp) sänker musiken medan klippet spelar. Ljudknappen (setMuted) tystar den.

function fakeContext() {
  const notes: number[] = []
  const gains: { level: number, connected: boolean }[] = []
  const param = (set: (value: number) => void = () => {}) => ({
    setValueAtTime: set, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {},
    setTargetAtTime: set, cancelScheduledValues: () => {}
  })
  const context = {
    currentTime: 0, destination: {}, resume: () => Promise.resolve(), close: () => Promise.resolve(),
    createGain() {
      const state = { level: 1, connected: true }
      gains.push(state)
      return { gain: param(value => { state.level = value }), connect: (to: unknown) => to, disconnect: () => { state.connected = false } }
    },
    createOscillator() {
      return { type: 'sine', frequency: param(value => notes.push(value)), connect: (to: unknown) => to, start: () => {}, stop: () => {} }
    }
  }
  return { context: context as unknown as AudioContext, notes, gains }
}

// Den första förstärkaren som skapas är huvudvolymen.
const level = (fake: ReturnType<typeof fakeContext>) => fake.gains[0].level

function begin() {
  const fake = fakeContext()
  const create = vi.fn(() => fake.context)
  const target = new EventTarget()
  const stop = startJulmusik({ context: create, target, activated: false })
  const tap = () => { target.dispatchEvent(new Event('click')) }
  return { fake, create, tap, stop }
}

let stops: (() => void)[] = []
afterEach(() => { stops.forEach(stop => stop()); stops = []; setMuted(false); vi.useRealTimers() })
const started = () => { const run = begin(); stops.push(run.stop); return run }

describe('julmusiken', () => {
  test('har flera melodier som går att spela', () => {
    expect(TUNES.length).toBeGreaterThanOrEqual(3)
    for (const tune of TUNES) {
      const notes = parseTune(tune.notes)
      expect(notes.length).toBeGreaterThan(20)
      expect(notes.every(note => note.beats > 0 && note.frequency > 100 && note.frequency < 1200)).toBe(true)
      expect(tune.origin).not.toBe('')
    }
  })

  test('börjar först vid det första trycket på TV:n', () => {
    const { fake, create, tap } = started()
    expect(create).not.toHaveBeenCalled()
    tap()
    expect(create).toHaveBeenCalledTimes(1)
    expect(fake.notes.length).toBeGreaterThan(0)
  })

  test('byter melodi när en är slut', () => {
    vi.useFakeTimers()
    const { fake, tap } = started()
    tap()
    const clock = fake.context as unknown as { currentTime: number }
    for (let second = 0; second < 600; second += 0.5) { clock.currentTime = second; vi.advanceTimersByTime(500) }
    const all = TUNES.flatMap(tune => parseTune(tune.notes).map(note => note.frequency))
    // Varje ton har en grundton och en överton. Grundtonerna kommer i melodiernas ordning.
    expect(fake.notes.filter((_, index) => index % 2 === 0).slice(0, all.length)).toEqual(all)
  })

  test('är tyst när ljudknappen är av och börjar igen när den slås på', () => {
    vi.useFakeTimers()
    const { fake, tap } = started()
    tap()
    setMuted(true)
    expect(fake.gains[0].connected).toBe(false)
    const before = fake.notes.length
    const clock = fake.context as unknown as { currentTime: number }
    clock.currentTime = 30
    vi.advanceTimersByTime(30_000)
    expect(fake.notes.length).toBe(before)
    setMuted(false)
    expect(fake.notes.length).toBeGreaterThan(before)
  })

  test('startar inte alls när ljudet redan är av', () => {
    setMuted(true)
    const { create, tap } = started()
    tap()
    expect(create).not.toHaveBeenCalled()
  })

  test('sänks medan något talar och höjs igen när alla har slutat', () => {
    const { fake, tap } = started()
    tap()
    const full = level(fake)
    const first = new EventTarget()
    const second = new EventTarget()
    duckWhile(first)
    duckWhile(second)
    first.dispatchEvent(new Event('playing'))
    second.dispatchEvent(new Event('playing'))
    expect(level(fake)).toBeLessThan(full / 2)
    first.dispatchEvent(new Event('ended'))
    expect(level(fake)).toBeLessThan(full / 2)
    second.dispatchEvent(new Event('pause'))
    expect(level(fake)).toBe(full)
  })

  test('slutar helt när TV:n lämnar spelet', () => {
    const { fake, create, tap, stop } = started()
    tap()
    stop()
    expect(fake.gains[0].connected).toBe(false)
    tap()
    expect(create).toHaveBeenCalledTimes(1)
  })
})

// Ägaren 2026-12-28: julmusik i bakgrunden på samtliga spel. Inget minispel, inte heller ett nytt, får stänga av den.
describe('julmusiken hörs under samtliga spel', () => {
  const root = fileURLToPath(new URL('.', import.meta.url))
  const sources = (readdirSync(root, { recursive: true }) as string[])
    .filter(file => /\.tsx?$/.test(file) && !file.includes('.test.'))
  const using = (text: RegExp) => sources.filter(file => text.test(readFileSync(join(root, file), 'utf8'))).sort()

  test('bara ljudknappen kan stänga av ljudet', () => {
    expect(using(/import \{[^}]*\bsetMuted\b[^}]*\} from '\.\.?\/sound'/)).toEqual(['HostControls.tsx'])
  })

  test('musiken startas på ett enda ställe, utanför minispelen', () => {
    expect(using(/<Julmusik\b/)).toEqual(['main.tsx'])
    expect(using(/\bstartJulmusik\b/)).toEqual(['JulmusikTv.tsx', 'julmusik.ts'])
    const mount = readFileSync(join(root, 'main.tsx'), 'utf8').split('\n').find(line => line.includes('<Julmusik'))
    expect(mount?.trim()).toBe('{tv && !viewer && !ended && state && game && <Julmusik />}')
  })
})

// Ägaren 2026-12-28: ett skämt klipper aldrig av någon annan, det hoppas hellre över.
test('berättaren kan se om något annat talar, och får veta när någon börjar', () => {
  const other = new EventTarget(), quip = new EventTarget()
  duckWhile(other)
  duckWhile(quip)
  const heard = vi.fn()
  const stop = onTalk(heard)
  expect(someoneTalking()).toBe(false)
  quip.dispatchEvent(new Event('playing'))
  expect(someoneTalking(quip)).toBe(false)
  other.dispatchEvent(new Event('playing'))
  expect(someoneTalking(quip)).toBe(true)
  expect(heard).toHaveBeenCalledTimes(2)
  other.dispatchEvent(new Event('ended'))
  quip.dispatchEvent(new Event('ended'))
  expect(someoneTalking()).toBe(false)
  stop()
})
