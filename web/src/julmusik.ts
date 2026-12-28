import { isMuted, onMuteChange } from './sound'

// Julmusiken på TV:n (#1109). Speldosan syntetiseras i webbläsaren, så inga ljudfiler och inga anrop behövs.
// Melodierna är fria att använda, se web/public/audio/README.md.
// Noter: ton och oktav, sedan antal slag efter kolon (1 om inget står).
export const TUNES = [
  {
    name: 'Bjällerklang (Jingle Bells)', origin: 'James Lord Pierpont (1822–1893)', bpm: 140,
    notes: `E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:0.5 E4:4
      F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5 E4 D4 D4 E4 D4:2 G4:2
      E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:0.5 E4:4
      F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5 G4 G4 F4 D4 C4:4`
  },
  {
    name: 'Stilla natt', origin: 'Franz Xaver Gruber (1787–1863)', bpm: 100,
    notes: `G4:1.5 A4:0.5 G4 E4:3 G4:1.5 A4:0.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3
      A4:2 A4 C5:1.5 B4:0.5 A4 G4:1.5 A4:0.5 G4 E4:3 A4:2 A4 C5:1.5 B4:0.5 A4 G4:1.5 A4:0.5 G4 E4:3
      D5:2 D5 F5:1.5 D5:0.5 B4 C5:3 E5:3 C5 G4 E4 G4:1.5 F4:0.5 D4 C4:5`
  },
  {
    name: 'Deck the Halls', origin: 'Walesisk folkmelodi (Nos Galan)', bpm: 120,
    notes: `G4:1.5 F4:0.5 E4 D4 C4 D4 E4 C4 D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 C4 B3 C4:2
      G4:1.5 F4:0.5 E4 D4 C4 D4 E4 C4 D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 C4 B3 C4:2
      D4:1.5 E4:0.5 F4 D4 E4:1.5 F4:0.5 G4 D4 E4:0.5 F#4:0.5 G4 A4:0.5 B4:0.5 C5 B4 A4 G4:2
      G4:1.5 F4:0.5 E4 D4 C4 D4 E4 C4 A4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:1.5 F4:0.5 E4 D4 C4:2`
  },
  {
    name: 'We Wish You a Merry Christmas', origin: 'Engelsk folkmelodi', bpm: 130,
    notes: `D4 G4 G4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4 E4 E4 A4 A4:0.5 B4:0.5 A4:0.5 G4:0.5 F#4 D4 D4
      B4 B4:0.5 C5:0.5 B4:0.5 A4:0.5 G4 E4 D4:0.5 D4:0.5 E4 A4 F#4 G4:2
      D4 G4 G4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4 E4 E4 A4 A4:0.5 B4:0.5 A4:0.5 G4:0.5 F#4 D4 D4
      B4 B4:0.5 C5:0.5 B4:0.5 A4:0.5 G4 E4 D4:0.5 D4:0.5 E4 A4 F#4 G4:3`
  },
  {
    name: 'O julgran (O Tannenbaum)', origin: 'Tysk folkmelodi', bpm: 90,
    notes: `C4 F4:0.75 F4:0.25 F4 G4 A4:0.75 A4:0.25 A4:1.5 A4:0.5 G4:0.5 A4:0.5 A#4 E4 G4 F4:2
      C4 F4:0.75 F4:0.25 F4 G4 A4:0.75 A4:0.25 A4:1.5 A4:0.5 G4:0.5 A4:0.5 A#4 E4 G4 F4:3`
  }
]

const SEMITONES: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }

