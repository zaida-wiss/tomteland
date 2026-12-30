import { test, expect, type Page } from '@playwright/test'
import { expectPlayers, goOn, violations } from './helpers.js'
import { joinGame, pickNisse } from './intro.js'
import { cutText, expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { jump } from './hopp.js'
import { fyll } from './manga.js'
import { svagText } from './glas.js'

// Händelsen, auktionen och minispelets resultat är tre skärmar: bara en syns åt gången.
async function onlyShows(screen: Page, which: 'händelse' | 'auktion' | 'utfall' | 'resultat') {
  const parts = {
    händelse: screen.locator('.story'),
    auktion: screen.locator('.auktion'),
    utfall: screen.locator('.bokstavsgroten'),
    resultat: screen.locator('.resultat')
  }
  for (const [name, part] of Object.entries(parts)) {
    if (name !== which) await expect(part, `${which}: ${name}`).toHaveCount(0)
  }
}

// #946: vad som har hänt är en egen skärm efter Would you rather, och auktionen visar bara auktionen.
test('efter Would you rather läser berättaren vad som har hänt på en egen skärm, sedan kommer auktionen', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()

  // Först resultatlistan, för sig. Alla trycker Klar och TV:n visar vem som saknas (#760).
  await expect(tv.locator('.resultat tbody tr')).toHaveCount(2)
  await expect(tv.locator('.resultat-ansikte svg')).toHaveCount(2)
  for (const screen of [tv, ...phones]) await onlyShows(screen, 'resultat')
  await expect(tv.locator('.player-bar').getByRole('img', { name: 'Väntar på att bli klar' })).toHaveCount(2)
  await phones[0].getByRole('button', { name: 'Klar', exact: true }).click()
  await expect(tv.locator('.player-bar').getByRole('img', { name: 'Väntar på att bli klar' })).toHaveCount(1)
  await expectNothingCut(tv, 'TV resultatlista')
  await expectNothingCut(phones[1], 'mobil resultatlista')
  await expectMobileFit(phones[1])
  expect(await violations(tv), 'TV resultatlista').toEqual([])
  const spelade: string[] = []
  tv.on('request', request => { if (/\/audio\/.+\.mp3$/.test(request.url())) spelade.push(request.url()) })
  const clip = tv.waitForResponse(response => /\/audio\/berattare-larm-.+\.mp3$/.test(response.url()))
  await phones[1].getByRole('button', { name: 'Klar', exact: true }).click()

  const alarm = tv.locator('.story')
  await expect(alarm).toContainText('slår larm!')
  // #1122: händelsen är gul och stor. Vem som är klar syns bara i spelbrädet, inte som ett antal.
  const text = alarm.locator('strong')
  await expect(text).toHaveCSS('color', 'rgb(255, 217, 138)')
  expect(parseFloat(await text.evaluate(node => getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(28)
  await expect(tv.locator('main')).not.toContainText(/\d+ av \d+ klara/)
  // Händelsens bild fyller skärmen, utan ruta över, med texten i nedre delen. Mobilen visar samma bild, beskuren.
  for (const screen of [tv, ...phones]) {
    await expect(screen.locator('html')).toHaveAttribute('data-scene', /^handelse-(theft|disappearance|murder|kidnapping)$/)
    await expect(screen.locator('#root')).toHaveCSS('background-image', /\/handelser\/(theft|disappearance|murder|kidnapping)\.webp/)
    await expect(screen.locator('main > section').last()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  }
  expect((await text.boundingBox())!.y).toBeGreaterThan(720 * .6)
  expect(await svagText(tv), 'TV händelse, kontrast').toEqual([])
  expect(await svagText(phones[0]), 'mobil händelse, kontrast').toEqual([])
  await expect(tv.locator('.player-bar').getByRole('img', { name: 'Väntar på att bli klar' })).toHaveCount(2)
  await onlyShows(tv, 'händelse')
  expect((await clip).ok()).toBe(true)
  // Klippet, texten och bilden gäller samma bybo och händelse, och inget annat klipp spelas samtidigt.
  const reporter = (await alarm.innerText()).split(' ')[0]!.toLowerCase()
  const sort = (await tv.locator('html').getAttribute('data-scene'))!.replace('handelse-', '')
  expect(spelade.map(url => url.split('/').pop())).toEqual([`berattare-larm-${reporter}-${sort}.mp3`])
  await expect(tv.getByRole('button', { name: 'Hoppa vidare' })).toBeVisible()
  await expect(tv.getByRole('heading', { name: 'Nisseauktion' })).toHaveCount(0)
  // Texten står en gång, inte också i berättarens ruta.
  await expect(tv.locator('.narration-caption')).toHaveCount(0)
  for (const phone of phones) {
    await expect(phone.getByRole('button', { name: 'Klar', exact: true })).toBeVisible()
    await expect(phone.getByRole('button', { name: 'Nästa', exact: true })).toHaveCount(0)
    await expect(phone.locator('.game')).not.toContainText('slår larm')
    await onlyShows(phone, 'händelse')
  }
  expect(await violations(tv), 'TV händelse').toEqual([])
  expect(await violations(phones[0]), 'mobil händelse').toEqual([])
  await expectNothingCut(tv, 'TV händelse')
  await expectNothingCut(phones[0], 'mobil händelse')
  await expectMobileFit(phones[0])

  await phones[0].getByRole('button', { name: 'Klar', exact: true }).click()
  await expect(tv.locator('.player-bar').getByRole('img', { name: 'Klar', exact: true })).toHaveCount(1)
  await phones[1].getByRole('button', { name: 'Klar', exact: true }).click()
  await expect(tv.getByRole('heading', { name: 'Nisseauktion' })).toBeVisible()
  await expect(tv.getByText('slår larm')).toHaveCount(0)
  await expect(tv.locator('html')).not.toHaveAttribute('data-scene', /^handelse-/)
  // Berättaren säger bara vad sakerna på auktionen är (#1074).
  await expect(tv.locator('.narration-caption .transcript')).toHaveAttribute('aria-label', /^Nu är det auktion\./)
  for (const phone of phones) await expect(phone.getByRole('button', { name: 'Avstå' })).toBeVisible()
  await expectNothingCut(tv, 'TV auktion')
  for (const screen of [tv, ...phones]) await onlyShows(screen, 'auktion')

  // Efter ett minispel: utfallet, resultatlistan och auktionen, var för sig. Bokstavsgröten mitt i spelet nås bara med
  // utvecklingslägets hopp, så mot den driftsatta servern slutar testet här (#1247).
  if (process.env.TEST_DEV === '1') {
    for (const phone of phones) await phone.context().close()
    return
  }
  await jump(tv, 'letters')
  await expect(tv.getByRole('heading', { name: 'Bokstavsgröten' })).toBeVisible()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await expect(tv.locator('.bokstavsgroten')).toContainText('Klart!')
  await onlyShows(tv, 'utfall')
  await goOn(tv)
  await expect(tv.locator('.resultat tbody tr')).toHaveCount(2)
  for (const screen of [tv, ...phones]) await onlyShows(screen, 'resultat')
  await goOn(tv)
  await expect(tv.locator('.resultat')).toHaveCount(0)
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över väntetiden' }).click()
  await expect(tv.getByRole('heading', { name: 'Nisseauktion' })).toBeVisible()
  for (const screen of [tv, ...phones]) await onlyShows(screen, 'auktion')
  for (const phone of phones) await phone.context().close()
})

// #760: upp till 30 spelare ska rymmas i resultatlistan på TV:n, i lodräta kolumner.
for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
  test(`resultatlistan rymmer 30 ansikten på TV:n ${width}×${height}`, async ({ page: tv }) => {
    test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
    test.setTimeout(60000)
    await tv.setViewportSize({ width, height })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const spelare = await fyll(tv, Array.from({ length: 30 }, () => undefined))
    await jump(tv, 'letters')
    tv.once('dialog', dialog => void dialog.accept())
    await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
    await goOn(tv)
    const rows = tv.locator('.resultat tbody tr')
    await expect(rows).toHaveCount(30)
    // Spelarraden delar det längsta nissenamnet på 1280×720 redan i dag (#965). Allt annat ska rymmas helt.
    await expect.poll(async () => (await cutText(tv)).filter(cut => cut !== 'delat ord: Mjölkmustasch')).toEqual([])
    for (const row of await rows.all()) {
      const box = (await row.boundingBox())!
      expect(box.y + box.height).toBeLessThanOrEqual(height)
    }
    for (const socket of spelare) socket.disconnect()
  })
}

// Långa namn får inte skjuta listan utanför en liten mobil.
test('mobilens eget resultat ryms på 320 × 568, utan listan', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(60000)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
  await joinGame(phone, (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!)
  // Nissen väljs innan de andra går med, annars kan lotten redan ha gett bort den.
  await pickNisse(phone, 'Kardemumma')
  const spelare = await fyll(tv, ['Mjölkmustaschmannen', 'Mjölkmustaschmannen'], 1)
  await jump(tv, 'letters')
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await goOn(tv)
  const own = phone.getByRole('region', { name: 'Resultat och poäng' })
  await expect(own).toContainText('Du fick +')
  await expect(own).toContainText('Titta på TV:n.')
  await expect(own.getByRole('listitem')).toHaveCount(0)
  expect(await phone.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  for (const socket of spelare) socket.disconnect()
  await phone.close()
})
