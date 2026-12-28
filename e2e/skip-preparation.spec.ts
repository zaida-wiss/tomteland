import { test, expect } from '@playwright/test'
import { skipIntro, violations, expectPlayers } from './helpers.js'
import { joinGame, NISSENAMN } from './intro.js'

// #731 – TV:n går förbi Snart minispel när en mobil inte svarar.
test('TV:n hoppar över Snart minispel först efter bekräftelse, och de redo spelar', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1920, height: 1080 })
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
  const skip = tv.getByRole('button', { name: 'Sluta vänta på Redo' })
  // Ett tryck utan bekräftelse ändrar ingenting.
  tv.once('dialog', dialog => void dialog.dismiss())
  await skip.click()
  await expect(tv.getByText('Snart minispel', { exact: true })).toBeVisible()
  expect(await violations(tv)).toEqual([])
  if (process.env.SHOTS) {
    await tv.screenshot({ path: `${process.env.SHOTS}/tv.png` })
    await phones[2].screenshot({ path: `${process.env.SHOTS}/mobil.png` })
  }
  tv.once('dialog', dialog => void dialog.accept())
  await skip.click()
  await expect(tv.getByText('Snart minispel', { exact: true })).toHaveCount(0)
  await expect(tv.getByRole('button', { name: 'Hoppa över minispelet' })).toBeVisible()
  await expect(skip).toHaveCount(0)
  if (process.env.SHOTS) await tv.screenshot({ path: `${process.env.SHOTS}/tv-efter-tryck.png` })
  await Promise.all(phones.map(phone => phone.close()))
})
