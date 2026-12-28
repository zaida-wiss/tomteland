import { test, expect, type Page } from '@playwright/test'
import { violations } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'

// #1057: guiden i kamerabilden. Kameran är en ritad bild av ett rum och en nisse, aldrig en riktig kamerabild.
type Pose = 'empty' | 'near' | 'far' | 'side' | 'upper' | 'fits'

async function drawnCamera(page: Page, width: number, height: number) {
  await page.addInitScript(([width, height]) => {
    const w = window as unknown as { pose: Pose, zoom?: unknown }
    w.pose = 'empty'
    const canvas = document.createElement('canvas')
    canvas.width = width!
    canvas.height = height!
    const paint = canvas.getContext('2d')!
    const box = (color: string, x: number, y: number, wide: number, tall: number) => {
      paint.fillStyle = color
      paint.fillRect(x * height!, y * height!, wide * height!, tall * height!)
    }
    // Mått i andelar av bildhöjden: mitten i sidled, huvudets topp och kroppens höjd.
    const figure = (x: number, top: number, tall: number) => {
      box('#7a1f1f', x - tall * .07, top, tall * .14, tall * .18)
      box('#1f5c33', x - tall * .13, top + tall * .18, tall * .26, tall * .42)
      box('#22242c', x - tall * .11, top + tall * .6, tall * .08, tall * .4)
      box('#22242c', x + tall * .03, top + tall * .6, tall * .08, tall * .4)
    }
    window.setInterval(() => {
      const middle = width! / height! / 2
      box('#c9bfae', 0, 0, width! / height!, 1)
      box('#8d7b62', 0, .9, width! / height!, .1)
      if (w.pose === 'near') figure(middle, .4, 3.5)
      if (w.pose === 'upper') figure(middle, .3, 1.6)
      if (w.pose === 'far') figure(middle, .45, .35)
      if (w.pose === 'side') figure(middle * .35, .15, .7)
      if (w.pose === 'fits') figure(middle, .1, .8)
    }, 40)
    navigator.mediaDevices.getUserMedia = async () => {
      const stream = canvas.captureStream(25)
      const track = stream.getVideoTracks()[0]!
      track.getCapabilities = () => ({ zoom: { min: .5, max: 4 } }) as MediaTrackCapabilities
      track.applyConstraints = async constraints => { w.zoom = constraints }
      return stream
    }
  }, [width, height])
}

const pose = (page: Page, next: Pose) => page.evaluate(value => { (window as unknown as { pose: Pose }).pose = value }, next)

for (const [namn, width, height] of [['stående mobil', 480, 640], ['liggande datorkamera', 640, 480]] as const) {
  test(`guiden visar hur man ska stå, ${namn}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await drawnCamera(page, width, height)
    await page.goto('/?prova=skridskor')
    const status = page.getByRole('status')
    const guide = page.getByRole('img', { name: /^Guide/ })
    const bild = async (name: string) => { if (process.env.BILDER) await page.screenshot({ path: `${process.env.BILDER}/guide-${height > width ? 'mobil' : 'dator'}-${name}.png` }) }
    await expect(guide).toHaveAccessibleName('Guide: så här ska du stå')
    await expect(guide).not.toHaveAttribute('data-fits', 'true')
    // Guiden visar båda lägena.
    await expect(guide).toContainText('Hela kroppen')
    await expect(guide).toContainText('Bara överkroppen')
    // Den vidaste vinkeln väljs.
    await expect.poll(() => page.evaluate(() => (window as unknown as { zoom?: unknown }).zoom)).toEqual({ advanced: [{ zoom: .5 }] })

    await expect(status).toHaveText('Ställ dig i figuren.', { timeout: 12000 })
    await bild('tomt')
    for (const [next, text] of [['near', 'Backa.'], ['far', 'Gå närmare.'], ['side', 'Ställ dig i mitten.']] as const) {
      await pose(page, next)
      await expect(status).toHaveText(text)
      await expect(guide).not.toHaveAttribute('data-fits', 'true')
      await bild(next)
    }
    // Litet utrymme: bara överkroppen räcker, och läget sägs i klartext.
    await pose(page, 'upper')
    await expect(status).toHaveText('✓ Redo! Överkroppen räcker: luta, sträck upp, huka eller armarna ut.', { timeout: 10000 })
    await expect(guide).toHaveAttribute('data-mode', 'upper')
    await bild('overkropp')
    await pose(page, 'fits')
    await expect(status).toHaveText('Stå still.')
    await expect(status).toHaveText('✓ Redo! Hela kroppen syns.')
    await expect(guide).toHaveAccessibleName('Guide: du står rätt')
    await expect(guide).toHaveAttribute('data-fits', 'true')
    await expect(guide).toContainText('✓')
    await bild('redo')
    expect(await violations(page)).toEqual([])
    await expectNothingCut(page, 'guiden ' + namn)
  })
}
