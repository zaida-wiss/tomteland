import { test, expect } from '@playwright/test'

// #15 – public presentation on the TV, private profile controls on the phone.
test('TV visar deltagarnas nissar och mobilerna väljer varsin profil i lobbyn', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const panel = tv.getByRole('region', { name: 'Spelpanel' })
  await expect(panel).toBeVisible()
  await expect(panel.getByText('Väntar på spelare')).toBeVisible()
  const phones = []
  for (const seat of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    phones.push(phone)
    await phone.goto(url!)
    const mine = phone.getByRole('region', { name: 'Din nisse' })
    await expect(mine.getByText('Nisse ' + seat, { exact: true })).toBeVisible()
    await expect(mine.getByRole('img')).toHaveCount(1)
    await expect(panel.getByRole('img', { name: /Nisse/ })).toHaveCount(seat)
    await expect(panel.getByText('Nisse ' + seat, { exact: true })).toBeVisible()
    await expect(mine.getByText('0 tomtepengar')).toBeVisible()
    expect(await phone.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true)
  }
  await phones[0].getByRole('button', { name: 'Prova exempelbild' }).click()
  await expect(panel.getByRole('img', { name: 'Nisse 1 med exempelbild' })).toBeVisible()
  await expect(panel.getByRole('img', { name: 'Nisse 2 med standardprofil' })).toBeVisible()
  await phones[0].getByRole('button', { name: 'Använd standardprofil' }).click()
  await expect(panel.getByRole('img', { name: 'Nisse 1 med standardprofil' })).toBeVisible()
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  await expect(phones[0].getByRole('button', { name: 'Prova exempelbild' })).toHaveCount(0)
  await phones[1].close()
  await expect(panel.getByText('Frånkopplad')).toBeVisible()
  await phones[0].close()
})
