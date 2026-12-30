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

const withClues = (mystery: Mystery, clues: Mystery['clues']): Mystery => ({ ...mystery, clues })

it('underkänner ett mysterium där en deltagare får färre individuella observationer än de andra', () => {
  const { mystery, choices } = valid()
  const missing = mystery.clues.findIndex(clue => clue.recipient === 'b')
  const clues = mystery.clues.filter((_, index) => index !== missing)
  expect(validateMystery(withClues(mystery, clues), choices)).toMatchObject({
    ok: false, rule: 'unfair-distribution', block: 'iakttagelse'
  })
})

it('underkänner en låst lösning som inte är ett av de möjliga valen, även när fältet bara har ett val', () => {
  const { mystery, choices } = valid()
  // Ett fält med ett enda val behöver inga faktaledtrådar: valet är redan givet.
  const single = { ...choices, place: ['torget'] }
  const clues = mystery.clues.filter(clue => clue.field !== 'place')
  const outside = { ...withClues(mystery, clues), solution: { ...mystery.solution, place: 'källaren' } }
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

// Karakteriseringstester: reglerna fanns redan från #9 men testades bara via createMystery.
const change = (mystery: Mystery, id: string, patch: Partial<Mystery['clues'][number]>) =>
  withClues(mystery, mystery.clues.map(clue => clue.id === id ? { ...clue, ...patch } : clue))

it('underkänner motsägelse, saknad referens och oåtkomlig ledtråd med regel, runda och block-ID', () => {
  const { mystery, choices } = valid()
  const wrong = choices.item.find(item => item !== mystery.solution.item)!
  expect(validateMystery(change(mystery, 'föremålsfynd', { value: wrong }), choices))
    .toMatchObject({ ok: false, rule: 'contradiction', block: 'föremålsfynd', round: 3 })
  expect(validateMystery(change(mystery, 'spår', { value: 'finns inte' }), choices))
    .toMatchObject({ ok: false, rule: 'reference', block: 'spår', round: 5 })
  expect(validateMystery(change(mystery, 'avsikt', { round: 11 as 10 }), choices))
    .toMatchObject({ ok: false, rule: 'reference', block: 'avsikt' })
  const unreachable = mystery.clues.filter(clue => clue.id !== 'vittne')
  expect(validateMystery(withClues(mystery, unreachable), choices))
    .toMatchObject({ ok: false, rule: 'missing-shared-fact', round: 10 })
})

it('underkänner för tidig entydighet men låter rykten vilseleda utan att ändra något', () => {
  const { mystery, choices } = valid()
  const early = change(mystery, 'vittne', { round: 9 })
  expect(validateMystery(early, choices)).toMatchObject({ ok: false, rule: 'early-solution' })
  const wrong = choices.place.find(place => place !== mystery.solution.place)!
  expect(validateMystery(change(mystery, 'mummel', { value: wrong }), choices)).toEqual({ ok: true })
  expect(validateMystery(change(mystery, 'mummel', { value: 'okänd plats' }), choices))
    .toMatchObject({ ok: false, rule: 'reference', block: 'mummel' })
})

it('håller diagnostiken fri från lösningens värden', () => {
  const { mystery, choices } = valid()
  const failures = [
    validateMystery(change(mystery, 'föremålsfynd', { value: 'fel' }), choices),
    validateMystery(change(mystery, 'vittne', { round: 9 }), choices),
    validateMystery({ ...mystery, solution: { ...mystery.solution, place: 'utanför' } }, choices),
    validateMystery(withClues(mystery, mystery.clues.filter(clue => clue.id !== 'vittne')), choices)
  ]
  for (const failure of failures) {
    expect(failure.ok).toBe(false)
    // Spelarnamn kan vara korta ('b'), så jämför hela fält i stället för delsträngar.
    for (const field of Object.values(failure)) {
      expect(Object.values(mystery.solution)).not.toContain(field)
    }
  }
})

it('förblir lösbart utan privata ledtrådar, till exempel när spelare har lämnat', () => {
  const { mystery, choices } = valid()
  const shared = withClues(mystery, mystery.clues.filter(clue => clue.audience === 'shared'))
  expect(validateMystery(shared, choices)).toEqual({ ok: true })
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
