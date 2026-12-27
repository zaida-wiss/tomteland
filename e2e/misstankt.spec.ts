import { test, expect, type Page } from '@playwright/test'
import { violations, expectPlayers, skipWyr, skipSummary } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame, typeNisseName } from './intro.js'

// Misstänkt (#324): knappen finns under de tre minuterna, och listan visar de andra med namn och nissenamn.
test('Misstänkt visar de andra spelarna, och utan tomtepengar går det inte att peka ut', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const [count, name] of [[1, 'Kim'], [2, 'Robin']] as const) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!, name)
    await expectPlayers(tv, count)
    // Det längsta nissenamnet på den andra, så att provet inte beror på lotten (#965).
    if (count === 2) await typeNisseName(phone, 'Mjölkmustasch-Nisse')
    else await typeNisseName(phone, 'Skorstens-Nisse')
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await skipWyr(tv)

  const [first] = phones
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await skipSummary(tv)
  await expect(first.getByRole('heading', { name: 'Efter minispelet' })).toBeVisible()
  await expectMobileFit(first)
  await first.getByRole('button', { name: 'Misstänkt: peka ut någon' }).click()
  const sheet = first.getByRole('dialog', { name: 'Misstänkt' })
  await expect(sheet.getByRole('group', { name: 'Välj en spelare' }).getByRole('button')).toHaveCount(1)
  await sheet.getByRole('button', { name: /Robin/ }).click()
  await expect(sheet.getByRole('button', { name: 'Peka ut' })).toBeDisabled()
  await expectNothingCut(first, 'mobil Misstänkt')
  expect(await violations(first)).toEqual([])
  await sheet.getByRole('button', { name: 'Avstå' }).click()
  await expect(sheet).toHaveCount(0)
  await expectMobileFit(first)
  for (const phone of phones) await phone.close()
})
