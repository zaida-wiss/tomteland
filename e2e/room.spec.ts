import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'

test('TV och två privata mobiler delar klocksignal', async ({ browser, page: tv }) => {
  await tv.goto('/?klocka')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const link = tv.getByRole('link', { name: 'Gå med' })
  await expect(link).toBeVisible()
  const url = new URL((await link.getAttribute('href'))!, tv.url()).href
  const phones = await Promise.all([360, 390].map(width =>
    browser.newPage({ viewport: { width, height: 800 } })
  ))
  await Promise.all(phones.map(phone => joinGame(phone, url + '?klocka')))
  for (const screen of [tv, ...phones]) {
    await expect(screen.getByTestId('players')).toHaveText('2')
    await expect(screen.getByTestId('rings')).toHaveText('0')
  }
  for (const [i, phone] of phones.entries()) {
    const value = await phone.getByTestId('private').innerText()
    expect(value.trim()).toBeTruthy()
    for (const other of [tv, phones[1-i]]) {
      await expect(other.locator('body')).not.toContainText(value)
    }
  }
  await tv.getByRole('button', { name: 'Ring i klockan' }).click()
  for (const screen of [tv, ...phones]) {
    await expect(screen.getByTestId('rings')).toHaveText('1')
  }
  await phones[0].close()
  await expect(tv.getByTestId('players')).toHaveText('1')
  await phones[1].close()
})
