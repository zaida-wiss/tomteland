import { test, expect } from '@playwright/test'
import { joinGame, NISSENAMN } from './intro.js'
import { helaSpelet } from './helpers.js'

// #15 – public presentation on the TV, private profile controls on the phone.
test('TV visar deltagarnas nissar och mobilerna väljer varsin profil i lobbyn', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const panel = tv.getByRole('region', { name: 'Spelpanel' })
  await expect(panel).toBeVisible()
  await expect(panel.getByText('Väntar på spelare')).toBeVisible()
  const phones = []
  const names: string[] = []
  for (const seat of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    phones.push(phone)
    await joinGame(phone, url!, 'Nisse ' + seat)
    const mine = phone.getByRole('region', { name: 'Din nisse' })
    const name = (await mine.locator('.elf-info .nisse-name').innerText()).trim()
    expect(name).toMatch(new RegExp('^(' + NISSENAMN + ')$'))
    names.push(name)
    await expect(mine.getByRole('img', { name: 'Ansluten' })).toBeVisible()
    await expect(mine.getByRole('img', { name: / med / })).toHaveCount(1)
    await expect(panel.getByRole('img', { name: / med / })).toHaveCount(seat)
    await expect(panel.getByText(name, { exact: true })).toBeVisible()
    // #134 – beloppet syns som mynt och siffra, skärmläsaren får hela namnet.
    await expect(mine.getByRole('img', { name: '0 tomtepengar', exact: true })).toBeVisible()
    await expect(mine.getByText('0', { exact: true })).toBeVisible()
    expect(await mine.innerText()).not.toMatch(/tomtepeng/i)
    expect(await phone.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true)
  }
  // Lobbyn i mobilen: ingen exempelbild, inget antal mobiler, bara en liten hänvisning till TV:n (#585).
  for (const name of names) await expect(panel.getByRole('img', { name: name + ' med standardprofil' })).toBeVisible()
  await expect(phones[0].getByRole('button', { name: /exempelbild|standardprofil/ })).toHaveCount(0)
  await expect(phones[0].getByText('Titta på TV:n', { exact: true })).toBeVisible()
  const hint = (await phones[0].getByText('Titta på TV:n', { exact: true }).boundingBox())!
  expect(hint.y + hint.height).toBeGreaterThan(800 - 40)
  await expect(phones[0].getByText(/Vänta på|Se till att/)).toHaveCount(0)
  await helaSpelet(tv)
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  await phones[1].close()
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByRole('img', { name: 'Frånkopplad' })).toBeVisible()
  await phones[0].close()
})
