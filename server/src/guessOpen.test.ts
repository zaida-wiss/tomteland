import { describe, expect, it } from 'vitest'
import { newGame, view, type Game } from './engine.js'

// Förra platsens avslutade minispel ligger kvar i tillståndet tills nästa startar. Det får inte öppna
// gissningen före det sjätte minispelet.
const sixth = (rest: Partial<Game>): Game => ({
  ...newGame(), phase: 'round-6', players: ['a', 'b'],
  minigame: { finished: true } as Game['minigame'], ...rest
})

describe('gissningen öppnas först när sjätte minispelet är slut', () => {
  it('är stängd under väntetiden före sjätte minispelet', () => {
    expect(view(sixth({ wait: { after: false, deadline: 1000 } })).guessOpen).toBe(false)
  })

  it('är stängd medan spelarna gör sig redo för sjätte minispelet', () => {
    expect(view(sixth({ ready: [] })).guessOpen).toBe(false)
  })

  it('är öppen under väntetiden efter sjätte minispelet', () => {
    expect(view(sixth({ wait: { after: true, deadline: 1000 } })).guessOpen).toBe(true)
  })
})
