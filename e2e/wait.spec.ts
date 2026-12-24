import { test, expect } from '@playwright/test'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'
import { skipAuction } from './helpers.js'

// #322: TV och mobil visar fönstret före minispelet. Testet väntar inte på tiden utan TV:n hoppar över.
test('Tre minuter före och efter minispelet syns på TV och mobil, och spelboken går att använda', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()

  for (const screen of [tv, ...phones]) {
    await expect(screen.getByRole('heading', { name: 'Före minispelet' })).toBeVisible()
    await expect(screen.getByRole('timer')).toHaveText(/^⌛ [23]:\d\d kvar$/)
    for (const name of ['Redo', 'Klar', 'Nästa']) await expect(screen.getByRole('button', { name, exact: true })).toHaveCount(0)
  }
  await expectMobileFit(phones[0])
  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await phones[0].getByLabel('Mina anteckningar').fill('Snöspår vid bageriet')
  await expectMobileFit(phones[0])

  // En öppen spelbok döljer resten av mobilvyn, så den stängs för att se tiden och Redo.
  const book = phones[0].getByRole('button', { name: /Spelbok/ })
  const notes = phones[0].getByLabel('Mina anteckningar')
  await book.click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över väntetiden' }).click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByRole('timer')).toHaveCount(0)

  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  for (const screen of [tv, ...phones]) {
    await expect(screen.getByRole('heading', { name: 'Efter minispelet' })).toBeVisible()
    await expect(screen.getByRole('timer')).toHaveText(/^⌛ [23]:\d\d kvar$/)
    for (const name of ['Klar', 'Nästa']) await expect(screen.getByRole('button', { name, exact: true })).toHaveCount(0)
  }
  await expectMobileFit(phones[0])
  await book.click()
  await expect(notes).toHaveValue('Snöspår vid bageriet')
  await notes.fill('Snöspår och en tappad vante')
  await expectMobileFit(phones[0])
  await book.click()

  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över väntetiden' }).click()
  await skipAuction(tv)
  for (const phone of phones) await expect(phone.getByRole('button', { name: 'Klar', exact: true })).toBeVisible()
  await expect(tv.getByRole('timer')).toHaveCount(0)
  for (const phone of phones) await phone.close()
})
