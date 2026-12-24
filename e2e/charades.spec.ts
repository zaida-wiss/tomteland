import { test, expect } from '@playwright/test'
import { skipIntro } from './helpers.js'
import { joinGame } from './intro.js'

test('Julcharader delar ut en tomtepeng utan att visa uppdraget för gissaren eller TV:n', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByLabel(/Välkomna till Tomteland/)).toBeVisible()
  await skipIntro(tv)
  // Första charaden är minispel 2: Would you rather är slut och bybon har slagit larm.
  await expect(tv.getByText(/slår larm/)).toBeVisible()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  const prompt = phones[0].getByTestId('charade-prompt')
  for (const screen of [tv, ...phones]) await expect(screen.getByLabel('Nedräkning')).toBeVisible()
  await expect(prompt).toHaveCount(0)
  await phones[0].getByRole('button', { name: 'Jag är redo' }).click()
  await expect(prompt).toBeVisible()
  for (const other of [tv, phones[1]]) {
    await expect(other.getByText('Julcharader')).toBeVisible()
    await expect(other.locator('body')).not.toContainText(await prompt.innerText())
  }
  const guess = phones[0].getByRole('button', { name: /gissade rätt$/ }).first()
  const winner = (await guess.innerText()).replace(/ gissade rätt$/, '')
  await guess.click()
  for (const screen of [tv, ...phones]) await expect(screen.getByText(winner + ' gissade rätt först!')).toBeVisible()
  await expect(phones[1].getByRole('button', { name: 'Överklaga' })).toBeVisible()
  await expect(phones[0].getByRole('button', { name: 'Överklaga' })).toHaveCount(0)
  await expect(tv.getByRole('button', { name: 'Överklaga' })).toHaveCount(0)
  for (const screen of [tv, ...phones]) {
    await expect(screen.getByText(winner + ' vinner 1 tomtepeng!')).toBeVisible({ timeout: 15000 })
  }
  for (const phone of phones) await phone.close()
})

test('Protest startar en omröstning och underkänt val går tillbaka till den som visade, vars nya val är slutgiltigt', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2, 3]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await skipIntro(tv)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await phones[0].getByRole('button', { name: 'Jag är redo' }).click()
  await phones[0].getByRole('button', { name: /gissade rätt$/ }).first().click()
  await phones[1].getByRole('button', { name: 'Överklaga' }).click()
  await expect(phones[2].getByText('Stämmer valet?')).toBeVisible()
  await expect(phones[1].getByText('Stämmer valet?')).toHaveCount(0)
  await expect(phones[0].getByText(/röstar om/)).toBeVisible()
  await phones[2].getByRole('button', { name: 'Stämmer inte' }).click()
  await expect(phones[0].getByText('Tiden är slut. Tryck på nissen som gissade rätt.')).toBeVisible()
  await phones[0].getByRole('button', { name: /gissade rätt$/ }).first().click()
  for (const screen of [tv, ...phones]) {
    await expect(screen.getByText(/vinner 1 tomtepeng!/)).toBeVisible()
  }
  for (const phone of phones) await phone.close()
})
