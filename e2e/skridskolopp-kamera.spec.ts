import { test, expect, type Page } from '@playwright/test'
import { expectPlayers, violations } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { joinGame } from './intro.js'
import { drawnSway, gung } from './ritad-gungning.js'

// #1143: man kommer framåt utan tom bild, nära kameran, och gröna steg räcker för att bli redo.
const shots = process.env.BILDER

test('provläget: mittlinjen, armarna ut, zoner i grönt och skär, på en liten mobil', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await drawnSway(page)
  await page.goto('/?prova=skridskolopp')
  const steps = page.getByRole('list', { name: 'Gör så här' }).getByRole('listitem')
  await expect(steps).toHaveCount(4)
  await expect(page.getByRole('status')).toContainText('Steg 1 av 4')
  await expect(page.locator('.akar-mitt')).toBeVisible()
  // #1159: inga zoner förrän man står i mitten, och kameran har hela skärmen.
  await expect(page.locator('.akar-streck')).toHaveCount(0)
  expect(await page.locator('.akar-full').boundingBox()).toMatchObject({ x: 0, y: 0, width: 320, height: 640 })
  // Man styr med kroppen: inga styrknappar förrän man själv har valt dem.
  await expect(page.getByRole('button', { name: /^(Vänster|Höger)$/ })).toHaveCount(0)
  // Den som står stilla får inga skär.
  await page.waitForTimeout(1500)
  await expect(page.getByText('Skär: 0')).toBeVisible()
  expect(await violations(page)).toEqual([])
  await expectNothingCut(page, 'lopp steg')
  if (shots) await page.screenshot({ path: shots + '/lopp-steg-1.png', fullPage: true })

  await gung(page, 'arms')
  await expect(steps.filter({ hasText: 'klart' })).toHaveCount(2, { timeout: 20000 })
  // Armarna ute: nu syns zonerna i grönt.
  await expect(page.locator('.akar-streck')).toHaveCount(4)
  await gung(page, 'skate')
  await expect(page.getByRole('status')).toHaveText('✓ Redo! Vänster hand och höger ben, sedan tvärtom: dubbel fart.', { timeout: 30000 })
  await expect(page.locator('.akar-streck[data-lit]').first()).toBeAttached()
  await expect(page.getByText(/Skär: ([5-9]|\d\d)/)).toBeVisible()
  await expect(steps.filter({ hasText: 'klart' })).toHaveCount(4)
  expect(await violations(page)).toEqual([])
  await expectNothingCut(page, 'lopp redo')
  if (shots) await page.screenshot({ path: shots + '/lopp-steg-klart.png', fullPage: true })
})

test('i spelet: arm och ben gör en redo utan tryck och för nissen framåt', async ({ browser, page: tv }) => {
  test.setTimeout(240000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (let i = 1; i <= 2; i++) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 740 } })).newPage()
    await drawnSway(phone)
    await joinGame(phone, url!)
    await expectPlayers(tv, i)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()
  await tv.locator('.meny').getByRole('button', { name: /^Skridskolopp/ }).click()
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(phones[0]!.getByRole('list', { name: 'Gör så här' })).toBeVisible()
  // #1159: Redo går inte att trycka på förrän rörelserna har lyst grönt.
  await expect(phones[0]!.getByRole('button', { name: 'Redo', exact: true })).toBeDisabled()
  await expect(phones[0]!.getByText('Kvar: höger, vänster')).toBeVisible()
  // #1143: två spelare åker var för sig. Den första åker i heat 1.
  await gung(phones[0]!, 'skate')
  // #1159: när allt lyst grönt får man öva i upp till 30 sekunder, och Redo avslutar tidigare.
  await expect(phones[0]!.getByText(/Öva: \d+ s kvar/)).toBeVisible({ timeout: 30000 })
  await phones[0]!.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(phones[0]!.getByText(/Öva: \d+ s kvar/)).toHaveCount(0)
  // #1159: turordningen börjar först när alla är klara. Den andra trycker inte: övningstidens slut räknas som Redo.
  await expect(tv.getByText(/Klara: \S/)).toBeVisible()
  await gung(phones[1]!, 'skate')
  await expect(phones[1]!.getByText(/Öva: \d+ s kvar/)).toBeVisible({ timeout: 30000 })
  await expect(tv.locator('.skridsko-lage')).toContainText('Start om', { timeout: 45000 })
  await expect(tv.locator('.skridsko-lage')).toContainText('s kvar', { timeout: 45000 })
  await expect.poll(async () => Number(await tv.locator('.skridsko-banor li[data-seat="1"]').getAttribute('data-pos')), { timeout: 30000 }).toBeGreaterThan(20)
  if (shots) {
    await phones[0]!.screenshot({ path: shots + '/mobil-aker.png' })
    await tv.screenshot({ path: shots + '/tv-aker.png' })
  }
  // #1399: hela vägen i mål med bara kameran. Man åker ensam, så heatet slutar i samma stund, och inget annat än mål kan
  // avsluta det före tidsgränsen på 2,5 minuter. Heat 2: inget test igen, bara turen och nedräkningen.
  await expect(tv.locator('.skridsko-lage')).toContainText('Heat 2 av 2', { timeout: 100000 })
  await expect(phones[1]!.getByText('Din tur!')).toBeVisible()
  for (const phone of phones) await phone.close()
})

