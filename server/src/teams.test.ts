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

describe('splitTeams med stillsamma spelare (#555)', () => {
  // `shy` är de som inte gärna står i centrum (0 poäng för Extraversion). Sex spelare ger två lag (#771).
  const shy = new Set(['p1', 'p2', 'p3'])
  const isShy = (player: string) => shy.has(player)

  it.each([0, 1, 2, 3, 4, 5, 6, 7])('sprider de stillsamma så jämnt som möjligt, slumpen %i', seed => {
    const players = names(6)
    const teams = splitTeams(players, (limit) => (seed * 7 + limit) % limit, isShy)
    const shyPerTeam = teams.map(team => team.filter(isShy).length)
    expect(Math.max(...shyPerTeam) - Math.min(...shyPerTeam)).toBeLessThanOrEqual(1)
  })

  it.each([0, 1, 2, 3, 4, 5, 6, 7])('ger varje lag minst en som är okej med att visa, slumpen %i', seed => {
    const players = names(6)
    const teams = splitTeams(players, (limit) => (seed * 5 + limit) % limit, isShy)
    for (const team of teams) expect(team.some(p => !isShy(p))).toBe(true)
  })

  it('behåller lagens storlek och spelarna i exakt ett lag', () => {
    const players = names(9)
    const teams = splitTeams(players, () => 0, isShy)
    expect(teams.flat().sort()).toEqual([...players].sort())
    expect(teams.map(team => team.length)).toEqual([3, 3, 3])
  })
})
