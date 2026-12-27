import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

// #178: webbläsarens återöppning och återgång använder samma tidsgräns som servern.
test('start och återgång från bakgrunden städar förfallna rum även offline', async ({ page }) => {
  await page.goto('/')
  const seed = () => page.evaluate(() => {
    localStorage.setItem('tomteland:room:rum', JSON.stringify({ until: Date.now() - 1 }))
    localStorage.setItem('tomteland:spelbok:rum', 'privat')
    localStorage.setItem('tomteland:mobile', JSON.stringify({ until: Date.now() - 1 }))
  })
  await seed()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Starta spel', exact: true })).toBeVisible()
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([])
  await page.context().setOffline(true)
  await seed()
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([])
})

test('en frånkopplad mobil som återvänder till ett avslutat rum återställer inga data', async ({ page: tv, browser }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const context = await browser.newContext()
  const phone = await context.newPage()
  // Stängs mobilen mitt i bytet till WebSocket märker servern det först vid hjärtslaget, efter upp till 45 s (#305).
  const upgraded = new Promise<void>(done => phone.on('websocket', socket =>
    socket.on('framesent', frame => { if (frame.payload === '5') done() })))
  await joinGame(phone, url!)
  await upgraded
  await expect(phone.getByTestId('private')).toBeVisible()
  await phone.close()
  await expectPlayers(tv, 0)
  tv.once('dialog', dialog => dialog.accept())
  await tv.getByRole('button', { name: 'Avsluta spelet' }).click()
  await expect(tv.getByRole('button', { name: 'Nytt spel' })).toBeVisible()
  const back = await context.newPage()
  await back.goto(url!)
  await expect(back.getByText('Spelet är slut. Tack för att ni spelade!')).toBeVisible()
  await expect(back.getByRole('button', { name: 'Nytt spel' })).toHaveCount(0)
  expect(await back.evaluate(() => Object.keys(localStorage))).toEqual([])
  await context.close()
})
