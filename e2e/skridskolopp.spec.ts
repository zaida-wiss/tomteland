import { test, expect, type Page } from '@playwright/test'
import type { GameView } from '@tomteland/shared'
import { expectPlayers, violations } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { joinGame, NISSENAMN } from './intro.js'
import { fyll } from './manga.js'
import { drawnSway } from './ritad-gungning.js'
import { expectFeetOnIce } from './fotter.js'

// #1107 och #1108: skridskoloppet. Mobilen styr här med knapparna bakom rullstolssymbolen (#1143), och TV:n visar loppet
// och berättaren.
test.use({ launchOptions: { executablePath: process.env.CHROMIUM_PATH, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } })
const shots = process.env.BILDER

test('loppet mot kyrkan: skären för framåt, en åker i snödrivan och först i mål vinner', async ({ browser, page: tv }) => {
  test.setTimeout(240000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.setViewportSize({ width: 1280, height: 720 })
  const played: string[] = []
  tv.on('request', request => { const clip = /\/audio\/(berattare-[\w-]+)\.mp3/.exec(request.url()); if (clip) played.push(clip[1]!) })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (let i = 1; i <= 2; i++) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 740 } })).newPage()
    // Kameran står på en stilla bild, så att bara knapparna styr här. Gungningen prövas i skridskolopp-kamera.
    await drawnSway(phone)
    await joinGame(phone, url!)
    await expectPlayers(tv, i)
    phones.push(phone)
  }
  // Åtta spelare utan webbläsare. Under sex åker man ensam, så tio ger två heat om fem. I det första lutar en kvar åt
  // vänster och de andra två står stilla.
  const sockets = await fyll(tv, Array.from({ length: 8 }, () => undefined), 2)
  const [drifter] = sockets
  const views: (GameView | undefined)[] = []
  for (const [i, socket] of sockets.entries()) socket.on('game', game => { views[i] = game })

  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()
  await tv.locator('.meny').getByRole('button', { name: /^Skridskolopp/ }).click()
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  const ready = async () => {
    for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
    for (const [i, socket] of sockets.entries()) socket.emit('ready', views[i]!.phase)
  }
  await ready()
  // #1159: alla ställer in mobilen samtidigt, också de som åker i andra heatet.
  await expect(tv.getByRole('heading', { name: 'Ställ in mobilerna' })).toBeVisible()
  for (const phone of phones) {
    await phone.getByRole('button', { name: 'Styr med knappar' }).click()
    await phone.getByRole('button', { name: 'Ja, styr med knappar' }).click()
  }
  await ready()

  await expect(tv.getByRole('list', { name: 'Banan' }).getByRole('listitem')).toHaveCount(5)
  await expect(tv.getByRole('heading', { name: 'Skridskolopp' })).toBeVisible()
  // Mot utlagd dev hämtas bilderna över nätet, så de får tid att komma fram (#1247).
  await expect.poll(() => tv.locator('img').evaluateAll(all => all.filter(i => !(i as HTMLImageElement).naturalWidth).length)).toBe(0)
  await expectNothingCut(tv, 'lopp nedräkning')
  await expectNothingCut(phones[0]!, 'lopp mobil')
  expect(await violations(tv)).toEqual([])
  expect(await violations(phones[0]!)).toEqual([])
  if (shots) await tv.screenshot({ path: shots + '/tv-start.png' })

  await expect(tv.locator('.skridsko-lage')).toContainText('s kvar', { timeout: 45000 })
  // #1190: med mindre rörelse passerar inget förbi. Annars står sidorna stilla tills den sista kvar kommer framåt.
  const sidorna = tv.locator('.skridsko-omgivning')
  await expect(sidorna).toBeHidden()
  // #1207: alla står på isen, på alla TV-storlekar.
  await expectFeetOnIce(tv)
  drifter!.emit('lean', 'left')
  await tv.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(sidorna).toBeVisible()
  const lage = () => sidorna.locator('img').evaluateAll(all => all.map(i => (i as HTMLElement).style.transform).join())
  const vilande = await lage()
  const lane = (seat: number) => tv.locator(`.skridsko-banor li[data-seat="${seat}"]`)
  const skated = Date.now()
  // Den första gungar oftare än den andra.
  const sway = async (phone: Page, every: number) => {
    for (let i = 0; Date.now() - skated < 45000 && !await phone.getByText('I mål!').isVisible() && !await tv.locator('.lopp-framme').isVisible(); i++) {
      await phone.getByRole('button', { name: i % 2 ? 'Höger' : 'Vänster', exact: true }).click({ timeout: 2000 }).catch(() => {})
      await phone.waitForTimeout(every)
    }
  }
  const skating = Promise.all([sway(phones[0]!, 300), sway(phones[1]!, 600)])
  await expect.poll(lage, { message: 'sidorna rör sig när någon åker' }).not.toBe(vilande)

  // Spelytan före skämtet: den får inte flytta sig en pixel när berättaren säger något (ägaren 2026-12-28).
  const yta = () => tv.evaluate(() => JSON.stringify([document.querySelector('.game > h2'), document.querySelector('.skridsko-banor')].map(e => e!.getBoundingClientRect())))
  const before = await yta()

  // Den som lutade kvar hamnar i snödrivan, och berättaren säger något om det i farten.
  await expect(lane(3)).toHaveAttribute('data-out', 'drift', { timeout: 15000 })
  // En liten textrad i kanten med namnet först. Ingen ruta, ingen ny vy, och det går inte att trycka på den.
  const line = tv.locator('.skamtrad')
  await expect(line).toHaveText(new RegExp('(' + NISSENAMN + '): '))
  await expect(tv.locator('.narration-caption')).toHaveCount(0)
  await expect(tv.locator('.tv > header')).toBeVisible()
  await expect(line).toHaveCSS('pointer-events', 'none')
  expect((await line.boundingBox())!.height).toBeLessThan(60)
  expect(await yta()).toBe(before)
  await expect.poll(() => played.find(clip => clip.startsWith('berattare-drivan-'))).toBeDefined()
  expect(played.some(clip => clip.startsWith('berattare-namn-'))).toBe(true)
  if (shots) await tv.screenshot({ path: shots + '/tv-snodrivan.png' })
  // Den som står stilla får ett tips på samma sätt, medan loppet går.
  await expect(line).toContainText('Ett litet tips!', { timeout: 25000 })
  expect(await yta()).toBe(before)
  if (shots) {
    await tv.screenshot({ path: shots + '/tv-tips.png' })
    await phones[0]!.screenshot({ path: shots + '/mobil-akning.png' })
  }
  await expect.poll(async () => Number(await lane(1).getAttribute('data-pos')), { timeout: 30000 }).toBeGreaterThan(60)
  expect(Number(await lane(1).getAttribute('data-pos'))).toBeGreaterThan(Number(await lane(2).getAttribute('data-pos')))
  await expectNothingCut(tv, 'lopp åkning')
  // Också när de är olika långt bort.
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await expectFeetOnIce(tv)
  await tv.emulateMedia({ reducedMotion: 'no-preference' })
  if (shots) await tv.screenshot({ path: shots + '/tv-akning.png' })
  await skating

  // Ingen åker ut längre (#1399), så de utan webbläsare skär sig i mål i stället för att vänta in tidsgränsen på 2,5 minuter.
  let side: 'left' | 'right' = 'left'
  const inMal = setInterval(() => {
    side = side === 'left' ? 'right' : 'left'
    for (const socket of sockets) socket.emit('lean', side, undefined, true)
  }, 400)
  // Nästa heat börjar utan ny uppställning.
  await expect(tv.locator('.skridsko-lage')).toContainText('Heat 2 av 2', { timeout: 90000 })
  await expect(tv.locator('.skridsko-lage')).toContainText('s kvar', { timeout: 20000 })
  // En tappar anslutningen och väntas inte in.
  sockets.at(-1)!.disconnect()
  await expect(tv.locator('.lopp-framme .resultattabell')).toBeVisible({ timeout: 60000 })
  clearInterval(inMal)
  await expect(tv.locator('.lopp-framme')).toContainText('Nådde inte målet')
  await expectNothingCut(tv, 'lopp resultat')
  if (shots) await tv.screenshot({ path: shots + '/tv-resultat.png' })
  for (const phone of phones) await phone.close()
  for (const socket of sockets) socket.disconnect()
})
