import { test, expect } from '@playwright/test'
import { giveView } from './spelvy.js'
import { joinGame } from './intro.js'
import { violations, expectPlayers } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'

// #362: den som hackar står över minispelet. Läget läggs in i vyn på vägen från servern.
test('den som hackar ser vem, utan Klar och Nästa, och vyn är tillgänglig utan kapad text', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
  await giveView(phone, { phase: 'round-3', hack: { seat: 2 } })
  await joinGame(phone, url!)
  await expectPlayers(tv, 1)
  await joinGame(await (await browser.newContext()).newPage(), url!)
  await expectPlayers(tv, 2)
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await expect(phone.getByText(/^Du hackar .+\. Titta på TV:n\.$/)).toBeVisible()
  await expect(phone.getByRole('button', { name: 'Klar', exact: true })).toHaveCount(0)
  await expect(phone.getByRole('button', { name: 'Nästa', exact: true })).toHaveCount(0)
  await expect(phone.getByRole('button', { name: 'Pausa' })).toHaveCount(0)
  expect(await violations(phone)).toEqual([])
  await expectNothingCut(phone, 'hackar')
  await expectMobileFit(phone)
  await phone.screenshot({ path: 'test-results/hacker-mobil.png' })
})
