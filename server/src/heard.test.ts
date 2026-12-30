import { expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'
import { NISSAR } from './nisseTexter.js'
import { aboutNissar } from './heard.js'

// #1221: det som kommer fram om en nisse fylls på allt eftersom. Testgräns: spelmotorns play() och aboutNissar().
const players = ['a', 'b', 'c']
const villagers = [{ id: 'N05', allergy: 'mjolk' as const }, { id: 'N06' }]
const call = (villager: string): Game => ({
  ...play(newGame(), { type: 'start', players })!, phase: 'round-2',
  calls: { a: { villager, phase: 'round-2' } }
})
const heard = (villager: string) => play(call(villager), { type: 'hangup', player: 'a' }, { now: 1000, online: players })!

it('ingenting har kommit fram innan samtalet är hört', () => {
  expect(aboutNissar(call('N05'), 'a', villagers)).toEqual({})
})

it('nissen man har pratat med har presenterat sig: personlighet och allergi, bara för den spelaren', () => {
  const game = heard('N05')
  expect(aboutNissar(game, 'a', villagers)).toEqual({ N05: [
    { text: NISSAR.N05!.text, private: true },
    { text: 'Tål inte mjölk.', private: true }
  ] })
  expect(aboutNissar(game, 'b', villagers)).toEqual({})
  expect(JSON.stringify(view(game, 'b'))).not.toContain(NISSAR.N05!.text)
})

it('den utan allergi står som det, så att den går att sålla på', () => {
  expect(aboutNissar(heard('N06'), 'a', villagers).N06).toContainEqual({ text: 'Har ingen allergi.', private: true })
})

it('nästa samtal lägger till, och samma nisse två gånger står en gång', () => {
  const again: Game = { ...heard('N05'), calls: { a: { villager: 'N06', phase: 'round-3' } } }
  const both = play(again, { type: 'hangup', player: 'a' }, { now: 2000, online: players })!
  expect(Object.keys(aboutNissar(both, 'a', villagers))).toEqual(['N05', 'N06'])
  const twice = play({ ...both, calls: { a: { villager: 'N05', phase: 'round-4' } } }, { type: 'hangup', player: 'a' }, { now: 3000, online: players })!
  expect(aboutNissar(twice, 'a', villagers).N05).toHaveLength(2)
})

it('det som framkommer om en nisse på annat sätt står också, för alla eller bara för en', () => {
  const game: Game = { ...call('N05'), found: [{ about: 'N06', text: 'Har en lykta.' }, { about: 'N06', text: 'Sågs vid bastun.', player: 'b' }] }
  expect(aboutNissar(game, 'a', villagers)).toEqual({ N06: [{ text: 'Har en lykta.' }] })
  expect(aboutNissar(game, 'b', villagers).N06).toContainEqual({ text: 'Sågs vid bastun.', private: true })
})
