import { AUCTION_ITEMS, auctionManuscript, type Kind } from './auction.js'
import type { Game } from './engine.js'
import { playsCharades } from './playOrder.js'
import { alarmText } from './presentation.js'
import { quipManuscript, spot } from './quips.js'
import { explanation, sampleCatalogue } from './story-blocks.js'

// Vad som har hänt (#946): ett klipp per bybo som kan slå larm och mysterium, med samma text som på skärmen.
export const larmId = (reporter: string, story: string) => `berattare-larm-${reporter}-${story}`
const larm = () => Object.fromEntries(sampleCatalogue.packs.flatMap(pack =>
  pack.villagers.map(reporter => [larmId(reporter, pack.story), alarmText(reporter, pack.alarm)])))

// Hur det gick till (#1390), med samma text som avslöjandet visar.
export const losningId = (story: string) => `berattare-losning-${story}`
const losningar = () => Object.fromEntries(sampleCatalogue.packs.flatMap(pack => {
  const told = pack.answer && explanation(pack.story, pack.answer.culprit)
  return told ? [[losningId(pack.story), told]] : []
}))

// Berättarrösten på TV:n. Bara det som är likadant i varje spel kan vara förinspelat.
// Namn, relationer och larmtexter ingår därför inte. Poäng och ställning räknas aldrig upp.
// Ton: ljus, tydlig och vänlig, lugnt tempo, busig men aldrig skrämmande. Manuset ska läsas långsamt.
export function narrationManuscript(): Record<string, string> {
  return {
    'berattare-intro':
      'Välkomna till Tomteland. Det doftar kanel, och någon i byn gömmer en hemlighet.',
    'berattare-minispel':
      'Aha. Nu börjar det roliga. Ett minispel närmar sig. En av er ska visa en julfras utan ett enda ord, och ni andra gissar på bildkort i mobilen. ' +
      'Titta på mobilen, och tryck på den gröna knappen Redo när ni är redo. Jag väntar. Jag har ju all tid i världen.',
    // Före övriga minispel: nämner inget spel, så att det aldrig säger fel (#968).
    'berattare-forbered':
      'Aha. Nu börjar det roliga. Ett minispel närmar sig. ' +
      'Titta på mobilen, och tryck på den gröna knappen Redo när ni är redo. Jag väntar. Jag har ju all tid i världen.',
    'berattare-charad':
      'Tre, två, ett. Den som visar tittar på sin mobil och agerar utan ord. Håll uppdraget hemligt. ' +
      'Ni andra letar upp rätt kort på mobilen, allihop. Väljer ni fel får ni vänta i tio sekunder. Ni har två minuter. Tiden går, mina vänner.',
    'berattare-paketet':
      'Paketet tickar! Ju längre ni vågar hålla i det, desto bättre. Men skicka vidare på mobilen innan det smäller. Vi spelar tre omgångar.',
    'berattare-bokstavsgroten':
      'Bokstavsgröten är serverad. Flytta på bokstäverna på mobilen tills det blir ett ord. Lös så många ord ni hinner på sex minuter.',
    // Medan de dolda buden läggs (#1074). Samma ord som mobilen har om varje sak.
    'berattare-auktion': `Nu är det auktion. Det här kan ni bjuda på. ${Object.values(auctionManuscript()).join(' ')}`,
    // I spelet säljs bara Peka ut (#1219).
    'berattare-auktion-point': `Nu är det auktion. Det här kan ni bjuda på. ${auctionManuscript()['fordel-point']}`,
    ...larm(),
    ...losningar(),
    // Rubriken läses upp när mysteriet väljs (#1277).
    ...Object.fromEntries(sampleCatalogue.packs.map(pack => [`berattare-rubrik-${pack.story}`, pack.title])),
    ...quipManuscript(),
    'berattare-pausat':
      'Spelet står stilla. Ta er tid. Tryck på Starta på mobilen när ni vill fortsätta. Jag är inte på väg någonstans.',
    // Läses upp av sig själv under ballongtävlingens förberedelse (#526, #1407), och igen med ljudknappen.
    'berattare-ballong':
      'Blås upp ballongen i muggen så att muggen följer med. Flytta muggen med ballongen och bara med den. ' +
      'Tappar du en mugg fortsätter du där den hamnade. Snabbast med alla fem muggarna vinner. Stoppa din tid på mobilen. ' +
      'Spelansvarig bestämmer banan. Den ska vara lika för alla. ' +
      'Ni kan komma överens om lättare regler för barnen, till exempel hälften av muggarna. ' +
      'Var och en har sin egen ballong. Barn under 8 år kan kvävas av ballonger som inte är uppblåsta eller har gått sönder. ' +
      'Barn under 8 år ska ha en vuxen bredvid sig. Plocka bort trasiga ballonger direkt.',
    'berattare-slut':
      'Och så är sagan slut. Tack för att ni spelade. Ni var, ska jag säga, rätt underhållande. Ses nästa jul.'
  }
}

