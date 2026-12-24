import { test, expect } from '@playwright/test'
import { skipIntro } from './helpers.js'
import { joinGame } from './intro.js'

test('två mobiler spelar från introduktion till minispel 2, pausar och startar igen', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const link = tv.getByRole('link', { name: 'Gå med' })
  await expect(link).toBeVisible()
  const url = new URL((await link.getAttribute('href'))!, tv.url()).href
  const phones = await Promise.all([0, 1].map(() => browser.newPage({ viewport: { width: 375, height: 800 } })))
  await Promise.all(phones.map(phone => joinGame(phone, url)))
  await expect(tv.getByTestId('players')).toHaveText('2')

  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  for (const screen of [tv, ...phones]) await expect(screen.getByTestId('phase')).toHaveText('Introduktion')
  // Efter start ligger skylten i miniatyr uppe till vänster, med länken kvar (beslut 2026-12-23, #464).
  await expect(tv.locator('.invite')).toHaveCount(0)
  await expect(tv.locator('.invite-mini').getByRole('link', { name: 'Gå med' })).toBeVisible()

  await expect(phones[0].getByRole('button', { name: 'Klar' })).toHaveCount(0)
  await skipIntro(tv)
  for (const screen of [tv, ...phones]) await expect(screen.getByTestId('phase')).toHaveText('Runda 2')

  await phones[0].getByRole('button', { name: 'Pausa' }).click()
  for (const screen of [tv, ...phones]) await expect(screen.getByRole('status')).toContainText('Pausat')
  await phones[0].getByRole('button', { name: 'Starta' }).click()
  await expect(tv.getByTestId('starters')).toHaveText('1 av 2 har valt Starta')
  await phones[1].getByRole('button', { name: 'Starta' }).click()
  for (const screen of [tv, ...phones]) await expect(screen.getByText('Pausat')).toBeHidden()

  phones[1].once('dialog', dialog => dialog.accept())
  await phones[1].getByRole('button', { name: 'Lämna spelet' }).click()
  await expect(phones[1].getByRole('status')).toContainText('Du har lämnat spelet')
  await phones[0].getByRole('button', { name: 'Klar' }).click()
  await phones[0].getByRole('button', { name: 'Nästa' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Runda 3')
  for (const phone of phones) await phone.close()
})
