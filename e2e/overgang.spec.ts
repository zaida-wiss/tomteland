import { test, expect, type Browser, type Page } from '@playwright/test'
import { skipIntro } from './helpers.js'
import { joinGame } from './intro.js'

// Alvens övergångsfilm på TV:n: snurr när spelet startar, vandring när en runda börjar. Tyst och blockerar inget.
async function start(browser: Browser, tv: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  return phones
}

test('ingen film när spelet startar, för då presenterar alven själv', async ({ browser, page: tv }) => {
  await start(browser, tv)
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  await expect(tv.locator('video.overgang')).toHaveCount(0)
})

test('alvens vandringsfilm spelas när första rundan börjar, utan ljud och utan att hindra TV:ns knappar', async ({ browser, page: tv }) => {
  await start(browser, tv)
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await skipIntro(tv)
  const film = tv.locator('video.overgang')
  await expect(film).toHaveCount(1)
  await expect(film.locator('source').first()).toHaveAttribute('src', '/overgang/alv-vandring.webm')
  expect(await film.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true)
  await expect(film).toHaveCSS('pointer-events', 'none')
})

test('ingen film vid första visningen när TV:n laddas om mitt i spelet', async ({ browser, page: tv }) => {
  await start(browser, tv)
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  await tv.reload()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  await expect(tv.locator('video.overgang')).toHaveCount(0)
})
