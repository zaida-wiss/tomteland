import { test, expect } from '@playwright/test'
import { skipSummary, skipIntro, skipWait, violations, expectPlayers, skipAuction } from './helpers.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'

// Ärende #129: reglerna syns före första möjliga gissningen, och försöken påminns inför finalen.
test('gissningsreglerna visas i förväg och försöken påminns inför finalen', async ({ browser, page: tv }) => {
  test.slow()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [first] = phones
  const rules = first.getByRole('region', { name: 'Så gissar du' })
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await skipIntro(tv)
  for (let round = 2; round <= 10; round++) {
    await expect(first.getByTestId('phase')).toHaveText('Runda ' + round)
    await expect(rules).toHaveCount(0)
    for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
    tv.once('dialog', dialog => void dialog.accept())
    await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
    await skipSummary(tv)
    // Utan väntetid före minispelet (ägaren 2026-12-27) visas reglerna i fönstret efter femte minispelet, före den första gissningen.
    if (round === 5) {
      // Ohörda samtal från tidigare stugor ringer först, ett i taget (#1117), och det tar längre än fem sekunder.
      await expect(rules).toBeVisible({ timeout: 30000 })
      await expectMobileFit(first)
      expect(await violations(first)).toEqual([])
    } else await expect(rules).toHaveCount(0)
    await skipWait(tv)
    // Auktionen öppnar i utvecklingsläget efter varje minispel utom det sista (#491).
    if (round < 10) await skipAuction(tv)
    for (const phone of phones) await phone.getByRole('button', { name: 'Klar', exact: true }).click()
    await first.getByRole('button', { name: 'Nästa', exact: true }).click()
  }
  await expect(tv.getByRole('list', { name: 'Slutgissningar' })).toBeVisible()
  await expect(first.getByRole('status').filter({ hasText: 'Du har 2 försök kvar.' })).toBeVisible()
  await expectMobileFit(first)
  for (const phone of phones) await phone.close()
})
