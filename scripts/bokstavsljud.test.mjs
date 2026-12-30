import { existsSync, readFileSync, statSync } from 'node:fs'
import { expect, it } from 'vitest'
import { ADULT_SENTENCES, ADULT_WORDS, CHILD_WORDS } from '../server/src/letters'
import { ORDBILDER, ljudId } from '../web/src/bokstavsstod'
import { LJUD, ljudKlipp } from './bokstavsljud.mjs'

const barnord = Object.values(CHILD_WORDS).flat()

// #1222: barnet trycker på en bokstav och hör läsljudet. Klippen är inspelade i förväg.
it('har ett inspelat läsljud för varje bokstav i alla ord', () => {
  const bokstaver = new Set([...'abcdefghijklmnopqrstuvwxyzåäö', ...[...barnord, ...ADULT_WORDS, ...ADULT_SENTENCES].join('').toLowerCase().replace(/[^\p{L}]/gu, '')])
  const inlasta = JSON.parse(readFileSync('web/public/audio/nisse-klipp.json', 'utf8'))
  const manus = ljudKlipp()
  for (const bokstav of bokstaver) {
    expect(LJUD[bokstav], bokstav).toBeDefined()
    const id = ljudId(bokstav)
    const fil = `web/public/audio/${id}.mp3`
    expect(existsSync(fil), fil).toBe(true)
    expect(statSync(fil).size).toBeGreaterThan(1000)
    expect(inlasta[id], `${id} är inläst från en annan text`).toBe(manus[id])
  }
})

// #1225: bilden återanvänds ur Rita-gissa.
it('ordbilderna hör till barnord och filerna finns', () => {
  for (const [ord, bild] of Object.entries(ORDBILDER)) {
    expect(barnord, ord).toContain(ord)
    expect(existsSync(`web/public/rita/${bild}.webp`), bild).toBe(true)
  }
})

// #1236: läsljuden är ägarens egna inspelningar. Skriptet får aldrig skriva över dem med datorröst.
it('märker varje läsljud som inspelat, så att röstskriptet inte skapar det', () => {
  for (const [bokstav, klipp] of Object.entries(LJUD)) expect(klipp.inspelad, bokstav).toBe(true)
  const skript = readFileSync('scripts/voice.mjs', 'utf8')
  expect(skript).toContain('sound?.inspelad')
})
