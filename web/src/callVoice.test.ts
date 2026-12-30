import { describe, expect, test } from 'vitest'
import { createCallVoice, type CallSound } from './callVoice'

// Testgräns (#1224): rösten i ett telefonsamtal. Ett och samma ljudelement, så att iPhone tillåter att det spelar
// vidare och om igen efter trycket på gröna luren. Under uppspelningen ber sidan om samtalsläge (luren i örat),
// utan att fråga om mikrofonen, och lämnar det efteråt.
function setup(fail = false) {
  const log: string[] = []
  const session = { type: 'auto' }
  const states: CallSound[] = []
  let made = 0
  const audio = {
    src: '', volume: 1, ended: false, paused: true,
    onended: null as (() => void) | null, onpause: null as (() => void) | null,
    play() {
      audio.paused = false
      audio.ended = false
      log.push(`${audio.src} ${session.type}`)
      return fail ? Promise.reject(new Error('nej')) : Promise.resolve()
    },
    pause() { audio.paused = true }
  }
  const voice = createCallVoice({ create: () => { made++; return audio }, session: () => session, onChange: state => states.push(state) })
  const finish = () => { audio.ended = true; audio.paused = true; audio.onended?.() }
  return { voice, audio, log, session, states, finish, made: () => made }
}

describe('samtalsrösten', () => {
  test('spelar direkt, i samtalsläge, och lämnar samtalsläget när klippen är slut', () => {
    const s = setup()
    s.voice.play(['samtal-lyft', 'anonymt-tips-prov-1'])
    // Synkront: trycket på gröna luren är det som tillåter ljudet.
    expect(s.log).toEqual(['/audio/samtal-lyft.mp3 play-and-record'])
    expect(s.states.at(-1)).toEqual({ playing: true, failed: false })
    s.finish()
    expect(s.log.at(-1)).toBe('/audio/anonymt-tips-prov-1.mp3 play-and-record')
    s.finish()
    expect(s.session.type).toBe('auto')
    expect(s.states.at(-1)).toEqual({ playing: false, failed: false })
  })

  test('kan höras hur många gånger som helst med samma ljudelement', () => {
    const s = setup()
    for (let turn = 0; turn < 4; turn++) {
      s.voice.play(['anonymt-tips-prov-1'])
      s.finish()
    }
    expect(s.log).toHaveLength(4)
    expect(s.made()).toBe(1)
  })

  test('ett klipp som läggs till väntar på det som spelas, annars börjar det direkt', () => {
    const s = setup()
    s.voice.play(['samtal-hej-N05'])
    s.voice.add(['samtal-provledtrad'])
    expect(s.log).toHaveLength(1)
    s.finish()
    expect(s.log.at(-1)).toContain('samtal-provledtrad')
    s.finish()
    s.voice.add(['samtal-provledtrad'])
    expect(s.log).toHaveLength(3)
  })

  test('stoppa tystar och lämnar samtalsläget, utan fler klipp', () => {
    const s = setup()
    s.voice.play(['samtal-lyft', 'anonymt-tips-prov-1'])
    s.voice.stop()
    expect(s.audio.paused).toBe(true)
    expect(s.session.type).toBe('auto')
    s.finish()
    expect(s.log).toHaveLength(1)
    expect(s.states.at(-1)).toEqual({ playing: false, failed: false })
  })

  test('tystas klippet utifrån slutar rösten', () => {
    const s = setup()
    s.voice.play(['anonymt-tips-prov-1'])
    s.audio.pause()
    s.audio.onpause?.()
    expect(s.states.at(-1)).toEqual({ playing: false, failed: false })
    expect(s.session.type).toBe('auto')
  })

  test('säger till när ljudet inte går att spela', async () => {
    const s = setup(true)
    s.voice.play(['anonymt-tips-prov-1'])
    await Promise.resolve()
    await Promise.resolve()
    expect(s.states.at(-1)).toEqual({ playing: false, failed: true })
    expect(s.session.type).toBe('auto')
  })

  // Ett avbrutet play() avvisas i webbläsaren. Det är inget fel när samma klipp redan har börjat om.
  test('ett avbrutet klipp räknas inte som fel när rösten börjar om', async () => {
    const s = setup()
    const rejects: (() => void)[] = []
    const play = s.audio.play
    s.audio.play = () => { void play(); return new Promise<void>((_, reject) => rejects.push(() => reject(new Error('avbruten')))) }
    s.voice.play(['samtal-lyft'])
    s.voice.play(['samtal-lyft'])
    rejects[0]!()
    await Promise.resolve()
    await Promise.resolve()
    expect(s.states.at(-1)).toEqual({ playing: true, failed: false })
  })

  test('fungerar utan samtalsläge, som på Android', () => {
    const s = setup()
    const voice = createCallVoice({ create: () => s.audio, session: () => undefined, onChange: () => {} })
    voice.play(['anonymt-tips-prov-1'])
    expect(s.log).toEqual(['/audio/anonymt-tips-prov-1.mp3 auto'])
  })
})
