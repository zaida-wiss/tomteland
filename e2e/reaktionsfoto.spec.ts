import { test, expect, type Browser } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'
import { settle } from './settle.js'
import { fyll } from './manga.js'

// Reaktionsfoto (#529–#531): foton med låtsaskameran, fotona ett i taget på TV:n, sedan collage och röstning.
test.use({ launchOptions: {
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
} })

async function mobile(browser: Browser, url: string) {
  const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
  // Räknar hur ofta sidan ber om kameran, så att inget frågar innan spelaren har tryckt.
  await phone.addInitScript(() => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    const counted = window as unknown as { cameraAsked: number }
    counted.cameraAsked = 0
    navigator.mediaDevices.getUserMedia = options => { counted.cameraAsked++; return real(options) }
  })
  await joinGame(phone, url)
  return phone
}

test('en fras: ta bilder, se dem ett i taget, rösta vid collaget, och inget sparas', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(120000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const phones = []
  for (const count of [1, 2, 3]) {
    phones.push(await mobile(browser, url))
    await expectPlayers(tv, count)
  }
  const [first, second, third] = phones
  const asked = (phone: typeof first) => phone.evaluate(() => (window as unknown as { cameraAsked: number }).cameraAsked)
  // Första steget efter QR-koden öppnar kameran för den egna bilden. Det räknas inte här.
  const before = await asked(first)
  await jump(tv, 'reaction')

  const phrase = tv.getByTestId('fras')
  await expect(phrase).toBeVisible()
  await expect(tv.getByRole('timer', { name: 'Nedräkning' })).toBeVisible()
  const start = first.getByRole('button', { name: 'Starta kameran' })
  await expect(start).toBeVisible()
  expect(await asked(first)).toBe(before)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await expectNothingCut(tv, 'TV nedräkning')
  await expectNothingCut(first, 'mobil före kameran')
  await expectMobileFit(first)

  await start.click()
  const shoot = first.getByRole('button', { name: 'Ta bilden' })
  await expect(shoot).toBeEnabled({ timeout: 15000 })
  await expect(tv.getByRole('button', { name: 'Pausa spelet' })).toHaveCount(0)

  // Zoomen: två symboler och tangentbordet, medan kameran är igång.
  const film = first.locator('.reaktion canvas')
  const size = () => film.getAttribute('data-zoom')
  const full = await size()
  await first.getByRole('button', { name: 'Zooma ut' }).click()
  await expect.poll(size).not.toBe(full)
  await first.getByRole('button', { name: 'Zooma in' }).click()
  await expect.poll(size).toBe(full)
  await first.locator('.reaktion-kamera').press('-')
  await expect.poll(size).not.toBe(full)

  // #833: förhandsvisningen är större, så att bilden går att se på mobil.
  const frame = await first.locator('.reaktion-kamera').boundingBox()
  expect(frame!.width).toBeGreaterThanOrEqual(170)

  // Den tagna bilden tar kamerabildens plats. Varje bild blir en miniatyr i en rad under kameran.
  const taken = first.locator('.reaktion-kamera img')
  const pictures = first.getByRole('group', { name: 'Dina bilder' }).getByRole('button')
  await shoot.click()
  await expect(taken).toHaveCount(1)
  await expect(first.locator('.reaktion-kamera canvas')).toHaveCount(0)
  await expect(pictures).toHaveCount(1)
  await expect(pictures.nth(0)).toHaveAttribute('aria-pressed', 'true')
  // Samma ruta före och efter: bilden fyller kamerans plats.
  const spot = await taken.boundingBox()
  const after = await first.locator('.reaktion-kamera').boundingBox()
  expect(spot!.width).toBeCloseTo(after!.width, 0)
  expect(spot!.height).toBeCloseTo(after!.height, 0)
  expect(spot!.x - after!.x).toBeCloseTo(0, 0)
  expect(spot!.y - after!.y).toBeCloseTo(0, 0)
  expect(frame!.width).toBeCloseTo(after!.width, 0)

  // Omtag: kameran visas igen och nästa bild läggs till i raden.
  await first.getByRole('button', { name: 'Ta om bilden' }).click()
  await expect(taken).toHaveCount(0)
  await expect(film).toBeVisible()
  await shoot.click()
  await expect(pictures).toHaveCount(2)
  await expect(pictures.nth(1)).toHaveAttribute('aria-pressed', 'true')
  // Trycker man på en miniatyr visas den stort, och den är den som skickas.
  await pictures.nth(0).click()
  await expect(pictures.nth(0)).toHaveAttribute('aria-pressed', 'true')
  await expect(taken).toHaveAttribute('src', (await pictures.nth(0).locator('img').getAttribute('src'))!)
  expect(await violations(first)).toEqual([])
  await expectNothingCut(first, 'mobil kameran')
  await expectMobileFit(first)
  await first.getByRole('button', { name: 'Skicka', exact: true }).click()
  await expect(first.getByText('Ditt svar är inskickat')).toBeVisible()
  await expect(first.locator('.reaktion video, .reaktion img')).toHaveCount(0)

  // Den andra tar en bild men trycker aldrig på Skicka. Den tredje gör ingenting.
  await second.getByRole('button', { name: 'Starta kameran' }).click()
  await second.getByRole('button', { name: 'Ta bilden' }).click()

  const photo = tv.getByRole('img', { name: /reaktion/ })
  await expect(photo).toHaveCount(1, { timeout: 45000 })
  await expect(second.locator('.reaktion video, .reaktion img')).toHaveCount(0)
  await expect(third.locator('.reaktion video')).toHaveCount(0)
  const one = await photo.getAttribute('alt')
  expect(await violations(tv)).toEqual([])
  await expectNothingCut(tv, 'TV foto')
  await expect.poll(() => photo.getAttribute('alt'), { timeout: 4000 }).not.toBe(one)
  // #530, #531: collaget med båda bilderna ligger framme medan alla röstar, även den som saknar bild.
  await expect(tv.getByText('Rösta på mobilen.')).toBeVisible({ timeout: 15000 })
  await expect(tv.locator('.collage figure')).toHaveCount(2)
  await expect(tv.locator('.collage figcaption')).toHaveCount(2)
  expect(await violations(tv)).toEqual([])
  await expectNothingCut(tv, 'TV collage')
  const ballot = (phone: typeof first) => phone.getByRole('group', { name: 'Rösta på en spelare' }).getByRole('button')
  // Man kan inte rösta på sig själv, och mobilen visar inga foton.
  await expect(ballot(first)).toHaveCount(1)
  await expect(ballot(third)).toHaveCount(2)
  await expect(first.locator('.reaktion img')).toHaveCount(0)
  expect(await violations(first)).toEqual([])
  await expectNothingCut(first, 'mobil röstlista')
  await expectMobileFit(first)
  await ballot(first).click()
  await expect(first.getByText('Ditt svar är inskickat')).toBeVisible()
  await ballot(second).click()
  await ballot(third).first().click()
  // Alla anslutna har röstat, så nästa omgång börjar direkt, och fotona är borta.
  await expect(tv.getByText('Omgång 2 av 6')).toBeVisible({ timeout: 6000 })
  await expect(tv.getByRole('timer', { name: 'Nedräkning' })).toBeVisible()
  await expect(tv.locator('img[src^="data:"]')).toHaveCount(0)
  // Berättaren kan hoppa över resten av minispelet, och går sedan vidare.
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await expect(tv.getByText('Klart!')).toBeVisible()
  await expect(tv.getByRole('button', { name: 'Hoppa vidare' })).toBeVisible()
  for (const screen of [tv, first, second]) {
    expect(await screen.evaluate(() => Object.values(localStorage).join() + Object.values(sessionStorage).join())).not.toContain('data:image/jpeg')
  }
  for (const phone of phones) await phone.close()
})

