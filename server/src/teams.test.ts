import { describe, expect, it } from 'vitest'
import { splitTeams, teamCount } from './teams.js'

const names = (count: number) => Array.from({ length: count }, (_, i) => `p${i + 1}`)

describe('teamCount', () => {
  it('bildar inga lag under fyra spelare', () => {
    expect([0, 1, 2, 3].map(teamCount)).toEqual([0, 0, 0, 0])
  })

  it('två lag från fyra till åtta spelare, tre lag från nio, aldrig fler', () => {
    expect([4, 5, 6, 7, 8, 9, 12, 30].map(teamCount)).toEqual([2, 2, 2, 2, 2, 3, 3, 3])
  })
})

describe('splitTeams', () => {
  it.each([4, 5, 6, 8, 9, 30])('delar in %i spelare så att varje spelare finns i exakt ett lag', count => {
    const players = names(count)
    const teams = splitTeams(players)
    expect(teams).toHaveLength(teamCount(count))
    expect(teams.flat().sort()).toEqual([...players].sort())
  })

  it.each([4, 5, 6, 8, 9, 30])('gör lagen så lika stora som möjligt vid %i spelare', count => {
    const sizes = splitTeams(names(count)).map(team => team.length)
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1)
  })

  it('styrs av den givna slumpfunktionen, så att samma slump ger samma indelning', () => {
    const players = names(6)
    const scripted = () => {
      const draws = [5, 0, 3, 1, 2]
      return (limit: number) => draws.shift()! % limit
    }
    expect(splitTeams(players, scripted())).toEqual(splitTeams(players, scripted()))
    expect(splitTeams(players, scripted())).not.toEqual(splitTeams(players, () => 0))
  })
})
