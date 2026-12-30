// Ägaren 2026-12-27: bilderna och rullistan i julcharaderna får för liten yta på mobilen.
import { expect, test } from '@playwright/test'
import { expectPlayers, skipIntro } from './helpers.js'
import { joinGame } from './intro.js'

for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
  test(`bildkorten fyller mobilen ${size.width}×${size.height}`, async ({ browser, page: tv }) => {
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
    const phones: import('@playwright/test').Page[] = []
    for (let count = 1; count <= 2; count++) {
      const phone = await browser.newPage({ viewport: size })
      // Barn har ljudknappen under korten (#1194), vuxna inte.
      await joinGame(phone, url!, undefined, 'Barn')
      await expectPlayers(tv, count)
      phones.push(phone)
    }
    await tv.getByRole('button', { name: 'Hela spelet' }).click()
    await skipIntro(tv)
    for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
    await expect(tv.getByText(/Omgång 1 av/)).toBeVisible()
    let actor = phones[0]
    await expect.poll(async () => {
      for (const phone of phones) if (await phone.getByText('Se till att bara du ser skärmen.').isVisible()) { actor = phone; return true }
      return false
    }, { timeout: 30000 }).toBe(true)
    const guesser = phones.find(phone => phone !== actor)!
    await actor.getByRole('button', { name: 'Redo', exact: true }).click()
    await expect(actor.getByTestId('charade-prompt')).toBeVisible()
    await expect(guesser.locator('.kort').first()).toBeVisible({ timeout: 30000 })
    if (process.env.BILDER) {
      await guesser.screenshot({ path: `${process.env.BILDER}/gissa-${size.width}.png` })
      await actor.screenshot({ path: `${process.env.BILDER}/visa-${size.width}.png` })
    }
    const list = (await guesser.locator('.kort-rutnat').boundingBox())!
    // Beslut 2026-12-27: det som rullar får minst två tredjedelar av skärmhöjden. Och nästan hela bredden.
    expect(list.height / size.height).toBeGreaterThanOrEqual(2 / 3)
    expect(list.width / size.width).toBeGreaterThanOrEqual(.9)
    expect(list.y + list.height).toBeLessThanOrEqual(size.height)
    const image = (await guesser.locator('.kort .kort-bild').first().boundingBox())!
    expect(image.width).toBeGreaterThanOrEqual(size.width * .35)
    const listen = (await guesser.locator('.kort-lyssna').first().boundingBox())!
    expect(Math.min(listen.width, listen.height)).toBeGreaterThanOrEqual(48)
    // #928: högtalaren läser upp kortet utan att gissa, så det blir inget lås.
    const clip = guesser.waitForRequest(/\/audio\/charad-uppdrag-\d+\.mp3/)
    await guesser.locator('.kort-lyssna').first().click()
    await clip
    await expect(guesser.getByText(/Fel svar/)).toHaveCount(0)
    // Sidan själv rullar inte, bara korten.
    expect(await guesser.evaluate(() => document.documentElement.scrollHeight <= document.documentElement.clientHeight
      && document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
    for (const phone of phones) await phone.close()
  })
}
