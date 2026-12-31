import { expect, it } from 'vitest'
import { aboutNissar } from './heard.js'
import { clueManuscript } from './clues.js'
import { heardClues } from './clueDeal.js'
import { LEVELS } from './egenheter.js'
import { newGame, view, type Game } from './engine.js'
import { LOSNINGAR } from './losningar.js'
import { createMystery } from './mystery.js'
import { NISSE_IDS } from './nisseTexter.js'
import { narrationManuscript } from './narration.js'
import { explanation, sampleCatalogue } from './story-blocks.js'

// Ägaren 2026-12-31 (#1391): en ledtråd får inte vara missvisande. Testgräns: clueManuscript(), createMystery(),
// aboutNissar() och view().
const texts = clueManuscript()
const stories = sampleCatalogue.packs.filter(p => p.tone === 'family' && p.answer)
const mysteryOf = (pack: typeof stories[number]) => {
  const created = createMystery({ ...sampleCatalogue, packs: [pack] }, { tone: 'family', profiles: ['a', 'b'].map(player => ({ player })) })
  if (!created.ok) throw new Error(created.rule)
  return created.mystery
}

it('platsledtrådarna säger vart spåren leder, så att de stämmer också när saken har flyttats', () => {
  for (const [id, text] of Object.entries(texts).filter(([id]) => /^ledtrad-(fri-P|plats-(inne|ute|liv|lugn))/.test(id))) {
    expect(text, id).toContain('Spåren leder')
    expect(text, id).not.toContain('hände')
  }
})

// Grupper som går att tolka olika räknar upp sina alternativ, så att alla vet vad ledtråden utesluter.
it('en ledtråd om en grupp som går att tolka olika räknar upp precis det som är kvar', () => {
  const names: Record<string, string> = {
    'gamla biblioteket': 'biblioteket', 'pepparkaksbageriet': 'bageriet', lykta: 'lyktan', 'bjällra': 'bjällran', nyckel: 'nyckeln',
    pepparkaksform: 'formen', 'rött band': 'bandet', vante: 'vanten', filt: 'filten', strumpa: 'strumpan', 'Hade bråttom': 'hade bråttom',
    'Bus som gick fel': 'busade', 'Ville få en kompis': 'få en kompis', 'Ville ha samma sak': 'ha samma sak', 'Ville hjälpa till': 'hjälpa till',
    'Var nyfiken': 'var nyfiken', 'Ville överraska': 'överraska', 'Blev rädd': 'blev rädd', 'Blev arg': 'blev arg', 'Förstod fel': 'förstod fel'
  }
  let checked = 0
  for (const pack of stories) {
    const { clues, bank } = mysteryOf(pack)
    const values = { culprit: [] as string[], item: pack.items, place: pack.places, motive: pack.motives }
    for (const id of bank!.filter(id => /^(plats-(liv|lugn)|sak-(inuti|utan)|motiv-)/.test(id))) {
      const { field, out } = clues[id]!
      for (const value of values[field]) {
        expect(texts['ledtrad-' + id]!.includes(names[value] ?? value), id + ' ' + value).toBe(!out.includes(value))
        checked++
      }
    }
  }
  expect(checked).toBeGreaterThan(500)
})

it('inne och ute är de enda platsdragen utan uppräkning, och kyrkan är inne', () => {
  for (const pack of stories) {
    const { clues, bank, solution } = mysteryOf(pack)
    const outside = ['torget', 'skogsstigen', 'frusna sjön']
    const id = outside.includes(solution.place) ? 'plats-ute' : 'plats-inne'
    expect(bank).toContain(id)
    expect(clues[id]!.out.some(place => outside.includes(place))).toBe(id === 'plats-inne')
    expect(clues[id]!.out.every(place => outside.includes(place))).toBe(id === 'plats-inne')
  }
})

