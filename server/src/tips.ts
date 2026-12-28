import { randomInt } from 'node:crypto'
import type { GameView, Phase } from '@tomteland/shared'
import type { Game } from './engine.js'
import { timingActive } from './timing.js'
import { sortingActive } from './sorting.js'
import { reactionActive } from './reaction.js'
import { betActive } from './bet.js'
import { lettersActive } from './letters.js'

// Anonyma tips (#212): ett gratis samtal per spelare och plats i detektivstugan, i dag fönstret efter minispelet.
// Reglerna står i docs/specs/MOBIL_SPEC.md, "Anonyma samtal". Bara mottagaren får veta något om sitt samtal.
export type Tip = {
  player: string
  /** Platsen tipset hör till. */
  phase: Phase
  /** Det ringer när så här många millisekunder återstår av fönstret. Då fryser paus samtalet tillsammans med fönstret. */
  rings: number
  /** Index i TEXTS. */
  text: number
  answered?: true
}

// PROVTEXTER tills de riktiga tipsen finns (#11). De säger inget om lösningen, och inte vem som ringer.
// Trettio stycken, så att ingen får samma som någon annan på en plats (#213).
const TEXTS = [
  'Lyssna extra noga på det som ingen annan verkar höra.',
  'Alla minns inte samma kväll på samma sätt.',
  'Skriv upp det du undrar över, innan du glömmer det.',
  'Den som pratar mest vet inte alltid mest.',
  'Fråga en gång till. Svaret kan bli ett annat.',
  'Titta på det stora hela, och sedan på det lilla.',
  'Ha inte för bråttom. Det mesta är inte klart än.',
  'Två som är säkra kan ändå ha fel.',
  'Det du hörde först behöver inte vara det viktigaste.',
  'Jämför det du vet med någon du litar på.',
  'Fråga någon vad hen gjorde först i morse.',
  'Berätta om något du själv har lagt märke till, och hör vad de andra säger.',
  'Lägg märke till vem som byter ämne.',
  'Be någon förklara med egna ord vad hen har hört.',
  'Räkna hur många som berättar samma sak.',
  'Tänk efter vem du inte har pratat med än.',
  'Skilj på det någon har sett och det någon bara tror.',
  'Fråga vem någon var tillsammans med.',
  'Rita en liten karta över vem som känner vem.',
  'Lägg en misstanke åt sidan en stund och pröva en annan.',
  'Fundera på vem som har något att vinna på att tiga.',
  'Ställ en fråga som inte går att svara ja eller nej på.',
  'Säg högt vad du är osäker på, så kan någon hjälpa dig.',
  'Gå tillbaka till det första du skrev upp. Stämmer det fortfarande?',
  'Lägg märke till vem som svarar innan du har frågat klart.',
  'Be någon berätta i vilken ordning allt hände.',
  'Ibland är det som saknas i en berättelse viktigast.',
  'Byt en hemlighet mot en annan, men välj noga med vem.',
  'Fråga den yngsta i sällskapet vad hen har sett.',
  'Tänk på att en vänlig röst inte alltid talar sant.'
]
const clip = (text: number) => `anonymt-tips-prov-${text + 1}`

// Manus för de förinspelade nissrösterna (scripts/voice.mjs).
export function tipManuscript(): Record<string, string> {
  return Object.fromEntries(TEXTS.map((text, index) => [clip(index), text]))
}

/** Lottar en tid för var och en när fönstret öppnas. En plats delar bara ut en gång. */
export function dealTips(game: Game, duration: number, draw: (size: number) => number = randomInt): Game {
  if (game.tips?.some(tip => tip.phase === game.phase)) return game
  const place = Number(game.phase.slice(6))
  const dealt = game.players.flatMap((player, seat): Tip[] => game.left.includes(player) ? [] : [{
    player, phase: game.phase, rings: draw(duration) + 1, text: (seat + place) % TEXTS.length
  }])
  return { ...game, tips: [...game.tips ?? [], ...dealt] }
}

const playing = (game: Game) => (game.minigame && !game.minigame.finished) || timingActive(game) || sortingActive(game)
  || reactionActive(game) || betActive(game) || lettersActive(game)
  || (game.drawing && (game.drawing.some(turn => turn.stage !== 'finished') || (game.drawingMatch && !game.drawingMatch.result)))

// Spelarens äldsta obesvarade tips som har börjat ringa. Samtal ringer bara i detektivstugan (#1117), aldrig under
// paus, ett minispel, en auktion eller när spelet är avgjort. Ett som inte hörts väntar till nästa stuga.
function ringing(game: Game, player: string, now: number): Tip | undefined {
  const bought = game.calls?.[player]
  const busy = game.paused || game.news || game.summary || game.ready || game.winner || game.solved || playing(game) || (game.auction && !game.auction.resolved)
    || (bought && !bought.done)
  const { wait } = game
  if (busy || !wait?.after || game.left.includes(player)) return
  return game.tips?.find(tip => tip.player === player && !tip.answered
    && !(tip.phase === game.phase && wait.deadline - now > tip.rings))
}

export function tipView(game: Game, player: string, now: number): GameView['tip'] {
  const tip = ringing(game, player, now)
  return tip && { id: tip.phase, message: TEXTS[tip.text], clip: clip(tip.text) }
}

/** Spelaren har hört tipset och lagt på. Först då är det besvarat. */
export function hangUp(game: Game, player: string, id: string, now: number): Game | undefined {
  const tip = ringing(game, player, now)
  if (tip?.phase !== id) return
  return { ...game, tips: game.tips!.map(other => other === tip ? { ...tip, answered: true } : other) }
}
