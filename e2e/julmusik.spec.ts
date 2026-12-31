import { test, expect, type Browser, type Page } from '@playwright/test'
import { expectPlayers } from './helpers.js'
import { joinGame } from './intro.js'

// Julmusiken (#1109) syntetiseras i webbläsaren. Testet räknar tonerna, eftersom ljud inte kan höras här.
const count = () => {
  const w = window as unknown as { __toner: number }
  w.__toner = 0
  const create = AudioContext.prototype.createOscillator
  AudioContext.prototype.createOscillator = function () { w.__toner++; return create.call(this) }
}
const tones = (page: Page) => page.evaluate(() => (window as unknown as { __toner: number }).__toner)
const playsOn = async (tv: Page) => {
  const before = await tones(tv)
  await expect.poll(() => tones(tv), { timeout: 8000 }).toBeGreaterThan(before)
}

async function room(browser: Browser, tv: Page, players: number) {
  await tv.addInitScript(count)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (let player = 1; player <= players; player++) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await phone.addInitScript(count)
    await joinGame(phone, url!)
    await expectPlayers(tv, player)
    phones.push(phone)
  }
  await tv.locator('body').click({ position: { x: 5, y: 300 } })
  return phones
}

test('julmusiken spelar bara på TV:n och stängs av med ljudknappen', async ({ browser, page: tv }) => {
  const [phone] = await room(browser, tv, 1)
  await playsOn(tv)
  expect(await tones(phone)).toBe(0)
  await tv.getByRole('button', { name: /Ljud på/ }).click()
  const before = await tones(tv)
  await tv.waitForTimeout(2500)
  expect(await tones(tv)).toBe(before)
  await tv.getByRole('button', { name: /Ljud av/ }).click()
  await playsOn(tv)
  await phone.close()
})

test('julmusiken hörs i varje minispel i menyn', async ({ browser, page: tv }) => {
  test.setTimeout(240_000)
  // Fyra spelare, så att inget minispel i menyn är låst.
  const phones = await room(browser, tv, 4)
  await tv.getByRole('button', { name: 'Bara minispel' }).click()
  // Frågan före varje hopp besvaras med ja.
  tv.on('dialog', dialog => { void dialog.accept() })
  const games = tv.locator('.meny button:enabled')
  await expect(games.first()).toBeVisible()
  await expect(tv.locator('.meny button:disabled')).toHaveCount(0)
  const total = await games.count()
  expect(total).toBeGreaterThan(5)
  for (let index = 0; index < total; index++) {
    await games.nth(index).click()
    // Menyn står kvar tills servern har svarat. Utan väntan räknas den gamla menyn som att man är tillbaka (#1247).
    await expect(games).toHaveCount(0)
    await playsOn(tv)
    // Tillbaka finns före starten. Annars hoppar man vidare tills menyn visas igen.
    const onward = tv.getByRole('button', { name: /^(Tillbaka till menyn|Hoppa vidare|Hoppa över)/ })
    await expect(async () => {
      if (await onward.count()) await onward.first().click({ timeout: 1000 })
      await expect(games.first()).toBeVisible({ timeout: 1000 })
    }).toPass({ timeout: 30_000 })
  }
  for (const phone of phones) await phone.close()
})
