import { test, expect, type Browser, type Page } from '@playwright/test'
import { skipJoinSteps, typeNisseName } from './intro.js'
import { skipWait } from './helpers.js'

// Beslut 2026-12-23 (grillning av #429): på korta mobiler (under 600 px höjd) krymper marginalen i rubriken
// och i rutan "Snart minispel", så att runda 2 med fyra spelare ryms på 320×568 utan att något kapas.
const names = ['Mjölkmustaschmannen', 'Pepparkaksmästaren', 'Vintermustaschmannen', 'Midvintermörkret']

async function join(browser: Browser, tv: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const [index, name] of names.entries()) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 } })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(index + 1))
    await skipJoinSteps(phone)
    await typeNisseName(phone, name)
    phones.push(phone)
  }
  return phones
}

test('runda 2 med fyra spelare ryms på 320×568: spelbok-knappen syns helt', async ({ browser, page: tv }) => {
  test.setTimeout(120000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  const phones = await join(browser, tv)
  tv.on('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await expect(tv.getByTestId('wyr-option-0')).toBeVisible()
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()
  await expect(tv.getByRole('button', { name: 'Hoppa över väntetiden' })).toBeVisible()
  tv.removeAllListeners('dialog')
  await skipWait(tv)
  await expect(tv.getByTestId('phase')).toHaveText('Runda 2')
  for (const [index, phone] of phones.entries()) {
    const box = await phone.getByRole('button', { name: /Spelbok/ }).boundingBox()
    expect(box!.y + box!.height, `spelbok-knappen på mobil ${index + 1}`).toBeLessThanOrEqual(568)
  }
  for (const phone of phones) await phone.close()
})
