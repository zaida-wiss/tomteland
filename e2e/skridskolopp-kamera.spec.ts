import { test, expect, type Page } from '@playwright/test'
import { expectPlayers, violations } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { joinGame } from './intro.js'
import { drawnSway, gung } from './ritad-gungning.js'

// #1143: man kommer framåt utan tom bild, nära kameran, och tre gröna steg räcker för att bli redo.
const shots = process.env.BILDER

test('provläget: tre steg av grönt, och kanterna lyser vid ett skär', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await drawnSway(page)
  await page.goto('/?prova=skridskolopp')
  const steps = page.getByRole('list', { name: 'Gör så här' }).getByRole('listitem')
  await expect(steps).toHaveCount(3)
  await expect(page.getByRole('status')).toContainText('Steg 1 av 3')
  // Man styr med kroppen: inga styrknappar förrän man själv har valt dem.
  await expect(page.getByRole('button', { name: /^(Vänster|Höger)$/ })).toHaveCount(0)
  // Den som står stilla får inga skär.
  await page.waitForTimeout(1500)
  await expect(page.getByText('Skär: 0')).toBeVisible()
  expect(await violations(page)).toEqual([])
  await expectNothingCut(page, 'lopp steg')
  if (shots) await page.screenshot({ path: shots + '/lopp-steg-1.png', fullPage: true })

  await gung(page, 'skate')
  await expect(page.getByRole('status')).toHaveText('✓ Redo! Arm och ben ut, ena sidan och sedan andra.', { timeout: 15000 })
  await expect(page.locator('.lopp-kant[data-lit]').first()).toContainText('✓')
  await expect(page.getByText(/Skär: ([5-9]|\d\d)/)).toBeVisible()
  await expect(steps.filter({ hasText: 'klart' })).toHaveCount(3)
  expect(await violations(page)).toEqual([])
  await expectNothingCut(page, 'lopp redo')
  if (shots) await page.screenshot({ path: shots + '/lopp-steg-klart.png', fullPage: true })
})

test('i spelet: arm och ben gör en redo utan tryck och för nissen framåt', async ({ browser, page: tv }) => {
  test.setTimeout(150000)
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
  // Ingen trycker på Redo inför heatet: skären räcker.
  for (const phone of phones) await gung(phone, 'skate')
  await expect(tv.locator('.skridsko-lage')).toContainText('Start om', { timeout: 20000 })
  await expect(tv.locator('.skridsko-lage')).toContainText('s kvar', { timeout: 45000 })
  await expect.poll(async () => Number(await tv.locator('.skridsko-banor li[data-seat="1"]').getAttribute('data-pos')), { timeout: 30000 }).toBeGreaterThan(20)
  if (shots) {
    await phones[0]!.screenshot({ path: shots + '/mobil-aker.png' })
    await tv.screenshot({ path: shots + '/tv-aker.png' })
  }
  for (const phone of phones) await phone.close()
})
