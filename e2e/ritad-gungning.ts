import type { Page } from '@playwright/test'

// Kameran är en ritad nisse, aldrig en riktig kamerabild. Den står i bild redan från början.
export type Gung = 'still' | 'arms' | 'skate'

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
      // Nära: bara huvud och axlar, och kroppen går ut i nederkanten. Ett skär är armen ut och tyngden åt samma sida.
      const beat = w.pose === 'skate' ? Math.floor(Date.now() / 450) % 4 : 1
      const way = beat === 0 ? 1 : beat === 2 ? -1 : 0
      const x = 320 + way * 40
      box('#7a1f1f', x - 70, 60, 140, 170)
      box('#1f5c33', x - 150, 230, 300, 250)
      if (way) box('#1f5c33', way > 0 ? x + 150 : x - 290, 150, 140, 40)
      // Armarna ut åt båda hållen, för att strecken ska ställas in efter kroppen.
      if (w.pose === 'arms') { box('#1f5c33', 30, 250, 260, 40); box('#1f5c33', 350, 250, 260, 40) }
    }, 40)
    navigator.mediaDevices.getUserMedia = async () => canvas.captureStream(25)
  })
}

export const gung = (page: Page, pose: Gung) => page.evaluate(value => { (window as unknown as { pose: Gung }).pose = value }, pose)
