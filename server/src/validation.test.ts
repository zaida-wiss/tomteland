import { expect, it } from 'vitest'
import { createMystery, type Mystery } from './mystery.js'
import { validateMystery } from './mystery-validation.js'
import { sampleCatalogue } from './story-blocks.js'
import { NISSE_IDS } from './nisseTexter.js'

const profiles = ['a', 'b', 'c', 'd'].map(player => ({ player }))

function valid(tone: 'family' | 'traditional' | 'playful' = 'family', group = profiles) {
  const created = createMystery(sampleCatalogue, { tone, profiles: group })
  if (!created.ok) throw new Error(created.rule)
  const pack = sampleCatalogue.packs.find(p => p.id === created.mystery.packId)!
  const choices = {
    culprit: [...NISSE_IDS], item: pack.items, place: pack.places, motive: pack.motives
  }
  return { mystery: created.mystery, choices, pack }
}

type Calls = Mystery['calls']
const withCalls = (mystery: Mystery, calls: Calls): Mystery => ({ ...mystery, calls })
// Ändrar första meningen i ett samtal.
const change = (mystery: Mystery, call: number, patch: Partial<Calls[number][number]>) =>
  withCalls(mystery, mystery.calls.map((clues, index) => index === call ? [{ ...clues[0]!, ...patch }, ...clues.slice(1)] : clues))
const add = (mystery: Mystery, call: number, clue: Calls[number][number]) =>
  withCalls(mystery, mystery.calls.map((clues, index) => index === call ? [...clues, clue] : clues))
// Sista samtalet gäller föremålet, det sista som löser sig.
const itemDecoy = (mystery: Mystery) => mystery.calls[8]![0]!

it('underkänner ett mysterium där en deltagare får färre ledtrådar än de andra', () => {
  const { mystery, choices } = valid()
  const order = { ...mystery.order, b: mystery.order.b!.slice(1) }
  expect(validateMystery({ ...mystery, order }, choices)).toMatchObject({ ok: false, rule: 'unfair-distribution' })
  const late = { ...mystery.order, b: [...mystery.order.b!].reverse() }
  expect(validateMystery({ ...mystery, order: late }, choices)).toMatchObject({ ok: false, rule: 'unfair-distribution' })
})

it('underkänner en låst lösning som inte är ett av de möjliga valen, även när fältet bara har ett val', () => {
  const { mystery, choices } = valid()
  const single = { ...choices, place: ['torget'] }
  const outside = { ...mystery, solution: { ...mystery.solution, place: 'källaren' } }
  expect(validateMystery(outside, single)).toMatchObject({ ok: false, rule: 'solution' })
  const unknownCulprit = { ...mystery, solution: { ...mystery.solution, culprit: 'främling' } }
  expect(validateMystery(unknownCulprit, choices)).toMatchObject({ ok: false, rule: 'solution' })
})

it('underkänner en personlighetsantydning som bara en spelare har gett, men godkänner en delad', () => {
  const { mystery, choices, pack } = valid()
  const hint = pack.hints[0]
  const context = (hints: (string | undefined)[]) => ({
    hints: pack.hints,
    profiles: profiles.map((p, index) => ({ player: p.player, hint: hints[index] }))
  })
  const hinted = { ...mystery, side: hint }
  expect(validateMystery(hinted, choices, context([hint, 'annat', undefined, 'tredje'])))
    .toMatchObject({ ok: false, rule: 'personality-unique', block: hint })
  expect(validateMystery(hinted, choices, context([hint, hint, undefined, 'tredje']))).toEqual({ ok: true })
  // Ett neutralt sidoblock är alltid tillåtet.
  expect(validateMystery(mystery, choices, context([undefined, undefined, undefined, undefined]))).toEqual({ ok: true })
})

it('underkänner motsägelse, saknad referens och oåtkomlig ledtråd med regel, runda och block-ID', () => {
  const { mystery, choices } = valid()
  const { field, id } = mystery.calls[2]![0]!
  expect(validateMystery(change(mystery, 2, { out: [mystery.solution[field]] }), choices))
    .toMatchObject({ ok: false, rule: 'contradiction', block: id, round: 3 })
  expect(validateMystery(change(mystery, 2, { out: ['finns inte'] }), choices))
    .toMatchObject({ ok: false, rule: 'reference', block: id, round: 3 })
  // En ledtråd som inte utesluter något säger ingenting om misstanken.
  expect(validateMystery(change(mystery, 2, { out: [] }), choices)).toMatchObject({ ok: false, rule: 'reference', block: id })
  expect(validateMystery(withCalls(mystery, mystery.calls.slice(0, 8)), choices)).toMatchObject({ ok: false, rule: 'reference' })
  const harmless = choices.culprit.filter(culprit => culprit !== mystery.solution.culprit).slice(0, 1)
  const unreachable = change(mystery, 8, { field: 'culprit', out: harmless })
  expect(validateMystery(unreachable, choices)).toMatchObject({ ok: false, rule: 'unsolvable', round: 9 })
})

it('underkänner för tidig entydighet, i vilket tidigare samtal den sista ledtråden än hamnar', () => {
  const { mystery, choices } = valid()
  for (const call of [0, 4, 7]) {
    expect(validateMystery(add(mystery, call, itemDecoy(mystery)), choices))
      .toMatchObject({ ok: false, rule: 'early-solution', round: 8 })
  }
})

it('håller diagnostiken fri från lösningens värden', () => {
  const { mystery, choices } = valid()
  const failures = [
    validateMystery(change(mystery, 2, { out: [mystery.solution[mystery.calls[2]![0]!.field]] }), choices),
    validateMystery(add(mystery, 7, itemDecoy(mystery)), choices),
    validateMystery({ ...mystery, solution: { ...mystery.solution, place: 'utanför' } }, choices),
    validateMystery(change(mystery, 8, { out: [] }), choices)
  ]
  for (const failure of failures) {
    expect(failure.ok).toBe(false)
    // Spelarnamn kan vara korta ('b'), så jämför hela fält i stället för delsträngar.
    for (const value of Object.values(failure)) {
      expect(Object.values(mystery.solution)).not.toContain(value)
    }
  }
})

it('förblir lösbart när spelare har lämnat, för var och en har alla ledtrådar själv', () => {
  const { mystery, choices } = valid()
  const alone = { ...mystery, relations: mystery.relations.slice(0, 1), order: { a: mystery.order.a! } }
  expect(validateMystery(alone, choices)).toEqual({ ok: true })
})

it.each(['family', 'traditional', 'playful'] as const)('godkänner varje skapat mysterium för 2–30 spelare i %s', tone => {
  const everyone = Array.from({ length: 30 }, (_, i) => ({ player: 'p' + i }))
  for (const count of [2, 3, 4, 30]) {
    const group = everyone.slice(0, count)
    for (let run = 0; run < 25; run++) {
      const { mystery, choices, pack } = valid(tone, group)
      expect(validateMystery(mystery, choices, { hints: pack.hints, profiles: group })).toEqual({ ok: true })
    }
  }
})
