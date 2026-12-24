import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'

test('samma inbjudan med avslutande snedstreck återanvänder spelarens plats', async ({page: tv, browser}) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', {name:'Gå med'}).getAttribute('href')
  const phone = await browser.newPage()
  await joinGame(phone, url!)
  const code = await phone.getByTestId('private').innerText()
  await phone.goto(url + '/')
  await expect(phone.getByTestId('private')).toHaveText(code)
  await expect(tv.getByTestId('players')).toHaveText('1')
  await phone.close()
})
