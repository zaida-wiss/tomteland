import { test, expect, type Page } from '@playwright/test'
import { joinGame } from './intro.js'
import { helaSpelet } from './helpers.js'

// #178, startsida och webbläsarlager: bara den avslutade sessionens nycklar ska försvinna.
async function start(tv: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  return (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
}

test('avslut rensar TV och mobil i alla flikar men bevarar andra spel och inställningar', async ({ page: tv, browser }) => {
  await start(tv)
  const other = new URL(tv.url()).searchParams.get('tv')
  const url = await start(tv)
  const context = await browser.newContext()
  const phone = await context.newPage()
  await joinGame(phone, url)
  await expect(phone.getByTestId('private')).toBeVisible()
  await phone.evaluate(() => {
    localStorage.setItem('tomteland:ljud', 'på')
    for (const kind of ['spelbok', 'misstankar']) localStorage.setItem('tomteland:' + kind + ':' + location.pathname.split('/')[2], 'privat')
  })
  const second = await context.newPage()
  await second.goto(url)
  await expect(second.getByTestId('private')).toBeVisible()
  tv.once('dialog', dialog => dialog.accept())
  await tv.getByRole('button', { name: 'Avsluta spelet' }).click()
  for (const screen of [tv, second, phone]) await expect(screen.getByText('Spelet är slut. Tack för att ni spelade!')).toBeVisible()
  expect(await phone.evaluate(() => ({ ...localStorage }))).toEqual({ 'tomteland:ljud': 'på' })
  expect(await tv.evaluate(() => Object.keys(localStorage))).toEqual(['tomteland:tv:' + other])
  await context.close()
})

// #178: först när servern har bekräftat utträdet får spelarens identitet försvinna.
test('bekräftat lämnande rensar enbart den egna telefonen', async ({ page: tv, browser }) => {
  const url = await start(tv)
  const phone = await browser.newPage()
  const other = await browser.newPage()
  await joinGame(phone, url)
  await joinGame(other, url)
  await helaSpelet(tv)
  phone.once('dialog', dialog => dialog.accept())
  await phone.getByRole('button', { name: 'Lämna spelet' }).click()
  await expect(phone.getByRole('status')).toContainText('Du har lämnat spelet')
  expect(await phone.evaluate(() => Object.keys(localStorage))).toEqual([])
  expect(await other.evaluate(() => localStorage.getItem('tomteland:mobile'))).toBeTruthy()
  // #1001: mobilen får ingen knapp mot startsidan, där ett tryck till gör den till TV.
  await expect(phone.getByRole('button', { name: 'Nytt spel' })).toHaveCount(0)
  await other.close()
  await phone.close()
})
