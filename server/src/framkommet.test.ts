import { expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'

// #685: det som framkommit om varje nisse. Det som alla fått veta går till alla spelare, det som bara en
// spelare fått veta går bara till den spelaren, och TV:n får ingenting av det.
const players = ['a', 'b', 'c']
const started = () => play(newGame(), { type: 'start', players })!
const round2 = (): Game => ({ ...started(), phase: 'round-2' })

it('släktskapet från introt har framkommit för alla och står i varje spelares vy', () => {
  const game = round2()
  for (const player of players) {
    const framkommet = view(game, player).framkommet!
    for (const { player: nisse, role, villager } of game.mystery!.relations) {
      const text = `${role} ${villager}`
      expect(framkommet[players.indexOf(nisse) + 1]).toEqual([{ text: text[0].toUpperCase() + text.slice(1) + '.' }])
    }
  }
})

it('det som bara en spelare fått veta står bara i den spelarens vy', () => {
  const game: Game = { ...round2(), found: [{ about: 'b', text: 'Sågs vid bastun.', player: 'a' }, { about: 'c', text: 'Har en lykta.' }] }
  expect(view(game, 'a').framkommet![2]).toContainEqual({ text: 'Sågs vid bastun.', private: true })
  for (const player of ['b', 'c']) {
    expect(JSON.stringify(view(game, player))).not.toContain('bastun.')
    expect(view(game, player).framkommet![3]).toContainEqual({ text: 'Har en lykta.' })
  }
})

it('TV:n och den som inte spelar får ingenting av det', () => {
  const game: Game = { ...round2(), found: [{ about: 'c', text: 'Har en lykta.' }] }
  expect(view(game).framkommet).toBeUndefined()
  expect(view(game, 'x').framkommet).toBeUndefined()
})

it('före spelet och under introt har ingenting framkommit än', () => {
  expect(view(newGame(), 'a').framkommet).toBeUndefined()
  expect(view(started(), 'a').framkommet).toBeUndefined()
})