export function parseTune(notes: string) {
  return notes.trim().split(/\s+/).map(note => {
    const [, name, octave, beats] = /^([A-G]#?)(\d)(?::([\d.]+))?$/.exec(note)!
    // A4 är 440 Hz.
    const steps = SEMITONES[name!]! - 9 + (Number(octave) - 4) * 12
    return { frequency: 440 * 2 ** (steps / 12), beats: Number(beats ?? 1) }
  })
}

// Låg volym, och ännu lägre medan någon talar.
const VOLUME = 0.035
const DUCKED = 0.2
const talking = new Set<EventTarget>()
const duckListeners = new Set<() => void>()

// Talar någon annan än `own` just nu? Ett skämt klipper aldrig av någon, det hoppas hellre över.
export const someoneTalking = (...own: EventTarget[]) => [...talking].some(clip => !own.includes(clip))
export function onTalk(listener: () => void) {
  duckListeners.add(listener)
  return () => { duckListeners.delete(listener) }
}

// Anropas för varje talklipp. Musiken är sänkt så länge minst ett klipp hörs. En sak i taget (#1132): när ett klipp
// börjar höras tystnar de andra. Ett skämt (`aside`) klipper aldrig av någon (#1138).
export function duckWhile(clip: Partial<EventTarget>, aside = false) {
  if (!clip.addEventListener) return
  const target = clip as EventTarget
  const set = (on: boolean) => () => {
    if (on) talking.add(target)
    else talking.delete(target)
    duckListeners.forEach(listener => listener())
  }
  target.addEventListener('playing', () => {
    if (!aside) for (const other of [...talking]) if (other !== target) (other as Partial<HTMLMediaElement>).pause?.()
    set(true)()
  })
  for (const event of ['pause', 'ended', 'error']) target.addEventListener(event, set(false))
}

type Options = { context?: () => AudioContext, target?: EventTarget, activated?: boolean }

export function startJulmusik({
  context = () => new AudioContext(),
  target = document,
  activated = typeof navigator !== 'undefined' && !!navigator.userActivation?.hasBeenActive
}: Options = {}) {
  let audio: AudioContext | undefined
  let master: GainNode | undefined
  let timer: ReturnType<typeof setInterval> | undefined
  let tapped = activated
  let tune = 0
  let notes = parseTune(TUNES[0]!.notes)
  let index = 0
  let next = 0

  const duck = () => master?.gain.setTargetAtTime(talking.size ? DUCKED : 1, audio!.currentTime, talking.size ? 0.1 : 0.6)

  function play(frequency: number, at: number, seconds: number) {
    // Speldosans klang: en mjuk grundton och en svag överton som klingar av.
    for (const [partial, peak, length] of [[1, VOLUME, seconds + 0.6], [3, VOLUME / 6, seconds / 2 + 0.2]] as const) {
      const tone = audio!.createOscillator()
      const volume = audio!.createGain()
      tone.frequency.setValueAtTime(frequency * partial, at)
      volume.gain.setValueAtTime(0.0001, at)
      volume.gain.linearRampToValueAtTime(peak, at + 0.015)
      volume.gain.exponentialRampToValueAtTime(0.0001, at + length)
      tone.connect(volume).connect(master!)
      tone.start(at)
      tone.stop(at + length)
    }
  }

  // Tonerna läggs ut en sekund i förväg, så att musiken inte hackar när webbläsaren har mycket att göra.
  function schedule() {
    while (next < audio!.currentTime + 1) {
      const note = notes[index]!
      const seconds = note.beats * 60 / TUNES[tune]!.bpm
      play(note.frequency, Math.max(next, audio!.currentTime), seconds)
      next += seconds
      if (++index < notes.length) continue
      // Nästa melodi efter en kort paus.
      tune = (tune + 1) % TUNES.length
      notes = parseTune(TUNES[tune]!.notes)
      index = 0
      next += 2
    }
  }

  function begin() {
    if (!tapped || isMuted()) return
    try {
      audio ??= context()
      void audio.resume().catch(() => {})
      if (timer !== undefined) return
      master = audio.createGain()
      master.connect(audio.destination)
      duck()
      next = audio.currentTime + 0.1
      schedule()
      timer = setInterval(schedule, 200)
    } catch {
      // Utan ljudstöd går spelet lika bra.
    }
  }

  // Att koppla bort huvudvolymen tystar även de toner som redan är utlagda.
  function silence() {
    clearInterval(timer)
    timer = undefined
    try {
      master?.disconnect()
    } catch {
      // Ljudknappen ska alltid byta läge, även när ljudmotorn inte svarar.
    }
    master = undefined
  }

  const tap = () => { tapped = true; begin() }
  // click kommer efter knappens egen hantering, så ett första tryck på ljudknappen hinner stänga av innan något spelas.
  target.addEventListener('click', tap)
  target.addEventListener('keydown', tap)
  const offMute = onMuteChange(() => { if (isMuted()) silence(); else begin() })
  duckListeners.add(duck)
  begin()

  return () => {
    target.removeEventListener('click', tap)
    target.removeEventListener('keydown', tap)
    offMute()
    duckListeners.delete(duck)
    silence()
    void audio?.close().catch(() => {})
  }
}
