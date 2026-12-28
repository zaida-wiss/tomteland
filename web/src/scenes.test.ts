import { describe, expect, test } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { events, placeNames, placeScenes, scenes, sceneAt, sceneFor } from './scenes'

// Publikt gränssnitt som testas: sceneFor(fas) ger miljön (bakgrunden) för spelets fas, och varje miljö har sina bildfiler.
// Miljöerna är platshållare tills mysteriets platser är definierade; bara kopplingen fas -> miljö ändras då.
const phases = ['lobby', 'intro', 'round-2', 'round-3', 'round-4', 'round-5', 'round-6', 'round-7', 'round-8', 'round-9', 'round-10', 'final']

describe('sceneFor', () => {
  test('varje fas och okänd fas ger en känd miljö', () => {
    for (const phase of [...phases, undefined, 'okänd']) expect(Object.keys(scenes)).toContain(sceneFor(phase))
  })

  test('lobbyn och startsidan visar byn', () => {
    expect(sceneFor('lobby')).toBe('by')
    expect(sceneFor(undefined)).toBe('by')
  })

  // Ägaren 2026-12-27: auktionen hålls i auktionssalen ur designreferensen, oavsett plats.
  test('auktionen visar auktionssalen', () => {
    for (const phase of phases) expect(sceneAt(phase, true)).toBe('auktionssalen')
    expect(sceneAt('round-2', false)).toBe('biblioteket')
  })

  // Ägaren 2026-12-28 (#1117): detektivstugan har sin egen bild.
  test('detektivstugan visar stugan, men auktionen går före', () => {
    for (const phase of phases) expect(sceneAt(phase, false, true)).toBe('detektivstugan')
    expect(sceneAt('round-2', true, true)).toBe('auktionssalen')
  })

  test('varje runda har sin egen miljö', () => {
    const rounds = ['round-2', 'round-3', 'round-4', 'round-5', 'round-6'].map(sceneFor)
    expect(new Set(rounds).size).toBe(5)
  })

  // #1116: bilden följer platsen, inte rundans nummer. Namnen är mysteriets.
  test('varje plats har sin egen bild, oavsett runda', () => {
    const places = ['torget', 'gamla biblioteket', 'skogsstigen', 'verkstaden', 'frusna sjön',
      'kyrkan', 'bastun', 'pepparkaksbageriet', 'stallet', 'julpostkontoret']
    expect(Object.keys(placeScenes).sort()).toEqual([...places].sort())
    expect(new Set(places.map(place => sceneAt('round-2', false, false, place))).size).toBe(10)
    for (const place of places) expect(sceneAt('round-7', false, false, place)).toBe(placeScenes[place])
    expect(places.slice(6).map(place => placeNames[placeScenes[place]!])).toEqual(['Bastun', 'Pepparkaksbageriet', 'Renstallet', 'Julpostkontoret'])
    expect(sceneAt('round-2', true, false, 'bastun')).toBe('auktionssalen')
    expect(sceneAt('round-2', false, true, 'bastun')).toBe('detektivstugan')
  })

  // Sparade spel utan platsordning går efter rundan. Torget (byn) är plats 1.
  test('alla nio platser förekommer också utan lottad plats', () => {
    const rounds = phases.filter(p => p.startsWith('round-')).map(sceneFor)
    expect(new Set(rounds).size).toBe(9)
  })

  test('inget senare minispel faller tillbaka till torget', () => {
    for (const phase of phases.filter(p => p.startsWith('round-'))) expect(sceneFor(phase), phase).not.toBe('by')
  })
})

describe('scenes', () => {
  test('varje miljö har en bakgrundsregel för TV och mobil', () => {
    const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8')
    for (const [name, files] of Object.entries(scenes)) {
      expect(css, name + ' TV').toContain(`html[data-scene=${name}] #root { --scene: url(/bakgrunder/${files.tv}.webp) }`)
      expect(css, name + ' mobil').toContain(`html[data-scene=${name}] #root { --scene: url(/bakgrunder/${files.mobile}.webp) }`)
    }
  })

  test('varje miljö har en TV-bild och en mobilbild', () => {
    for (const [name, files] of Object.entries(scenes)) {
      expect(existsSync(new URL(`../public/bakgrunder/${files.tv}.webp`, import.meta.url)), name + ' TV').toBe(true)
      expect(existsSync(new URL(`../public/bakgrunder/${files.mobile}.webp`, import.meta.url)), name + ' mobil').toBe(true)
    }
  })
})

// #1122: varje sorts händelse har sin egen bild.
test('varje händelse har en bild', () => {
  expect(events).toEqual(['theft', 'disappearance', 'murder', 'kidnapping'])
  for (const event of events) expect(existsSync(new URL(`../public/handelser/${event}.webp`, import.meta.url)), event).toBe(true)
})

// #1136: när mysteriet är löst har händelsen en slutbild.
test('varje händelse har en slutbild', () => {
  for (const event of events) expect(existsSync(new URL(`../public/handelser/${event}-lost.webp`, import.meta.url)), event).toBe(true)
})
