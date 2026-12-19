// Skapar förinspelade nissröster från manuset med Piper (gratis, lokalt) och ffmpeg.
// Kör: npm run build && npm run voice            (skapar saknade klipp i web/public/audio)
//      npm run voice -- --lista                  (skriver manuset som en lista att läsa in själv)
// Miljövariabler: PIPER (kommando, standard piper), VOICE_MODEL (sökväg till .onnx), PITCH (standard 1.25),
// TEMPO (standard 0.95), PHONE (standard 1, telefonband 300–3400 Hz; 0 stänger av), VOLUME (standard 0.5, hälften så starkt, eftersom iPhone ignorerar webbens volymreglage), AUDIO_DIR. Inga nycklar behövs.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { charadeManuscript } from '../server/dist/charades.js'
import { narrationManuscript } from '../server/dist/narration.js'

// Nissrösterna (mobil, telefonljud) och berättaren (TV, mörk mansröst med eko).
const nisse = charadeManuscript()
const narrator = narrationManuscript()
const manuscript = { ...nisse, ...narrator }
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
const narratorPitch = Number(process.env.NARRATOR_PITCH ?? 1.12)
const narratorTempo = Number(process.env.NARRATOR_TEMPO ?? 0.82)
const narratorVolume = Number(process.env.NARRATOR_VOLUME ?? 0.9)
const outDir = process.env.AUDIO_DIR ?? 'web/public/audio'
if (!model || !existsSync(model)) {
  console.error('Sätt VOICE_MODEL till sökvägen till sv_SE-nst-medium.onnx (se scripts/README.md).')
  process.exit(1)
}
mkdirSync(outDir, { recursive: true })
const work = mkdtempSync(join(tmpdir(), 'tomteland-voice-'))
let made = 0
try {
  for (const [id, text] of Object.entries(manuscript)) {
    const target = join(outDir, `${id}.mp3`)
    if (existsSync(target)) continue
    const wav = join(work, `${id}.wav`)
    const speak = spawnSync(piper, ['-m', model, '-f', wav], { input: text, encoding: 'utf8' })
    if (speak.status !== 0) throw new Error(`Piper misslyckades för ${id}: ${speak.stderr}`)
    // Högre tonläge och lite annat tempo ger en busig nisse. atempo återställer hastigheten efter asetrate.
    const filter = id in narrator
      ? `asetrate=22050*${narratorPitch},aresample=44100,atempo=${(narratorTempo / narratorPitch).toFixed(4)},highpass=f=140,equalizer=f=3500:t=q:w=1:g=4,volume=${narratorVolume}`
      : `asetrate=22050*${pitch},aresample=44100,atempo=${(tempo / pitch).toFixed(4)}${phone ? ',highpass=f=300,lowpass=f=3400' : ''},volume=${volume}`
    const convert = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-af', filter, '-ac', '1', target], { encoding: 'utf8' })
    if (convert.status !== 0) throw new Error(`ffmpeg misslyckades för ${id}: ${convert.stderr}`)
    made++
    console.log(`Skapade ${target}`)
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}
console.log(`${made} nya klipp, ${Object.keys(manuscript).length - made} fanns redan.`)