// #531: med 30 foton får alla plats på TV:n, och röstlistan med 29 namn går att använda på en liten mobil.
test('30 foton: collaget ryms på TV:n och röstlistan på mobilen', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(240000)
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const phone = await mobile(browser, url)
  await expectPlayers(tv, 1)
  const players = await fyll(tv, Array.from({ length: 29 }, () => undefined), 1)
  await jump(tv, 'reaction')
  const photo = await tv.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 60
    canvas.height = 80
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#9cc3e6'
    ctx.fillRect(0, 0, 60, 80)
    ctx.fillStyle = '#f2c29b'
    ctx.arc(30, 40, 18, 0, 7)
    ctx.fill()
    return canvas.toDataURL('image/jpeg')
  })
  // Servern tar emot foton först när nedräkningen på 10 sekunder är slut.
  await tv.waitForTimeout(11000)
  for (const player of players) expect(await player.emitWithAck('reactionPhoto', photo)).toBe(true)

  // 40 sekunder för bilder och sedan 2 sekunder per foto.
  await expect(tv.locator('.collage figure')).toHaveCount(29, { timeout: 120000 })
  // Fotona rullar fram ett efter ett i flera sekunder.
  await settle(tv)
  await expectNothingCut(tv, 'TV collage 30')
  // Varje ram ligger helt på skärmen.
  for (const box of await tv.locator('.collage figure').evaluateAll(all => all.map(f => f.getBoundingClientRect().toJSON()))) {
    expect(box.left).toBeGreaterThanOrEqual(0)
    expect(box.right).toBeLessThanOrEqual(1280)
    expect(box.top).toBeGreaterThanOrEqual(0)
    expect(box.bottom).toBeLessThanOrEqual(720)
  }
  expect(await violations(tv)).toEqual([])

  const ballot = phone.getByRole('group', { name: 'Rösta på en spelare' }).getByRole('button')
  await expect(ballot).toHaveCount(29)
  expect(await violations(phone)).toEqual([])
  // Listan får rulla, men sidan ska stå stilla och sista namnet ska gå att nå.
  expect(await phone.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([320, 568])
  await ballot.last().scrollIntoViewIfNeeded()
  await expect(ballot.last()).toBeInViewport()
  await ballot.last().click()
  await expect(phone.getByText('Ditt svar är inskickat')).toBeVisible()
  for (const player of players) player.disconnect()
  await phone.close()
})
