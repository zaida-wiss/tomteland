import type { Page } from '@playwright/test'

// Låtsaljud för samtalen (#1224): skriver upp vilka klipp som spelas och i vilket ljudläge, och spelar klart direkt.
export async function fakeCallAudio(page: Page) {
  await page.addInitScript(() => {
    const played: string[] = []
    const session = { type: 'auto' }
    Object.defineProperty(navigator, 'audioSession', { configurable: true, value: session })
    Object.assign(window, { played, Audio: class {
      src = ''
      paused = true
      ended = false
      onended: (() => void) | null = null
      play() {
        this.paused = false
        this.ended = false
        played.push(`${this.src} ${session.type}`)
        setTimeout(() => { this.paused = this.ended = true; this.onended?.() }, 50)
        return Promise.resolve()
      }
      pause() { this.paused = true }
    } })
  })
}

export const playedClips = (page: Page) => page.evaluate(() => (window as unknown as { played: string[] }).played)
