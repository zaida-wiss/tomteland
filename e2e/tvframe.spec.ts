import { test, expect } from '@playwright/test'
import { skipIntro } from './helpers.js'
import { fyll } from './manga.js'
import { jump } from './hopp.js'

test('TV:ns ram med rundmärke, knappar och berättare sitter på samma ställe genom hela spelet', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  const badge = tv.getByRole('group', { name: 'Var i spelet' })
  const bar = tv.getByRole('group', { name: 'TV:ns val' })
  const elf = tv.getByRole('img', { name: 'Berättaren, en alv' })
  const place = async () => ({ badge: await badge.boundingBox(), bar: await bar.boundingBox() })
  await expect(badge).toHaveText('Väntar på spelare')
  const lobby = await place()
  expect(lobby.badge!.x).toBeLessThan(200)
  expect(lobby.badge!.y).toBeLessThan(100)
  expect(lobby.bar!.x + lobby.bar!.width).toBeGreaterThan(1280 - 200)
  expect(lobby.bar!.y).toBeLessThan(100)
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(badge).toHaveText('Introduktion')
  const intro = await place()
  expect(intro.badge!.x).toBe(lobby.badge!.x)
  // Beslut #464: rundmärket ligger under anslutningsskylten i miniatyr när spelet har startat (#564).
  expect(intro.badge!.y).toBeGreaterThan(lobby.badge!.y)
  expect(intro.bar!.x + intro.bar!.width).toBeCloseTo(lobby.bar!.x + lobby.bar!.width, 0)
  await skipIntro(tv)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(badge).toHaveText('Runda 2 av 10')
  const round = await place()
  expect(round.badge!.x).toBe(lobby.badge!.x)
  expect(round.badge!.y).toBeGreaterThan(lobby.badge!.y)
  const box = await elf.boundingBox()
  expect(box!.x).toBeLessThan(100)
  expect(box!.y + box!.height).toBeGreaterThan(720 - 100)
  for (const phone of phones) await phone.close()
})

test('TV:ns anslutningsskylt flyttar upp till vänster i miniatyr när spelet startar (#564)', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await expect(tv.locator('.invite')).toBeVisible()
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  const mini = tv.locator('.invite-mini')
  await expect(mini).toBeVisible()
  await expect(tv.locator('.invite')).toHaveCount(0)
  const skylt = (await mini.boundingBox())!
  // Uppe till vänster, ovanför rundmärket, och utan att skymma spelarlistan.
  expect(skylt.x).toBeLessThan(200)
  expect(skylt.y).toBeLessThan(100)
  const badge = (await tv.getByRole('group', { name: 'Var i spelet' }).boundingBox())!
  expect(skylt.y + skylt.height).toBeLessThanOrEqual(badge.y)
  const forsta = (await tv.locator('.player-bar li').first().boundingBox())!
  expect(skylt.x + skylt.width).toBeLessThanOrEqual(forsta.x)
  // QR-koden går att avkoda i 1280×720: den är stor nog och har kvar sin ljusa marginal.
  const qr = (await mini.locator('svg').boundingBox())!
  expect(qr.height).toBeGreaterThanOrEqual(100)
  await expect(tv.getByTestId('number')).toBeVisible()
  await expect(tv.getByRole('link', { name: 'Gå med' })).toBeVisible()
  for (const phone of phones) await phone.close()
})

for (const antal of [2, 30]) {
  test(`anslutningsskylten i miniatyr krockar inte med spelarlistan med ${antal} spelare (#564)`, async ({ page: tv }) => {
    await tv.setViewportSize({ width: 1280, height: 720 })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const spelare = await fyll(tv, Array.from({ length: antal }, (_, i) => `Nisse ${i + 1}`))
    await expect(tv.locator('.player-bar > li')).toHaveCount(antal)
    // Startknappen går bara att trycka på med 2–4 spelare. Med fler hoppar vi till spelet, som trettio-testet.
    if (antal > 4) await jump(tv, 'charades-start')
    else await tv.getByRole('button', { name: 'Starta spelet' }).click()
    const skylt = (await tv.locator('.invite-mini').boundingBox())!
    for (const kort of await tv.locator('.player-bar > li').all()) {
      const ruta = (await kort.boundingBox())!
      const krockar = skylt.x < ruta.x + ruta.width && skylt.x + skylt.width > ruta.x
        && skylt.y < ruta.y + ruta.height && skylt.y + skylt.height > ruta.y
      expect(krockar, `skylt ${JSON.stringify(skylt)} kort ${JSON.stringify(ruta)}`).toBe(false)
    }
    for (const socket of spelare) socket.disconnect()
  })
}
