import { expect, it } from 'vitest'
import { roundProfiles, assignProfiles, cleanName, roster, withoutPlayerNames } from './profiles.js'
import type { Session } from './store.js'
import { NISSAR } from './nisseTexter.js'

function session(members: string[]): Session {
  return {
    _id: 's', owner: 'o', rings: 0, version: 1, expires: new Date(),
    members: Object.fromEntries(members.map(member => [member, 'hash']))
  }
}

// Man räknas först när man har valt vuxen eller barn (#544).
function chosen(profiles: ReturnType<typeof assignProfiles>) {
  return Object.fromEntries(Object.entries(profiles).map(([member, profile]) => [member, { ...profile, level: 'adult' as const }]))
}

it('ger varje spelare kroppens nissenamn och aldrig bara Nisse och ett nummer', () => {
  const members = ['a', 'b', 'c', 'd']
  const full = session(members)
  full.profiles = chosen(assignProfiles(full))
  const names = roster(full, new Map()).map(profile => profile.name)
  expect(new Set(names).size).toBe(4)
  for (const name of names) {
    expect(name).toBeTruthy()
    expect(name).not.toMatch(/^Nisse \d*$/)
    expect(Object.values(NISSAR).map(n => n.namn)).toContain(name)
  }
})

it('har 20 olika nissenamn, ett för varje nisse', () => {
  const members = Array.from({ length: 20 }, (_, i) => 'm' + i)
  const full = session(members)
  full.profiles = chosen(assignProfiles(full))
  const names = roster(full, new Map()).map(profile => profile.name)
  expect(new Set(names).size).toBe(20)
  for (const profile of Object.values(full.profiles)) expect(profile.name).toBe(NISSAR[profile.id]!.namn)
})

it('rensar ett eget namn: trimmar, tar bort styrtecken och begränsar längden', () => {
  expect(cleanName('  Pelle   Svanslös ')).toBe('Pelle Svanslös')
  expect(cleanName('Kalle\u0000\n')).toBe('Kalle')
  expect(cleanName('x'.repeat(40))).toBe('x'.repeat(20))
  expect(cleanName('   ')).toBeUndefined()
  expect(cleanName(42)).toBeUndefined()
})

it('tar bort de riktiga namnen men behåller nissenamn och nissar när spelet är slut', () => {
  const full = session(['a', 'b'])
  full.profiles = chosen(assignProfiles(full))
  full.profiles.a = { ...full.profiles.a, playerName: 'Kim' }
  const cleared = withoutPlayerNames(full.profiles)!
  expect(cleared.a).not.toHaveProperty('playerName')
  expect(cleared.a).toMatchObject({ id: full.profiles.a.id, seat: 1, name: full.profiles.a.name })
  expect(cleared.b).toEqual(full.profiles.b)
  expect(withoutPlayerNames(undefined)).toBeUndefined()
})

// #204 – publika spelarprofiler ska behålla identiteten vid återanslutning.
it.each([2, 30])('behåller unika namn och porträtt för %i spelare', count => {
  const full = session(Array.from({ length: count }, (_, i) => 'm' + i))
  full.profiles = chosen(assignProfiles(full))
  full.profiles.m0.name = 'Snöflinga'
  const first = roster(full, new Map())
  expect(new Set(first.map(p => p.id)).size).toBe(count)
  expect(new Set(first.map(p => p.name)).size).toBe(count)
  full.profiles = assignProfiles(structuredClone(full))
  expect(roster(full, new Map())).toEqual(first)
})

// #202/#204 – omgångens privata profiltabell, före presentationen.
it.each([2, 30])('låser 30 profiler inklusive bybor vid %i deltagare', count => {
  const full = session(Array.from({ length: count }, (_, i) => 'm' + i))
  full.profiles = chosen(assignProfiles(full))
  full.profiles.m0.name = full.profiles.m0.name.toLowerCase()
  const rows = roundProfiles(full)
  expect(rows).toHaveLength(30)
  expect(rows.slice(0, count).map(p => p.name)).toEqual(Object.values(full.profiles).map(p => p.name))
  expect(new Set(rows.map(p => p.name.toLowerCase())).size).toBe(30)
  expect(new Set(rows.map(p => p.id)).size).toBe(30)
  const frequencies = (values: number[]) =>
    [...new Set(values)].map(v => values.filter(x => x === v).length).sort((a, b) => a - b)
  for (const key of ['job', 'quality', 'habitRow'] as const) {
    expect(frequencies(rows.map(p => p[key]))).toEqual(Array(30).fill(1))
  }
  for (const key of ['uncommon', 'common', 'dislikes'] as const) {
    for (const p of rows) expect(new Set(p[key]).size).toBe(2)
    expect(frequencies(rows.flatMap(p => p[key]))).toEqual(key === 'uncommon'
      ? [7, 7, 7, 7, 8, 8, 8, 8] : [15, 15, 15, 15])
  }
  expect(frequencies(rows.map(p => p.hobby))).toEqual(Array(5).fill(6))
  for (const key of ['fear', 'favorite'] as const) expect(frequencies(rows.map(p => p[key]))).toEqual(Array(10).fill(3))
  expect(rows.filter(p => p.allergy)).toHaveLength(10)
  expect(roundProfiles(JSON.parse(JSON.stringify({ ...full, villagers: rows })))).toEqual(rows)
})

// #1148: lottningen säger vilken allergi, inte bara om.
it('låser vilken allergi var och en har, i den godkända fördelningen', () => {
  const full = session(['m0', 'm1'])
  full.profiles = chosen(assignProfiles(full))
  const allergies = roundProfiles(full).flatMap(p => p.allergy ?? [])
  expect([...allergies].sort()).toEqual(['glitter', 'gran', 'mjolk', 'mjolk', 'notter', 'notter', 'notter', 'palsdjur', 'palsdjur', 'saffran'])
})
