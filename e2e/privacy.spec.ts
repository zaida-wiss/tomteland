import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'

test('mobilen behåller ingen historik av rumsadresser i webbläsarlagringen', async ({page: tv, browser}) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', {name:'Gå med'}).getAttribute('href')
  const phone = await browser.newPage()
  await joinGame(phone, url!)
  await expect(phone.getByTestId('private')).toBeVisible()
  const room = new URL(url!).pathname.split('/').pop()!
  const history = await phone.evaluate(() => JSON.stringify(localStorage))
  expect(history.includes(room)).toBe(false)
  await phone.close()
})
