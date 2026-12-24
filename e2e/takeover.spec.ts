import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'

test('den tidigare fliken visar att en ny flik tagit över utan att behålla privat kod', async ({page: tv, browser}) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', {name:'Gå med'}).getAttribute('href')
  const context = await browser.newContext()
  const phone = await context.newPage()
  await joinGame(phone, url!)
  const code = await phone.getByTestId('private').innerText()
  const replacement = await phone.context().newPage()
  await replacement.goto(url!)
  await expect(replacement.getByTestId('private')).toHaveText(code)
  await expect(phone.getByTestId('private')).toHaveCount(0)
  await expect(phone.getByRole('status')).toContainText('annan flik')
  await replacement.close()
  await context.close()
})
