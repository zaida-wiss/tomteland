import { test, expect, type Browser, type Page } from '@playwright/test'
import { skipJoinSteps, typeNisseName } from './intro.js'
import { skipWait } from './helpers.js'
import { nisseIds, viewBoxFor } from '../web/src/elfHole.js'

// #473/#429: på en kort mobil (320×568) med fyra spelare ryms hela rundan utan att sidan skrollar,
// och spelbok-knappen i marginalen syns hela vägen ner.
const names = ['Mjölkmustaschmannen', 'Pepparkaksmästaren', 'Vintermustaschmannen', 'Midvintermörkret']

// Figuren slumpas. Den högsta (N29) ska också rymmas, så den används på varje mobil.
const tallest = nisseIds.map(id => viewBoxFor(id, 'face')).reduce((a, b) => b.height > a.height ? b : a)

async function join(browser: Browser, tv: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const [index, name] of names.entries()) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 } })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(index + 1))
    await skipJoinSteps(phone)
    await typeNisseName(phone, name)
    phones.push(phone)
  }
  return phones
}

test('runda 2 på en kort mobil: ingen skrollning och spelboken syns', async ({ browser, page: tv }) => {
  test.setTimeout(120000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  const phones = await join(browser, tv)
  tv.on('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await expect(tv.getByTestId('wyr-option-0')).toBeVisible()
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()
  await expect(tv.getByRole('button', { name: 'Hoppa över väntetiden' })).toBeVisible()
  tv.removeAllListeners('dialog')
  await skipWait(tv)
  await expect(tv.getByTestId('phase')).toHaveText('Runda 2')
  for (const phone of phones) {
    await phone.locator('.own .elf-portrait svg').evaluate((svg, { width, height }) => svg.setAttribute('viewBox', `0 0 ${width} ${height}`), tallest)
    const fit = await phone.evaluate(() => ({
      scroll: document.documentElement.scrollHeight,
      view: innerHeight,
      button: document.querySelector('.spelbok-knapp')?.getBoundingClientRect().bottom ?? 0
    }))
    expect(fit.scroll, 'sidan skrollar').toBeLessThanOrEqual(fit.view)
    expect(fit.button, 'spelbok-knappen under skärmens kant').toBeLessThanOrEqual(fit.view)
  }
  for (const phone of phones) await phone.close()
})
