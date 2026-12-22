import { test, expect, type Page } from '@playwright/test'
import { skipJoinSteps } from './intro.js'
import { deflateSync } from 'node:zlib'
import { holeFor, viewBoxFor, holeContains } from '../web/src/elfHole.js'

// Fiktiv, enfärgad testbild (ingen riktig person): rektangulär PNG i magenta.
function solidPng(width: number, height: number) {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
  const crc = (buf: Buffer) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data])
    const out = Buffer.alloc(body.length + 8)
    out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4)
    return out
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 2
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: width }, () => [255, 0, 255]).flat())])
  const raw = Buffer.concat(Array.from({ length: height }, () => row))
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

async function openEditor(tv: Page, phone: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  await phone.goto(url!)
  await skipJoinSteps(phone)
  await phone.getByRole('button', { name: /Egen bild/ }).click()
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
  for (const [name, w, h] of [['bred bild', 120, 20], ['hög bild', 20, 120]] as const) {
    test(name + ': ingen fotopixel utanför hålet, och hålet är fyllt', async ({ browser, page: tv }) => {
      const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
      await openEditor(tv, phone)
      await phone.getByLabel('Välj bild').setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: solidPng(w, h) })
      await expect(phone.locator('.photo-stage image[href^="data:"]')).toHaveCount(1)
      const id = await phone.locator('.photo-stage svg').getAttribute('data-nisse')
      const hole = holeFor(id!)
      const portraitBox = viewBoxFor(id!, 'face')
      const pixels = await photoPixels(phone, '.photo-stage svg', portraitBox)
      expect(pixels.length).toBeGreaterThan(200)
      const slack = 8 // kantutjämning (bilden är 600 px bred)
      const outside = pixels.filter(p => !holeContains({ ...hole, rx: hole.rx + slack, ry: hole.ry + slack }, p.x, p.y))
      expect({ id, n: outside.length, sample: outside.slice(0, 3) }).toEqual({ id, n: 0, sample: [] })
      // Hålet är fyllt: ytan av fotopixlar är nästan lika stor som hålet.
      const holeArea = Math.PI * hole.rx * hole.ry
      const k = portraitBox.width / (await phone.locator('.photo-stage svg').boundingBox())!.width
      const photoArea = pixels.length * k * k
      expect(photoArea).toBeGreaterThan(holeArea * 0.7) // vissa målade hål är inte perfekta ellipser
      await phone.close()
    })
  }
})