test('provläget för hinderbanan: samma steg, gröna zoner och streck att hoppa över och ducka under', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await drawnSway(page)
  await page.goto('/?prova=skridskor')
  const steps = page.getByRole('list', { name: 'Gör så här' }).getByRole('listitem')
  await expect(steps).toHaveCount(6)
  await expect(page.getByRole('status')).toContainText('Ställ dig på strecket i mitten')
  // Man måste röra sig för att synas: figuren sträcker ut armarna först när kameran är igång.
  await page.waitForTimeout(1500)
  await gung(page, 'arms')
  await expect(steps.filter({ hasText: 'klart' })).toHaveCount(2, { timeout: 20000 })
  await expect(page.locator('.akar-streck')).toHaveCount(4)
  await expect(page.locator('.akar-hopp')).toContainText('HOPPA')
  await expect(page.locator('.akar-duck')).toContainText('DUCKA')
  await expect(page.locator('.akar-hopp')).toHaveCSS('border-top-style', 'solid')
  // Ägaren 2027-01-01 (#1401): strecken bildar en ruta från knäna till bröstet. Ersätter linjer över hela bredden.
  const box = (name: string) => page.locator(name).first().boundingBox().then(b => b!)
  const [bild, ruta, arm, ben] = [await box('.akar-bild'), await box('.akar-ruta'), await box('.akar-streck[data-side=left][data-del=arm]'), await box('.akar-streck[data-side=left][data-del=ben]')]
  expect(ruta.width).toBeLessThan(bild.width * .95)
  expect(ruta.height).toBeGreaterThan(bild.height * .2)
  for (const side of [arm, ben]) expect(Math.abs(side.x + side.width / 2 - ruta.x)).toBeLessThan(8)
  expect(Math.abs(arm.y - ruta.y)).toBeLessThan(8)
  expect(Math.abs(ben.y + ben.height - ruta.y - ruta.height)).toBeLessThan(8)
  await expect(page.locator('.akar-duck')).toHaveCSS('border-bottom-style', 'dashed')
  // Bara rullstolssymbolen ger knappar.
  await expect(page.getByRole('button', { name: /^(Vänster|Höger|Hoppa|Ducka|Ta fart)$/ })).toHaveCount(0)
  expect(await violations(page)).toEqual([])
  await expectNothingCut(page, 'hinder steg')
  if (shots) await page.screenshot({ path: shots + '/hinder-steg.png' })
})

// Ägaren 2026-12-28 (#1159): ”Vi ska ha en linje att hoppa över också”. Sedan 2027-01-01 (#1401) är de rutans under- och överkant.
test('rutan med HOPPA och DUCKA syns från första stund, med pil och ord, på en liten mobil', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await drawnSway(page)
  await page.goto('/?prova=skridskor')
  await expect(page.getByRole('status')).toContainText('Steg 1 av 6')
  const hopp = page.locator('.akar-hopp'), duck = page.locator('.akar-duck')
  await expect(hopp).toContainText('⤴ HOPPA')
  await expect(duck).toContainText('⤵ DUCKA')
  const picture = (await page.locator('.akar-bild').boundingBox())!
  for (const line of [hopp, duck]) {
    const box = (await line.boundingBox())!
    expect(box.width).toBeGreaterThan(picture.width * .3)
    expect(box.y).toBeGreaterThanOrEqual(picture.y - 1)
    expect(box.y + box.height).toBeLessThanOrEqual(picture.y + picture.height + 1)
  }
  // Hoppa upp i rutan nedifrån, ducka ner i den uppifrån.
  const low = (await hopp.boundingBox())!
  expect(low.y).toBeGreaterThan(picture.y + picture.height * .5)
  expect((await duck.boundingBox())!.y).toBeLessThan(low.y)
  await expectNothingCut(page, 'hopplinjen')
  if (shots) await page.screenshot({ path: shots + '/hinder-linjer.png' })
})