/** Det berättaren säger nu: ett skämt eller tips till en viss nisse (#1108, #1115), annars den vanliga texten. */
export function narration(game: Game): string | undefined {
  const text = scripted(game)
  const quip = game.quip
  if (!quip || silenced(game)) return text
  // Repliken sägs klart även om omgången hinner ta slut, och texten före den spelas inte om.
  if (!quip.done && quip.phase === game.phase) return quip.clip
  return text === quip.over && spot(game)?.key === quip.key ? undefined : text
}

/** Lägen då inget skämt hörs: paus, larm, auktion, meny, resultatlistor (#514, #529, #760), lobby och final. */
export const silenced = (game: Game) => !!(game.summary || game.timing?.finished || game.sorting?.finished || game.reaction?.finished ||
  game.paused || game.news || game.auction || game.menu) || game.phase === 'lobby' || game.phase === 'final'

// Berättaren säger bara det som säljs (#1219). Klippen fogas ihop med plus: introt med Peka ut, sedan resten.
const auctionSpeech = (items: Kind[]) => items.length === AUCTION_ITEMS.length || !items.includes('point') ? 'berattare-auktion'
  : ['berattare-auktion-point', ...items.filter(kind => kind !== 'point').map(kind => 'fordel-' + kind)].join('+')

/** Det berättaren säger, som text. Nyckeln kan vara flera klipp sammanfogade med plus. */
export function narrationWords(key: string) {
  const all: Record<string, string> = { ...auctionManuscript(), ...narrationManuscript() }
  return key.split('+').map(part => all[part]).join(' ')
}

/** Berättarens vanliga text för läget. */
export function scripted(game: Game): string | undefined {
  if (game.phase === 'lobby') return
  if (game.paused) return 'berattare-pausat'
  // Finalen börjar med diskussion och betänketid. Sagan är slut först när spelet är avgjort (#718).
  // Löste ingen mysteriet fortsätter spelet (#312), så sagan är inte slut då.
  if (game.phase === 'final') return game.winner || (game.solved?.length && !game.tiebreak) ? 'berattare-slut' : undefined
  if (game.news && game.mystery) return larmId(game.mystery.reporter, game.mystery.story ?? game.mystery.event)
  // Under auktionen säger berättaren bara vad föremålen är (#946, #1074), och tystnar när budgivningen öppnar.
  if (game.auction) return game.auction.resolved || game.auction.war ? undefined
    : auctionSpeech(game.auction.items)
  // Resultatet visas utan berättare (#760).
  if (game.summary) return
  // Tyst under fönstret före minispelet (#322).
  if (game.wyr || (game.wait && !game.wait.after)) return
  // Klippet om julcharader sägs bara före dem (#968). I läge B, där spelet är valt, är det tyst före de andra (#816).
  // Inför nästa runda (#1075) är berättaren tyst.
  if (game.between) return
  if (game.ready) {
    // Före Would you rather nämns inget annat spel (#1132).
    if (game.phase === 'intro') return 'berattare-forbered'
    if (playsCharades(game, game.players.filter(p => !game.left.includes(p)).length)) return 'berattare-minispel'
    return game.pick ? undefined : 'berattare-forbered'
  }
  // Tyst medan deltagarna känner efter hur tiden går och medan resultatet visas (#514).
  if (game.timing && (!game.timing.finished || game.wait)) return
  if (game.sorting && (!game.sorting.finished || game.wait)) return
  // Tyst medan fotona tas och visas (#529).
  if (game.reaction && (!game.reaction.finished || game.wait)) return
  if (game.bet && (!game.bet.finished || game.wait)) return
  if (game.letters && !game.letters.finished) return 'berattare-bokstavsgroten'
  if (game.parcel && game.parcel.stage !== 'done') return 'berattare-paketet'
  if (game.parcel && game.wait) return
  // Tyst medan resultatet visas.
  if (game.letters && game.wait) return
  const round = game.minigame
  if (round && !round.finished) {
    return 'berattare-charad'
  }
  if (game.phase === 'intro') return 'berattare-intro'
}
