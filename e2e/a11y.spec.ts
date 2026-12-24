import { test, expect, type Page, type Browser } from '@playwright/test'
import { skipIntro, violations } from './helpers.js'
import { jump } from './hopp.js'
import { finishNameStep, joinGame } from './intro.js'

// Kameratestet (#395) behöver falska medieenheter. Samma flaggor som photocamera.spec.ts.
test.use({ launchOptions: {
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
} })

// `steps` låter den första mobilen stå kvar vid fotosteget. Den räknas inte som spelare förrän stegen är klara.
async function room(browser: Browser, tv: Page, steps = false) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
    if (steps && count === 1) await phone.goto(url!)
    else await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(steps ? count - 1 : count))
    phones.push(phone)
  }
  return phones
}

test('TV och mobil följer tillgänglighetsreglerna i lobby, introduktion och charad', async ({ browser, page: tv }) => {
  const phones = await room(browser, tv)
  expect(await violations(tv), 'TV lobby').toEqual([])
  expect(await violations(phones[0]), 'mobil lobby').toEqual([])
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  expect(await violations(tv), 'TV introduktion').toEqual([])
  expect(await violations(phones[0]), 'mobil introduktion').toEqual([])
  await skipIntro(tv)
  expect(await violations(tv), 'TV minispel').toEqual([])
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByLabel('Nedräkning')).toBeVisible()
  expect(await violations(tv), 'TV charad').toEqual([])
  expect(await violations(phones[0]), 'mobil charad').toEqual([])
  await phones[0].getByRole('button', { name: 'Jag är redo' }).click()
  await expect(phones[0].getByTestId('charade-prompt')).toBeVisible()
  expect(await violations(phones[0]), 'mobil charad uppdrag').toEqual([])
  for (const phone of phones) await phone.close()
})

// #395: axe i fler vyer. Startsida, namn, Would you rather, väntevy och spelboken, på TV och mobil.
test('TV och mobil följer tillgänglighetsreglerna i startsidan, namnvyn, Would you rather, väntevyn och spelboken', async ({ browser, page: tv }) => {
  await tv.goto('/')
  expect(await violations(tv), 'TV startsida').toEqual([])
  const home = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
  await home.goto('/')
  expect(await violations(home), 'mobil startsida').toEqual([])
  const phones = await room(browser, tv, true)
  expect(await violations(phones[0]), 'mobil foto').toEqual([])
  await phones[0].getByRole('dialog', { name: 'Egen bild' }).getByRole('button', { name: 'Hoppa över' }).click()
  await expect(phones[0].getByRole('dialog', { name: 'Ditt namn' })).toBeVisible()
  expect(await violations(phones[0]), 'mobil namn').toEqual([])
  await finishNameStep(phones[0])
  await expect(tv.getByTestId('players')).toHaveText('2')
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await expect(tv.locator('.wyr-question')).toBeVisible()
  expect(await violations(tv), 'TV Would you rather').toEqual([])
  expect(await violations(phones[0]), 'mobil Would you rather').toEqual([])
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()
  await expect(phones[0].getByRole('button', { name: /Spelbok/ })).toBeVisible()
  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  expect(await violations(phones[0]), 'mobil spelbok').toEqual([])
  for (const phone of phones) await phone.close()
  await home.close()
})

// #395: foto-vyn på mobil. Egen bild, redigeraren och kameran.
test('mobil foto, redigerare och kamera följer tillgänglighetsreglerna', async ({ browser, page: tv }) => {
  const phones = await room(browser, tv, true)
  const phone = phones[0]
  await expect(phone.getByRole('dialog', { name: 'Egen bild' })).toBeVisible()
  expect(await violations(phone), 'mobil foto').toEqual([])
  await phone.getByRole('dialog', { name: 'Egen bild' }).getByRole('button', { name: 'Hoppa över' }).click()
  await finishNameStep(phone)
  const openPhoto = phone.getByRole('button', { name: '📷 Ta foto' })
  await expect(openPhoto).toBeVisible()
  await openPhoto.click()
  await expect(phone.getByRole('dialog', { name: 'Egen bild' })).toBeVisible()
  expect(await violations(phone), 'mobil bildredigerare').toEqual([])
  await expect(phone.getByRole('button', { name: 'Ta foto' })).toBeVisible()
  await phone.getByRole('button', { name: 'Ta foto' }).click()
  await expect(phone.locator('video')).toBeVisible()
  expect(await violations(phone), 'mobil kamera').toEqual([])
  for (const p of phones) await p.close()
})

// #395: tidig gissning i runda 7, på TV och mobil.
test('TV och mobil följer tillgänglighetsreglerna i tidig gissning (runda 7)', async ({ browser, page: tv }) => {
  const phones = await room(browser, tv)
  await jump(tv, 'guess', phones)
  await expect(tv.getByTestId('phase')).toHaveText('Runda 7')
  expect(await violations(tv), 'TV tidig gissning').toEqual([])
  const phone = phones[0]
  await phone.getByRole('button', { name: 'Gissa vem som gjorde det' }).click()
  await expect(phone.getByRole('button', { name: 'Misstänkt', exact: true })).toBeVisible()
  expect(await violations(phone), 'mobil tidig gissning').toEqual([])
  for (const p of phones) await p.close()
})
