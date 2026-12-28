import { test, expect } from '@playwright/test'
import { skipIntro, expectPlayers } from './helpers.js'
import { joinGame, NISSENAMN } from './intro.js'

// #14 – hela sällskapet ser kallelsen och majoriteten måste välja att gå vidare.
test('två redo av tre behöver två aktiva röster för att starta ändå', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (let i = 1; i <= 3; i++) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 740 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, i)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await skipIntro(tv)
  await expect(tv.getByText('Snart minispel', { exact: true })).toBeVisible()
  for (const phone of phones.slice(0, 2)) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  // Minispelen visar förnamnet (#1134). Alla heter Kim här, så nissenamnet står efter.
  await expect(tv.getByText(new RegExp('^Väntar på (.+, | och )?Kim · (' + NISSENAMN + ')$'))).toBeVisible()
  await phones[0].getByRole('button', { name: 'Starta ändå' }).click()
  await expect(tv.getByText('1 av 2 röster för att starta ändå')).toBeVisible()
  await phones[1].getByRole('button', { name: 'Starta ändå' }).click()
  await expect(tv.getByText('Snart minispel')).toHaveCount(0)
  await expect(tv.getByTestId('phase')).toHaveText('Runda 2')
  await Promise.all(phones.map(phone => phone.close()))
})
