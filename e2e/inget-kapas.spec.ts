import { test, expect, type Browser, type Page } from '@playwright/test'
import { skipJoinSteps, typeNisseName } from './intro.js'
import { skipWait } from './helpers.js'
import { cutText } from './inget-kapas.js'

const sizes = [[1920, 1080], [1280, 720], [960, 540], [1024, 768]] as const
const names = ['Mjölkmustaschmannen', 'Pepparkaksmästaren', 'Vintermustaschmannen', 'Midvintermörkret']

// Samlar allt som kapas, så att ett körningsvarv visar alla vyer och storlekar på en gång.
async function check(tv: Page, where: string, found: string[]) {
  for (const [width, height] of sizes) {
    await tv.setViewportSize({ width, height })
    await tv.waitForTimeout(150)
    for (const text of await cutText(tv)) found.push(`${where} ${width}×${height} – ${text}`)
  }
}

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

async function checkPhones(phones: Page[], where: string, found: string[]) {
  for (const [index, phone] of phones.entries()) {
    for (const text of await cutText(phone)) found.push(`${where} mobil ${index + 1} – ${text}`)
  }
}

test('ingen text kapas eller delas, varken på TV:n eller mobilen', async ({ browser, page: tv }) => {
  test.setTimeout(120000)
  const found: string[] = []
  // Övergångsfilmen täcker hela skärmen några sekunder.
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await check(tv, 'start', found)
  const phones = await join(browser, tv)
  await check(tv, 'lobby', found)
  await checkPhones(phones, 'lobby', found)
  tv.on('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  await check(tv, 'intro', found)
  await checkPhones(phones, 'intro', found)
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await expect(tv.getByTestId('wyr-option-0')).toBeVisible()
  await check(tv, 'would you rather', found)
  await checkPhones(phones, 'would you rather', found)
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()
  await expect(tv.getByRole('button', { name: 'Hoppa över väntetiden' })).toBeVisible()
  await check(tv, 'väntan', found)
  await checkPhones(phones, 'väntan', found)
  tv.removeAllListeners('dialog')
  await skipWait(tv)
  await expect(tv.getByTestId('phase')).toHaveText('Runda 2')
  await check(tv, 'runda', found)
  await checkPhones(phones, 'runda', found)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await check(tv, 'minispel', found)
  await checkPhones(phones, 'minispel', found)
  expect([...new Set(found)]).toEqual([])
  for (const phone of phones) await phone.close()
})
