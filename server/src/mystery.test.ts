import { expect, it } from 'vitest'
import { devJump } from './devJump.js'
import { newGame, play, view, type Phase } from './engine.js'
import { createMystery } from './mystery.js'
import { NISSE_IDS } from './nisseTexter.js'
import { sampleCatalogue } from './story-blocks.js'

it('låser en privat lösning vid spelstart som varken TV eller mobiler ser', () => {
  const players = ['first', 'second']
  const game = play(newGame(), { type: 'start', players })!
  expect(game.mystery?.solution).toBeDefined()
  expect(NISSE_IDS).toContain(game.mystery!.solution.culprit)
  // The host and the phones may see public story beats, never the truth
  // or the unreleased clue plan. Compare each view across private changes.
  const mystery = game.mystery!
  const changed = {
    ...mystery, clues: [],
    solution: { culprit: 'alternative', item: 'other', place: 'somewhere', motive: 'secret' }
  }
  const phases: Phase[] = ['intro', 'round-2', 'round-3', 'round-4', 'round-5', 'round-6', 'round-7', 'round-8', 'round-9', 'round-10']
  for (const phase of phases) {
    for (const recipient of [undefined, ...players]) {
      expect(view({ ...game, phase }, recipient)).toEqual(view({ ...game, phase, mystery: changed }, recipient))
    }
  }
  const saved = JSON.parse(JSON.stringify(game))
  const after = play(saved, { type: 'leave', player: players[0] })
  expect(after?.mystery).toEqual(mystery)
})

const profiles = ['a', 'b', 'c', 'd'].map(player => ({ player }))

it('kombinerar endast block för rätt jargong och händelse och kan variera inom samma katalog', () => {
  const tailored = {
    ...sampleCatalogue.packs[0], id: 'example', tone: 'playful' as const,
    event: 'theft' as const, villagers: ['V1', 'V2'],
    items: ['I1', 'I2'], places: ['P1', 'P2'], motives: ['M1', 'M2'],
    sides: ['S1', 'S2']
  }
  const catalogue = { ...sampleCatalogue, packs: [tailored, { ...tailored, tone: 'family' as const, id: 'other' }] }
  const config = { profiles, tone: 'playful' as const }
  const first = createMystery(catalogue, config, () => 0)
  const last = createMystery(catalogue, config, size => size - 1)
  expect(first).toMatchObject({ ok: true, mystery: {
    tone: 'playful', packId: 'example', event: 'theft', reporter: 'V1', side: 'S1',
    solution: { item: 'I1', place: 'P1', motive: 'M1', culprit: 'N01' }
  } })
  expect(last).toMatchObject({ ok: true, mystery: {
    packId: 'example', reporter: 'V2', side: 'S2',
    solution: { item: 'I2', place: 'P2', motive: 'M2', culprit: 'N30' }
  } })
})

it.each(['family', 'traditional', 'playful'] as const)('planerar introduktion, larm och byborelationer för %s', tone => {
  for (const count of [2, 3, 4]) {
    const group = profiles.slice(0, count)
    const result = createMystery(sampleCatalogue, { tone, profiles: group })
    if (!result.ok) throw new Error(result.rule)
    const { mystery } = result
    const pack = sampleCatalogue.packs.find(p => p.id === mystery.packId)!
    expect(mystery.tone).toBe(tone)
    expect(mystery.relations.map(r => r.player)).toEqual(group.map(p => p.player))
    for (const relation of mystery.relations) {
      expect(pack.villagers).toContain(relation.villager)
      expect(relation.role).toBeTruthy()
    }
    expect(mystery.plan).toEqual([
      { at: 'intro', block: sampleCatalogue.intro },
      { at: 'round-2', block: mystery.side },
      { after: 1, block: pack.alarm, speaker: mystery.reporter },
      { after: 6, motives: pack.motives },
      { after: 10, block: pack.finale }
    ])
  }
})

