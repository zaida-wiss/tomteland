import type { Page } from '@playwright/test'

// Kameran är en ritad nisse, aldrig en riktig kamerabild. Den står i bild redan från början.
export type Gung = 'still' | 'near' | 'sway'

export async function drawnSway(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { pose: Gung }
    w.pose = 'still'
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 480
    const paint = canvas.getContext('2d')!
    const box = (color: string, x: number, y: number, wide: number, tall: number) => { paint.fillStyle = color; paint.fillRect(x, y, wide, tall) }
    window.setInterval(() => {
      box('#c9bfae', 0, 0, 640, 480)
      // Nära: bara huvud och axlar, och kroppen går ut i nederkanten.
      const x = 320 + (w.pose === 'sway' ? 60 * Math.sin(Date.now() / 1200 * 2 * Math.PI) : 0)
      box('#7a1f1f', x - 90, 60, 180, 200)
      box('#1f5c33', x - 220, 260, 440, 220)
    }, 40)
    navigator.mediaDevices.getUserMedia = async () => canvas.captureStream(25)
  })
}

export const gung = (page: Page, pose: Gung) => page.evaluate(value => { (window as unknown as { pose: Gung }).pose = value }, pose)
