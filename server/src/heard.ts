import type { Framkommet } from '@tomteland/shared'
import { ALLERGIES, allergyOf, type Allergy } from './allergies.js'
import { heardSentences } from './clueDeal.js'
import { visibleTrait } from './clues.js'
import { LEVELS } from './egenheter.js'
import type { Game } from './engine.js'
import { NISSAR } from './nisseTexter.js'

/**
 * Det som kommit fram om varje nisse för en spelare (#1221), per kropp (N01–N30), också nissar som ingen spelar.
 * Den man har pratat med har presenterat sig: personlighet och allergi, bara för den spelaren.
 * Det andra som framkommer om en nisse läggs i `found` med nissens id som `about`.
 */
export function aboutNissar(game: Game, player: string, villagers: { id: string, allergy?: Allergy | boolean }[] | undefined) {
  const about: Record<string, Framkommet[]> = {}
  const add = (id: string, entry: Framkommet) => (about[id] ??= []).push(entry)
  for (const id of game.heard?.[player] ?? []) {
    const nisse = NISSAR[id]
    if (!nisse) continue
    add(id, { text: nisse.text, private: true })
    const allergy = allergyOf(villagers, id)
    add(id, { text: allergy ? ALLERGIES[allergy].about : 'Har ingen allergi.', private: true })
  }
  // En hörd allergiledtråd (#904) gäller vissa nissar. Vilka de är står i spelboken, så att man kan sålla själv.
  const values = new Set(heardSentences(game, player).flatMap(clue => clue.id.split('allergi-')[1] ?? []))
  for (const villager of villagers ?? []) {
    const allergy = allergyOf(villagers, villager.id)
    if (!allergy || !(values.has(allergy) || values.has('ingen')) || game.heard?.[player]?.includes(villager.id)) continue
    add(villager.id, { text: ALLERGIES[allergy].about, private: true })
  }
  // En hörd ledtråd om en egenhet (#1270) skriver upp vilka nissar som har den.
  const egenheter = new Set(heardSentences(game, player).flatMap(clue => clue.id.match(/egen-\w+-\d+$/)?.[0] ?? []))
  for (const egenhet of egenheter) {
    const [, level, group] = egenhet.split('-')
    const i = LEVELS.findIndex(l => l.id === level)
    for (const [id, groups] of Object.entries(game.mystery?.egenheter ?? {})) {
      if (groups[i] === Number(group)) add(id, { text: LEVELS[i]!.texts[Number(group)]!.about, private: true })
    }
  }
  // Detsamma för hår och luva (#1391). Ledtråden kan höras både som ja och nej.
  for (const trait of new Set(heardSentences(game, player).flatMap(clue => visibleTrait(clue.id) ?? []))) {
    for (const id of trait.members) add(id, { text: trait.about!, private: true })
  }
  for (const found of game.found ?? []) {
    if (NISSAR[found.about] && (!found.player || found.player === player)) add(found.about, { text: found.text, ...found.player && { private: true as const } })
  }
  return about
}
