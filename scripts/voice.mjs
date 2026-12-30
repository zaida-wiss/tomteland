// Skapar förinspelade nissröster från manuset med Piper (gratis, lokalt) och ffmpeg.
// Kör: npm run build && npm run voice            (skapar saknade och inaktuella klipp i web/public/audio)
//      npm run voice -- --lista                  (skriver manuset som en lista att läsa in själv)
// Miljövariabler: PIPER (kommando, standard piper), VOICE_MODEL (sökväg till .onnx), PITCH (standard 1.25),
// TEMPO (standard 0.95), PHONE (standard 1, telefonband 300–3400 Hz; 0 stänger av), VOLUME (standard 0.5, hälften så starkt, eftersom iPhone ignorerar webbens volymreglage), AUDIO_DIR.
// Berättaren: NARRATOR_MODEL (sökväg till .onnx), NARRATOR_LENGTH (standard 1.35, högre är långsammare), NARRATOR_PAUSE (sekunder mellan meningar, standard 0.45). Inga nycklar behövs.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { auctionManuscript } from '../server/dist/auction.js'
import { betManuscript } from '../server/dist/betChallenges.js'
import { callManuscript } from '../server/dist/callClips.js'
import { charadeManuscript } from '../server/dist/charades.js'
import { clueManuscript } from '../server/dist/clues.js'
import { lettersManuscript } from '../server/dist/letters.js'
import { narrationManuscript } from '../server/dist/narration.js'
import { reactionManuscript } from '../server/dist/reactionPhrases.js'
import { timingManuscript } from '../server/dist/timing.js'
import { wyrManuscript } from '../server/dist/wyrQuestions.js'
import { ritaGissaKlipp } from './rita-gissa-ord.mjs'
import { uttal } from './uttal.mjs'
import { LJUD, klippId, ljudKlipp } from './bokstavsljud.mjs'
import { behoverSkapas, klippfil } from './voice-klipp.mjs'

// Reglerna i informationsrutan (#445), samma texter som webben visar.
const info = Object.fromEntries(Object.entries(JSON.parse(readFileSync('web/src/stegregler.json', 'utf8'))).map(([id, text]) => [`info-${id}`, text]))
// Nissrösterna (mobil, telefonljud) och berättaren (TV, kvinnlig röst). Rita-gissa-orden (#510) och Would you rather-frågorna och svaren (#168) är nissröst.
const nisse = { ...charadeManuscript(), ...lettersManuscript(), ...clueManuscript(), ...betManuscript(), ...reactionManuscript(), ...timingManuscript(), ...auctionManuscript(), ...callManuscript(), ...ljudKlipp() }
// Läsljuden (#1222) klipps och filtreras för sig: telefonbandet tar bort s- och f-ljuden.
const ljud = Object.fromEntries(Object.entries(LJUD).map(([bokstav, klipp]) => [klippId(bokstav), klipp]))
const narrator = narrationManuscript()
const rita = Object.fromEntries(ritaGissaKlipp().map(({ id, text }) => [id, text]))
const manuscript = { ...nisse, ...wyrManuscript(), ...rita, 'redo-knapp': 'Tryck på den gröna knappen Redo när du är redo.', ...info, ...narrator }
if (process.argv.includes('--lista')) {
  for (const [id, text] of Object.entries(manuscript)) console.log(`${id}\t${text}`)
  process.exit(0)
}

