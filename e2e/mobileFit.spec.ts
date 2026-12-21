import { test, expect } from '@playwright/test'
import { skipIntro } from './helpers.js'
import { expectMobileFit } from './mobileFit.js'

for (const viewport of [{ width: 320, height: 568 }, { width: 430, height: 932 }]) {
  test('Anslutning och nisse ryms på mobilen ' + viewport.width, async ({ browser, page: tv }) => {
    const phone = await browser.newPage({ viewport, isMobile: true })
    await phone.goto('/')
    await expect(phone.getByLabel('Spelnummer')).toBeVisible()
    await expectMobileFit(phone)
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
    await phone.goto(url!)
    const field = phone.getByLabel('Ditt nissenamn')
    await field.fill('Mjölkmustaschmannen')
    await field.press('Enter')
    await expect(phone.getByText('Mjölkmustaschmannen', { exact: true })).toBeVisible()
    await expectMobileFit(phone)
    await field.focus()
    await phone.setViewportSize({ width: viewport.width, height: 300 })
    await expectMobileFit(phone)
    await field.press('Enter')
    await phone.setViewportSize(viewport)
    await phone.getByRole('button', { name: /Egen bild/ }).click()
    await expectMobileFit(phone)
    await phone.close()
  })
}

test('Spel, omröstning och privata flikar ryms utan skroll', async ({ browser, page: tv }) => {
  test.slow()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  const viewport = { width: 320, height: 568 }
  for (const count of [1, 2, 3]) {
    const phone = await browser.newPage({ viewport, isMobile: true })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  const [actor, challenger, voter] = phones
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(actor.getByTestId('phase')).toHaveText('Introduktion')
  await expectMobileFit(actor)
  await skipIntro(tv)
  await expect(actor.getByTestId('phase')).toHaveText('Runda 1')
  await expectMobileFit(actor)
  const book = actor.getByRole('button', { name: /Spelbok/ })
  await book.click()
  const notes = actor.getByLabel('Mina anteckningar')
  await notes.fill('Bagaren luktade pepparkaka')
  await actor.setViewportSize({ width: 320, height: 300 })
  await expectMobileFit(actor)
  await actor.setViewportSize(viewport)
  await actor.getByRole('tab', { name: /Misstankar/ }).click()
  await expectMobileFit(actor)
  await actor.getByRole('tab', { name: /Anteckningar/ }).click()
  await expect(notes).toHaveValue('Bagaren luktade pepparkaka')
  await book.click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await actor.getByRole('button', { name: 'Jag är redo' }).click()
  const winner = actor.getByRole('button', { name: /gissade rätt$/ }).first()
  await expect(winner).toBeVisible({ timeout: 10000 })
  await expectMobileFit(actor)
  await winner.click()
  await challenger.getByRole('button', { name: 'Överklaga' }).click()
  await expect(voter.getByText('Stämmer valet?')).toBeVisible()
  await expectMobileFit(voter)
  for (const phone of phones) await phone.close()
})
