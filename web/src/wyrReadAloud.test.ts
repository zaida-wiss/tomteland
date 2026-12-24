import { describe, expect, test } from 'vitest'
import { playSequence, readAloudClips } from './wyrReadAloud'

// Testgräns: uppläsningen av Would you rather på telefonen.
// readAloudClips(fråga, ordning) ger klippen i den ordning rutorna visas: frågan först, sedan svaren vänster till höger
// och uppifrån ned. playSequence(klipp, ...) spelar klippen i följd, avbryts med stop() och rapporterar varje steg.

type Fake = { src: string, volume: number, onended: (() => void) | null, paused: boolean, play(): Promise<void>, pause(): void }

function fakes(failAt?: number) {
  const made: Fake[] = []
  const create = (src: string) => {
    const audio: Fake = {
      src, volume: 1, onended: null, paused: false,
      play() {
        if (made.length - 1 === failAt) return Promise.reject(new Error('nej'))
        return Promise.resolve()
      },
      pause() { audio.paused = true }
    }
    made.push(audio)
    return audio
  }
  return { made, create }
}

const flush = () => new Promise(resolve => setTimeout(resolve, 0))

describe('readAloudClips', () => {
  test('ger frågan och svaren i den ordning rutorna visas på telefonen', () => {
    expect(readAloudClips('1A', [3, 0, 4, 1, 2])).toEqual([
      'wyr-fraga-1A', 'wyr-svar-1A-3', 'wyr-svar-1A-0', 'wyr-svar-1A-4', 'wyr-svar-1A-1', 'wyr-svar-1A-2'
    ])
  })

  test('två olika rutordningar ger olika följder med samma klipp', () => {
    const first = readAloudClips('2C', [0, 1, 2, 3, 4])
    const second = readAloudClips('2C', [4, 2, 0, 3, 1])
    expect(first.slice(1)).toEqual(['wyr-svar-2C-0', 'wyr-svar-2C-1', 'wyr-svar-2C-2', 'wyr-svar-2C-3', 'wyr-svar-2C-4'])
    expect(second.slice(1)).toEqual(['wyr-svar-2C-4', 'wyr-svar-2C-2', 'wyr-svar-2C-0', 'wyr-svar-2C-3', 'wyr-svar-2C-1'])
    expect(new Set(second)).toEqual(new Set(first))
  })
})

describe('playSequence', () => {
  test('spelar klippen i följd och rapporterar varje steg och att allt är klart', async () => {
    const { made, create } = fakes()
    const steps: number[] = []
    const ends: string[] = []
    playSequence(['a', 'b', 'c'], { create, onStep: i => steps.push(i), onEnd: r => ends.push(r) })
    await flush()
    expect(made.map(m => m.src)).toEqual(['/audio/a.mp3'])
    for (const audio of made) {
      audio.onended?.()
      await flush()
    }
    expect(made.map(m => m.src)).toEqual(['/audio/a.mp3', '/audio/b.mp3', '/audio/c.mp3'])
    expect(steps).toEqual([0, 1, 2])
    expect(ends).toEqual(['done'])
  })

  test('stop avbryter direkt, spelar inget mer och rapporterar det', async () => {
    const { made, create } = fakes()
    const ends: string[] = []
    const stop = playSequence(['a', 'b'], { create, onStep: () => {}, onEnd: r => ends.push(r) })
    await flush()
    stop()
    expect(made[0].paused).toBe(true)
    made[0].onended?.()
    await flush()
    expect(made).toHaveLength(1)
    expect(ends).toEqual(['stopped'])
  })

  test('ett klipp som inte kan spelas stoppar följden och rapporterar fel', async () => {
    const { made, create } = fakes(0)
    const ends: string[] = []
    playSequence(['a', 'b'], { create, onStep: () => {}, onEnd: r => ends.push(r) })
    await flush()
    expect(made).toHaveLength(1)
    expect(ends).toEqual(['failed'])
  })
})
