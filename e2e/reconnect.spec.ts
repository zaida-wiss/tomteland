import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'

test('mobil och TV återfår privata och gemensamma framsteg efter omladdning', async ({page: tv, browser}) => {
  await tv.goto('/?klocka')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const link = tv.getByRole('link', {name:'Gå med'})
  await expect(link).toBeVisible()
  const url = (await link.getAttribute('href'))!
  const phone = await browser.newPage()
  await joinGame(phone, url + '?klocka')
  const code = phone.getByTestId('private')
  const original = await code.innerText()
  await tv.getByRole('button', {name:'Ring i klockan'}).click()
  await expect(phone.getByTestId('rings')).toHaveText('1')
  await phone.reload()
  await expect(code).toHaveText(original)
  await tv.reload()
  await expect(link).toHaveAttribute('href', url)
  await expect(tv.getByTestId('players')).toHaveText('1')
  await expect(phone.getByTestId('rings')).toHaveText('1')
  await expect(code).toHaveText(original)
  await phone.close()
})
