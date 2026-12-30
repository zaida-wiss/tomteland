import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { joinGame } from './intro.js'
import { jump } from './hopp.js'
import { expectPlayers } from './helpers.js'

// #445: informationssymbolen ligger uppe till vänster på mobilen hela spelet och öppnar reglerna för pågående steg.
test('informationssymbolen öppnar reglerna i lobbyn och under minispel, och stängs med kryssrutan', async ({ browser, page: tv }) => {
  test.slow()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const phone = phones[0]
  const info = phone.getByRole('button', { name: 'Information', exact: true })
  const ruta = phone.getByRole('dialog', { name: 'Så här gör du nu' })
  const klart = ruta.getByRole('checkbox')

  await info.click()
  await expect(ruta).toContainText('Spelet startas på TV:n.')
  await klart.click()
  await expect(ruta).toBeHidden()

  await jump(tv, 'charades-play', phones)
  const box = (await info.boundingBox())!
  expect(box.y).toBeLessThan(10)
  expect(box.x).toBeLessThan(160)
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48)
  await info.click()
  await expect(ruta).toContainText('En nisse visar en julfras utan ord.')
  await expect(ruta.getByRole('button', { name: 'Läs upp' })).toBeInViewport()
  await expect(klart).toBeInViewport()
  expect((await new AxeBuilder({ page: phone }).include('.info-ruta').analyze()).violations).toEqual([])
  await klart.click()
  await expect(ruta).toBeHidden()
  await expect(tv.getByRole('button', { name: 'Information' })).toHaveCount(0)
  for (const screen of phones) await screen.close()
})
