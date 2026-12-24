import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

// #63 – TV:n har egna val för pausa, fortsätta, börja om och avsluta. Telefonerna har dem inte.
test('TV:n kan pausa, fortsätta, börja om och avsluta spelet', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  const bar = tv.getByRole('group', { name: 'TV:ns val' })
  await expect(bar).toBeVisible()
  for (const phone of phones) await expect(phone.getByRole('group', { name: 'TV:ns val' })).toHaveCount(0)

  await bar.getByRole('button', { name: 'Pausa spelet' }).click()
  for (const phone of phones) await expect(phone.getByText('Pausat', { exact: true })).toBeVisible()
  await bar.getByRole('button', { name: 'Fortsätt spelet' }).click()
  for (const phone of phones) await expect(phone.getByText('Pausat', { exact: true })).toHaveCount(0)

  tv.once('dialog', dialog => dialog.accept())
  await bar.getByRole('button', { name: 'Börja om spelet' }).click()
  await expect(tv.getByRole('button', { name: 'Starta spelet' })).toBeVisible()

  tv.once('dialog', dialog => dialog.dismiss())
  await bar.getByRole('button', { name: 'Avsluta spelet' }).click()
  await expect(tv.getByRole('button', { name: 'Starta spelet' })).toBeVisible()

  tv.once('dialog', dialog => dialog.accept())
  await bar.getByRole('button', { name: 'Avsluta spelet' }).click()
  for (const screen of [tv, ...phones]) await expect(screen.getByText('Spelet är slut. Tack för att ni spelade!')).toBeVisible()
  for (const phone of phones) await phone.close()
})