const piper = process.env.PIPER ?? 'piper'
const model = process.env.VOICE_MODEL
const pitch = Number(process.env.PITCH ?? 1.25)
const tempo = Number(process.env.TEMPO ?? 0.95)
const volume = Number(process.env.VOLUME ?? 0.5)
// Telefonljud: smalt band som i ett vanligt samtal (300–3400 Hz, mono). PHONE=0 stänger av.
const phone = process.env.PHONE !== '0'
// Berättaren har en egen, kvinnlig röst (#582): långsam, med tydliga pauser mellan meningarna.
const narratorModel = process.env.NARRATOR_MODEL
const narratorLength = process.env.NARRATOR_LENGTH ?? '1.35'
const narratorPause = process.env.NARRATOR_PAUSE ?? '0.45'
const outDir = process.env.AUDIO_DIR ?? 'web/public/audio'
if (!model || !existsSync(model)) {
  console.error('Sätt VOICE_MODEL till sökvägen till sv_SE-nst-medium.onnx (se scripts/README.md).')
  process.exit(1)
}
const missing = Object.keys(narrator).filter(id => !existsSync(join(outDir, `${id}.mp3`)))
if (missing.length && (!narratorModel || !existsSync(narratorModel))) {
  console.error('Sätt NARRATOR_MODEL till sökvägen till sv_SE-alma-medium.onnx (se scripts/README.md).')
  process.exit(1)
}
mkdirSync(outDir, { recursive: true })
const work = mkdtempSync(join(tmpdir(), 'tomteland-voice-'))
// Vilken text varje nisseklipp lästes in från. Klippen heter efter plats i listan, så ett klipp
// skapas om när texten har ändrats (#706). Charaderna har en egen lista (#888).
const lists = Object.fromEntries(['charad-klipp.json', 'nisse-klipp.json', 'berattare-klipp.json'].map(name => {
  const file = join(outDir, name)
  return [name, existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}]
}))
let made = 0
try {
  for (const [id, text] of Object.entries(manuscript)) {
    const target = join(outDir, `${id}.mp3`)
    const tracked = id in nisse || id in narrator
    if (tracked ? !behoverSkapas(existsSync(target), lists[klippfil(id)][id], text) : existsSync(target)) continue
    const wav = join(work, `${id}.wav`)
    // Namnklippen (#1108) spelas tätt före nästa mening, så tystnaden i ändarna tas bort.
    const name = id.startsWith('berattare-namn-')
    const sound = ljud[id]
    const voice = sound ? ['-m', model, '--noise-scale', '0', '--noise-w-scale', '0', '--length-scale', '1.6'] : id in narrator ? ['-m', narratorModel, '--length-scale', narratorLength, '--sentence-silence', name ? '0' : narratorPause] : ['-m', model]
    const speak = spawnSync(piper, [...voice, '-f', wav], { input: sound ? sound.text : uttal(text), encoding: 'utf8' })
    if (speak.status !== 0) throw new Error(`Piper misslyckades för ${id}: ${speak.stderr}`)
    // Högre tonläge och lite annat tempo ger en busig nisse. atempo återställer hastigheten efter asetrate.
    const trim = 'silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse'
    const filter = sound
      ? `${sound.cut ? `atrim=${sound.cut.join(':')},asetpts=PTS-STARTPTS,atempo=0.65` : trim},afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse,asetrate=22050*${pitch},aresample=44100,atempo=${(tempo / pitch).toFixed(4)},volume=${volume}${sound.gain ? `,volume=${sound.gain}dB` : ''}`
      : id in narrator
      ? `${name ? 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,' : ''}highpass=f=90,loudnorm=I=-18:TP=-2,aresample=44100`
      : `asetrate=22050*${pitch},aresample=44100,atempo=${(tempo / pitch).toFixed(4)}${phone ? ',highpass=f=300,lowpass=f=3400' : ''},volume=${volume}`
    const convert = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-af', filter, '-ac', '1', target], { encoding: 'utf8' })
    if (convert.status !== 0) throw new Error(`ffmpeg misslyckades för ${id}: ${convert.stderr}`)
    if (tracked) lists[klippfil(id)][id] = text
    made++
    console.log(`Skapade ${target}`)
  }
} finally {
  for (const [name, list] of Object.entries(lists)) writeFileSync(join(outDir, name), `${JSON.stringify(list, null, 2)}\n`)
  rmSync(work, { recursive: true, force: true })
}
console.log(`${made} nya klipp, ${Object.keys(manuscript).length - made} fanns redan.`)
