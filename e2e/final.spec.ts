import { test, expect, type Page } from '@playwright/test'
import { skipAuction, skipIntro, skipWait, violations } from './helpers.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'

// Beslut 2026-12-24 (#684): varje val är en lista som scrollas neråt. Ett tryck på en rad väljer den.
async function fill(phone: Page) {
  await phone.getByRole('button', { name: 'Misstänkt', exact: true }).click()
  await phone.getByRole('group', { name: 'Välj misstänkt' }).locator('.valslista-rad').nth(0).click()
  await phone.getByRole('button', { name: 'Föremål', exact: true }).click()
  await phone.getByRole('group', { name: 'Välj föremål' }).locator('.valslista-rad').nth(1).click()
  for (const [field, group] of [['Plats', 'Välj plats'], ['Motiv', 'Välj motiv']]) {
    await phone.getByRole('button', { name: field, exact: true }).click()
    const row = phone.getByRole('group', { name: group }).locator('.valslista-rad').nth(1)
    const word = await row.locator('.valslista-namn').innerText()
    await row.click()
    // Namnet som läses upp bär både fältet och det synliga ordet (#357).
    await expect(phone.getByRole('button', { name: `${field}: ${word}`, exact: true })).toBeVisible()
  }
}

// Finalen (#125): hemliga gissningar som försegla på mobilen; TV:n visar bara vem som är klar.
test('slutgissningen förseglas hemligt, och TV:n kan avsluta inlämningen', async ({ browser, page: tv }) => {
  test.slow()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  const [first, second] = phones
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await skipIntro(tv)
  for (let round = 2; round <= 10; round++) {
    await expect(first.getByTestId('phase')).toHaveText('Runda ' + round)
    if (round > 2) await skipWait(tv)
    for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
    tv.once('dialog', dialog => void dialog.accept())
    await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
    await skipWait(tv)
    if (round < 10) await skipAuction(tv)
    for (const phone of phones) await phone.getByRole('button', { name: 'Klar', exact: true }).click()
    await first.getByRole('button', { name: 'Nästa', exact: true }).click()
  }
  // Ingen gammal auktion får ligga kvar på mobilen när den är avslutad (#491).
  for (const phone of phones) await expect(phone.getByRole('button', { name: 'Avstå' })).toHaveCount(0)
  const list = tv.getByRole('list', { name: 'Slutgissningar' })
  await expect(list.getByText('Väntar')).toHaveCount(2)
  await expect(tv.getByTestId('ready')).toHaveCount(0)

  // Diskussionen först (#367). TV:n startar betänketiden, då går det att försegla.
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Börja betänketiden' }).click()
  await expect(tv.getByText('Betänketid')).toBeVisible()
  await expectMobileFit(first)
  // Formuläret ligger bakom en knapp, så att spelboken går att öppna före gissningen.
  await expect(first.getByRole('button', { name: /Spelbok/ })).toBeVisible()
  await first.getByRole('button', { name: 'Slutgissning' }).click()
  const seal = first.getByRole('button', { name: 'Försegla', exact: true })
  await expect(seal).toBeDisabled()
  await fill(first)
  await expectMobileFit(first)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await first.getByRole('button', { name: 'Gissa en gång till' }).click()
  await fill(first)
  await seal.click()
  await first.getByRole('button', { name: 'Ja, försegla' }).click()
  await expect(first.getByRole('status').filter({ hasText: 'Förseglad' })).toBeVisible()
  await expect(seal).toHaveCount(0)
  await expect(list.getByText('Förseglad')).toHaveCount(1)
  await expect(list.getByText('Väntar')).toHaveCount(1)

  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Avsluta slutgissningen' }).click()
  for (const screen of [tv, ...phones]) await expect(screen.getByText('Gissningarna är bedömda')).toBeVisible()
  await expect(second.getByRole('button', { name: 'Försegla', exact: true })).toHaveCount(0)
  for (const phone of phones) await phone.close()
})
