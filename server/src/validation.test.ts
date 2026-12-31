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

// Meningarna i samtalet med nummer `index` i poolen.
type Clue = Mystery['clues'][string]
const at = (mystery: Mystery, index: number) => mystery.calls[index]!.map(id => mystery.clues[id]!)
const put = (mystery: Mystery, index: number, clues: Clue[], ids = clues.map((clue, i) => `test-${i}-${clue.id}`)): Mystery => ({
  ...mystery, clues: { ...mystery.clues, ...Object.fromEntries(clues.map((clue, i) => [ids[i]!, { ...clue }])) },
  calls: mystery.calls.map((call, i) => i === index ? ids : call)
})
// Ändrar meningen i ett samtal.
const change = (mystery: Mystery, index: number, patch: Partial<Clue>) =>
  put(mystery, index, [{ ...at(mystery, index)[0]!, ...patch }], ['ändrad'])
const add = (mystery: Mystery, index: number, clue: Clue) => put(mystery, index, [...at(mystery, index), clue])
// Spelare a:s samtal nummer k.
const nth = (mystery: Mystery, k: number) => mystery.order.a![k]!
type Choices = ReturnType<typeof valid>['choices']
// Fyra av a:s fria samtal pekar ut var sitt svar, så att de löser allt utan köp.
const solved = (mystery: Mystery, choices: Choices) => (['culprit', 'item', 'place', 'motive'] as const).reduce((next, field, k) =>
  put(next, nth(next, k), [{ id: 'allt-' + field, field, out: choices[field].filter(value => value !== next.solution[field]) }], ['allt-' + field]), mystery)

it('underkänner ett mysterium där en deltagare får färre ledtrådar än de andra', () => {
  const { mystery, choices } = valid()
  const order = { ...mystery.order, b: mystery.order.b!.slice(1) }
  expect(validateMystery({ ...mystery, order }, choices)).toMatchObject({ ok: false, rule: 'unfair-distribution' })
})

// Ägaren 2026-12-31 (#1328): en kort ledtråd per samtal.
it('underkänner ett samtal med mer än en mening', () => {
  const { mystery, choices } = valid()
  const index = nth(mystery, 2)
  expect(validateMystery(add(mystery, index, at(mystery, index)[0]!), choices))
    .toMatchObject({ ok: false, rule: 'long-call', round: index + 1 })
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
  const { field } = at(mystery, 2)[0]!
  // change() ger den ändrade meningen ett eget ID.
  const id = 'ändrad'
  expect(validateMystery(change(mystery, 2, { out: [mystery.solution[field]] }), choices))
    .toMatchObject({ ok: false, rule: 'contradiction', block: id, round: 3 })
  expect(validateMystery(change(mystery, 2, { out: ['finns inte'] }), choices))
    .toMatchObject({ ok: false, rule: 'reference', block: id, round: 3 })
  // En ledtråd som inte utesluter något säger ingenting om misstanken.
  expect(validateMystery(change(mystery, 2, { out: [] }), choices)).toMatchObject({ ok: false, rule: 'reference', block: id })
  expect(validateMystery({ ...mystery, calls: mystery.calls.slice(0, 8) }, choices)).toMatchObject({ ok: false, rule: 'reference' })
  // Går det som krävs inte att köpa kan ingen lösa mysteriet (#1328).
  expect(validateMystery({ ...mystery, bank: [] }, choices)).toMatchObject({ ok: false, rule: 'unsolvable', round: 9 })
})

it('underkänner fria samtal som löser mysteriet utan köp', () => {
  const { mystery, choices } = valid()
  expect(validateMystery(solved(mystery, choices), choices)).toMatchObject({ ok: false, rule: 'early-solution' })
})

it('håller diagnostiken fri från lösningens värden', () => {
  const { mystery, choices } = valid()
  const failures = [
    validateMystery(change(mystery, 2, { out: [mystery.solution[at(mystery, 2)[0]!.field]] }), choices),
    validateMystery(solved(mystery, choices), choices),
    validateMystery({ ...mystery, solution: { ...mystery.solution, place: 'utanför' } }, choices),
    validateMystery(change(mystery, nth(mystery, 8), { out: [] }), choices)
  ]
  for (const failure of failures) {
    expect(failure.ok).toBe(false)
    // Spelarnamn kan vara korta ('b'), så jämför hela fält i stället för delsträngar.
    for (const value of Object.values(failure)) {
      expect(Object.values(mystery.solution)).not.toContain(value)
    }
  }
})

it('förblir lösbart när spelare har lämnat, för var och en kan köpa allt själv', () => {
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
