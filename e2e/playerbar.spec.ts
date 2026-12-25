import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

test('spelarna syns uppe i TV:ns ram hela spelet med anslutning och tomtepengar som bild', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const bar = tv.getByRole('list', { name: 'Spelare' })
  const players = bar.getByRole('listitem')
  await expect(players).toHaveCount(2)
  const place = async () => bar.boundingBox()
  const lobby = await place()
  expect(lobby!.y).toBeLessThan(110)

  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  await expect(players).toHaveCount(2)
  const intro = await place()
  expect(intro!.y).toBe(lobby!.y)
  expect(intro!.x).toBe(lobby!.x)

  for (const item of await players.all()) {
    await expect(item.getByRole('img', { name: 'Ansluten' })).toBeVisible()
    await expect(item.getByRole('img', { name: /^0 tomtepengar$/ })).toBeVisible()
    expect(await item.innerText()).not.toMatch(/tomtepeng/i)
  }
  await phones[1].close()
  await expect(players.nth(1).getByRole('img', { name: 'Frånkopplad' })).toBeVisible()
  await phones[0].close()
})
