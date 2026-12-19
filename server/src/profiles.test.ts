import { expect, it } from 'vitest'
import { assignProfiles, roster } from './profiles.js'
import type { Session } from './store.js'

function session(members: string[]): Session {
  return {
    _id: 's', owner: 'o', rings: 0, version: 1, expires: new Date(),
    members: Object.fromEntries(members.map(member => [member, 'hash']))
  }
}

it('ger varje spelare ett eget tokigt nissenamn och aldrig bara Nisse och ett nummer', () => {
  const members = ['a', 'b', 'c', 'd']
  const full = session(members)
  full.profiles = assignProfiles(full)
  const names = roster(full, new Map()).map(profile => profile.name)
  expect(new Set(names).size).toBe(4)
  for (const name of names) {
    expect(name).toBeTruthy()
    expect(name).not.toMatch(/^Nisse \d*$/)
    expect(name).toMatch(/nisse$/i)
  }
})

it('har 30 olika tokiga nissenamn, ett för varje nisse', () => {
  const members = Array.from({ length: 30 }, (_, i) => 'm' + i)
  const full = session(members)
  full.profiles = assignProfiles(full)
  const names = roster(full, new Map()).map(profile => profile.name)
  expect(new Set(names).size).toBe(30)
  for (const name of names) expect(name).toMatch(/nisse$/i)
})
