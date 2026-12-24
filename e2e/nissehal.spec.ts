import { test, expect, chromium, type Page } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { nisseIds, viewBoxFor, outlineFor, outlineContains } from '../web/src/elfHole.js'
import { joinGame, takePhoto } from './intro.js'

// Fiktiv, enfärgad testbild (ingen riktig person): magenta låtsaskamera-film i YUV4MPEG2, en bildruta.
// Kameran är enda vägen till en egen bild (#559), så Chromiums låtsaskamera matar magenta i stället för en fil.
// Magenta (255, 0, 255) i BT.601: Y 105, U 212, V 234.
function magentaFilm(width: number, height: number) {
  const header = `YUV4MPEG2 W${width} H${height} F30:1 Ip A1:1 C420jpeg\n`
  const luma = Buffer.alloc(width * height, 105)
  const chroma = (plane: number) => Buffer.alloc((width / 2) * (height / 2), plane)
  return Buffer.concat([Buffer.from(header), Buffer.from('FRAME\n'), luma, chroma(212), chroma(234)])
}

function filmFor(width: number, height: number) {
  mkdirSync(resolve('test-results'), { recursive: true })
  const path = resolve('test-results', `magenta-${width}x${height}.y4m`)
  writeFileSync(path, magentaFilm(width, height))
  return path
}

async function openEditor(tv: Page, phone: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  await joinGame(phone, url!)
  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
}

// Letar upp magentafärgade pixlar (fotot) i en skärmdump av nissen och rapporterar var de ligger i porträttets koordinater.
async function photoPixels(page: Page, selector: string, portraitBox: { width: number }) {
  const box = await page.locator(selector).boundingBox()
  const shot = (await page.locator(selector).screenshot()).toString('base64')
  return page.evaluate(async ({ shot, box, portraitBox }) => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + shot
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width; canvas.height = image.height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(image, 0, 0)
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    const k = portraitBox.width / box!.width
    const points: { x: number, y: number }[] = []
    for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
      const i = 4 * (y * canvas.width + x)
      if (data[i] > 200 && data[i + 1] < 90 && data[i + 2] > 200) points.push({ x: (x + .5) * k, y: (y + .5) * k })
    }
    return points
  }, { shot, box, portraitBox })
}

test.describe('fotot syns bara genom nissens hål', () => {
  for (const [name, w, h] of [['bred bild', 240, 40], ['hög bild', 240, 320]] as const) {
    test(name + ': ingen fotopixel utanför hålet, och hålet är fyllt', async ({ page: tv }) => {
      // Egen Chromium för låtsaskameran, eftersom kameraflaggorna bara går att sätta vid start.
      const camera = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH,
        args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-video-capture=${filmFor(w, h)}`]
      })
      const phone = await camera.newPage({ viewport: { width: 360, height: 800 } })
      await openEditor(tv, phone)
      await takePhoto(phone)
      await expect(phone.locator('.photo-stage image[href^="data:"]')).toHaveCount(1)
      const id = await phone.locator('.photo-stage svg').getAttribute('data-nisse')
      const outline = outlineFor(id!)
      const portraitBox = viewBoxFor(id!, 'face')
      const pixels = await photoPixels(phone, '.photo-stage svg', portraitBox)
      expect(pixels.length).toBeGreaterThan(200)
      const slack = 8 // kantutjämning (bilden är 600 px bred)
      const near = [[0, 0], [slack, 0], [-slack, 0], [0, slack], [0, -slack], [slack, slack], [-slack, -slack], [slack, -slack], [-slack, slack]]
      const outside = pixels.filter(p => !near.some(([dx, dy]) => outlineContains(outline, p.x + dx, p.y + dy)))
      expect({ id, n: outside.length, sample: outside.slice(0, 3) }).toEqual({ id, n: 0, sample: [] })
      // Hålet är fyllt: ytan av fotopixlar är nästan lika stor som hålet.
      const holeArea = Math.abs(outline.reduce((sum, [x, y], i) => sum + outline.at(i - 1)![0] * y - x * outline.at(i - 1)![1], 0)) / 2
      const k = portraitBox.width / (await phone.locator('.photo-stage svg').boundingBox())!.width
      const photoArea = pixels.length * k * k
      expect(photoArea).toBeGreaterThan(holeArea * 0.7) // hår täcker delar av konturen
      await camera.close()
    })
  }
})

// Ägaren 2026-12-24 (#687): det genomskinliga ansiktet följer varje nisses kontur och ryms i den, så att fotot syns överallt i hålet.
test('varje nisses genomskinliga ansikte ryms i konturen', async ({ page }) => {
  await page.goto('/')
  for (const id of nisseIds.slice(0, 27)) {
    const clear = await page.evaluate(async url => {
      const image = new Image()
      image.src = url
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width; canvas.height = image.height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(image, 0, 0)
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      const points: [number, number][] = []
      // Ansiktets kärna; utanför den ligger hår och glipor mot bakgrunden.
      for (let y = 280; y < 480; y += 2) for (let x = 220; x < 365; x += 2) {
        if (((x - 292) / 70) ** 2 + ((y - 385) / 88) ** 2 <= 1 && data[4 * (y * canvas.width + x) + 3] < 128) points.push([x, y])
      }
      return points
    }, `/nissar/${id}.webp`)
    expect(clear.length).toBeGreaterThan(3500)
    expect({ id, outside: clear.filter(([x, y]) => !outlineContains(outlineFor(id), x, y)).slice(0, 3) }).toEqual({ id, outside: [] })
  }
})