it('ger varje spelare ett privat försprång och en gemensam väg till samma fakta senast i tionde minispelet', () => {
  const result = createMystery(sampleCatalogue, { tone: 'family', profiles })
  if (!result.ok) throw new Error(result.rule)
  const { clues, solution } = result.mystery
  const shared = clues.filter(clue => !clue.recipient && clue.kind === 'fact')
  for (const [field, value] of Object.entries(solution)) {
    expect(shared).toContainEqual(expect.objectContaining({ field, value }))
  }
  expect(shared.find(clue => clue.field === 'culprit')?.round).toBe(10)
  for (const { player } of profiles) {
    const own = clues.filter(clue => clue.recipient === player)
    expect(own).toHaveLength(1)
    expect(shared.some(clue => clue.field === own[0].field && clue.value === own[0].value &&
      clue.round > own[0].round)).toBe(true)
  }
  expect(clues.some(clue => clue.kind === 'rumour' && clue.round === 1)).toBe(true)
})

it('underkänner saknade block, dubbla ID:n och ogiltiga spelargrupper innan någon lösning används', () => {
  const base = sampleCatalogue.packs[0]
  const config = { tone: base.tone, profiles }
  for (const packs of [[], [base, base], [{ ...base, villagers: [] }], [{ ...base, items: [''] }],
    [{ ...base, clues: [...base.clues, base.clues[0]] }], [{ ...base, alarm: '' }]]) {
    expect(createMystery({ ...sampleCatalogue, packs }, config)).toMatchObject({ ok: false })
  }
  for (const bad of [[profiles[0]], [profiles[0], profiles[0]], [...profiles, ...Array.from({ length: 27 }, (_, i) => ({ player: 'p' + i }))]]) {
    expect(createMystery(sampleCatalogue, { tone: 'family', profiles: bad })).toMatchObject({ ok: false })
  }
})

it('stoppar tidig entydighet även när privata fakta delas och kräver en offentlig lösning utan rykten', () => {
  const base = sampleCatalogue.packs[0]
  const final = base.clues.find(c => c.round === 10)!
  const earlier = base.clues.filter(c => c !== final)
  for (const clues of [
    [...base.clues, { ...final, id: 'early', round: 9 as const, audience: 'individual' as const }],
    [...earlier, { ...final, kind: 'rumour' as const }],
    [...earlier, { ...final, audience: 'individual' as const }]
  ]) {
    const created = createMystery({ ...sampleCatalogue, packs: [{ ...base, clues }] }, { tone: base.tone, profiles })
    expect(created.ok).toBe(false)
    expect(created).not.toHaveProperty('mystery')
  }
})

it('ersätter en ensam personlighetsantydning med ett neutralt block och sparar inga enskilda svar', () => {
  const hint = 'delad-ledtråd'
  const group = [{ player: 'a', hint }, { player: 'b', hint: 'ensamt-svar' }]
  const unique = createMystery(sampleCatalogue, { tone: 'traditional', profiles: group }, () => 0)
  expect(unique).toMatchObject({ ok: true, mystery: { side: 'kakbak' } })
  expect(JSON.stringify(unique)).not.toContain('ensamt-svar')
  const shared = createMystery(sampleCatalogue, {
    tone: 'traditional', profiles: [...group, { player: 'c', hint }]
  }, () => 0)
  expect(shared).toMatchObject({ ok: true, mystery: { side: hint } })
})

it('provkatalogen håller familjeläget till försvinnande och stöld', () => {
  const events = sampleCatalogue.packs.filter(p => p.tone === 'family').map(p => p.event)
  expect(new Set(events)).toEqual(new Set(['disappearance', 'theft']))
})

it.each(['family', 'traditional', 'playful'] as const)('lottar aldrig mord när ett barn är med, i %s', tone => {
  const group = [{ player: 'a' }, { player: 'b', child: true }]
  const events = new Set<string>()
  for (let index = 0; index < 8; index++) {
    const result = createMystery(sampleCatalogue, { tone, profiles: group }, size => index % size)
    if (result.ok) events.add(result.mystery.event)
  }
  const allowed = sampleCatalogue.packs.filter(pack => pack.tone === tone && pack.event !== 'murder').map(pack => pack.event)
  expect([...events].sort()).toEqual(allowed.sort())
})

it('utvecklingsvyns hopp och bara minispel ger aldrig mord med barn', () => {
  const players = ['a', 'b']
  for (let round = 0; round < 40; round++) {
    const jumped = devJump(newGame(), players, 'round-2', 0, ['b'])!
    expect(jumped.mystery!.event).not.toBe('murder')
  }
  expect(play(newGame(), { type: 'start', players, mode: 'mini' })!.mystery).toBeUndefined()
})