it('påhittade fakta säger inte emot någon berättelse', () => {
  const all = Object.values(texts).join('\n')
  // En ren är borta, någon har lovat att hjälpa fem, och vid Hålet i isen hörde ingen något.
  expect(all).not.toMatch(/renarna sov|inte hörts en enda gång|Ingen hade bett om hjälp|Jag hörde|nynnade/)
  // Hjälpsamhet, överraskning och missförstånd finns med i fler berättelser än dem där de är orsaken.
  expect(texts['ledtrad-fri-M05']).toMatch(/inte mest/)
  expect(texts['ledtrad-fri-M07']).toMatch(/inte mest/)
  expect(texts['ledtrad-fri-M10']).toMatch(/inte bara/)
})

it('ingen förklaring nämner en rädsla som den skyldige inte har', () => {
  for (const pack of stories) {
    const fear = LEVELS[1]!.texts[mysteryOf(pack).egenheter![pack.answer!.culprit]![1]!]!.about
    for (const word of ['gäss', 'mörkret', 'kittla', 'åska']) {
      if (LOSNINGAR[pack.story]![4].includes(word)) expect(fear.toLowerCase(), pack.story).toContain(word)
    }
  }
})

// Hårfärgen är svår att se på bilden, så den hörda egenskapen skrivs upp som egenheterna.
it('en hörd ledtråd om hår eller luva skriver upp i spelboken vilka som har det', () => {
  const pack = stories.find(p => p.story === 'julkulor')!
  const mystery = mysteryOf(pack)
  const id = mystery.bank!.find(id => /^inte-har-/.test(id))!
  const game: Game = { ...newGame(), players: ['a', 'b'], mystery, phase: 'round-3', bought: { a: [id] } }
  expect(heardClues(game, 'a')).toHaveLength(1)
  const told = aboutNissar(game, 'a', [])
  expect(Object.keys(told).sort()).toEqual([...mystery.clues[id]!.out].sort())
  for (const entries of Object.values(told)) expect(entries).toEqual([{ text: expect.stringMatching(/hår/i), private: true }])
  expect(aboutNissar(game, 'b', [])).toEqual({})
  expect(NISSE_IDS.length).toBe(30)
})

// #1390: berättaren läser upp samma förklaring som står på TV:n, och klippet skickas först med lösningen.
it('varje förklaring har ett berättarklipp med samma text, och bara TV:n får det när någon har vunnit', () => {
  const manuscript = narrationManuscript()
  for (const pack of stories) {
    const game: Game = { ...newGame(), players: ['a', 'b'], mystery: mysteryOf(pack), phase: 'final' }
    expect(JSON.stringify([view(game), view(game, 'a')])).not.toContain('berattare-losning')
    const { reveal } = view({ ...game, solved: ['a'], winner: 'a' })
    expect(reveal!.clip, pack.story).toBe('berattare-losning-' + pack.story)
    expect(manuscript[reveal!.clip!]).toBe(reveal!.story)
    expect(reveal!.story).toBe(explanation(pack.story, pack.answer!.culprit))
    expect(JSON.stringify(view({ ...game, solved: ['a'], winner: 'a' }, 'a'))).not.toContain('berattare-losning')
  }
})

// Ägaren 2026-12-31 (#1391): mysterierna ska vara tydliga och logiska. Larmet får inte redan ge svaret,
// och förklaringen ska visa både vad som användes och vart spåren ledde.
it('larmet avslöjar inte svaret, och förklaringen nämner föremålet och platsen', () => {
  const stam: Record<string, string> = { lykta: 'lykta', 'bjällra': 'bjällr', nyckel: 'nyckel', pepparkaksform: 'pepparkaksform', 'rött band': 'rött band', vante: 'vante', filt: 'filt', strumpa: 'strump' }
  for (const { story, alarm, answer } of stories) {
    if (story !== 'disappearance') expect(alarm.toLowerCase(), story).not.toContain(stam[answer!.item!]!)
    expect(alarm, story).not.toContain(answer!.place!)
    const told = explanation(story!, answer!.culprit!)!
    expect(told, story).toMatch(new RegExp(stam[answer!.item!]!))
    expect(told, story).toContain(answer!.place!.replace('torget', 'torg'))
  }
})
