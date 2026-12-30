import AxeBuilder from '@axe-core/playwright'
import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

// #1213 – spelledaren lämnar TV-kontrollen till en spelare och tar tillbaka den.
test('ikonen högst upp i mitten lämnar TV-kontrollen till en spelare och tar tillbaka den', async ({ browser, page: tv }, info) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 640 } })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')

  const icon = tv.getByRole('button', { name: 'Lämna TV-kontrollen till en spelare' })
  const box = (await icon.boundingBox())!
  expect(Math.abs(box.x + box.width / 2 - 640)).toBeLessThan(2)
  expect(box.y).toBeLessThan(2)
  // Ikonen täcker ingen spelares bild.
  for (const player of await tv.locator('.player-bar li').all()) expect((await player.boundingBox())!.y).toBeGreaterThanOrEqual(box.y + box.height - 1)

  await icon.click()
  const list = tv.getByRole('group', { name: 'Vem ska styra TV:n?' })
  await expect(list.getByRole('button')).toHaveCount(2)
  await tv.screenshot({ path: info.outputPath('tv-lista.png') })
  await list.getByRole('button').nth(1).click()
  await expect(tv.getByRole('button', { name: /styr TV:n\. Ta tillbaka eller byt$/ })).toBeVisible()

  const [other, holder] = phones
  const remote = holder!.getByRole('group', { name: 'TV-kontrollen' })
  await expect(remote.getByRole('button')).toHaveCount(2)
  await expect(other!.getByRole('group', { name: 'TV-kontrollen' })).toHaveCount(0)
  expect((await new AxeBuilder({ page: holder! }).include('.tv-kontrollen').analyze()).violations).toEqual([])
  expect((await new AxeBuilder({ page: tv }).include('.tv-kontroll').analyze()).violations).toEqual([])
  await holder!.screenshot({ path: info.outputPath('mobil.png') })
  await tv.screenshot({ path: info.outputPath('tv-styr.png') })

  await remote.getByRole('button', { name: 'Pausa spelet' }).click()
  await expect(other!.getByText('Pausat', { exact: true })).toBeVisible()
  await remote.getByRole('button', { name: 'Fortsätt spelet' }).click()
  await expect(other!.getByText('Pausat', { exact: true })).toHaveCount(0)

  await tv.getByRole('button', { name: /styr TV:n/ }).click()
  await list.getByRole('button', { name: 'Ta tillbaka' }).click()
  await expect(remote).toHaveCount(0)
  await expect(icon).toBeVisible()
  for (const phone of phones) await phone.close()
})
