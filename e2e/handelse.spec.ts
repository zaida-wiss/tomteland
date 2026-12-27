import { test, expect, type Page } from '@playwright/test'
import { expectPlayers, violations } from './helpers.js'
import { joinGame } from './intro.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { jump } from './hopp.js'

// Händelsen, auktionen och minispelets resultat är tre skärmar: bara en syns åt gången.
async function onlyShows(screen: Page, which: 'händelse' | 'auktion' | 'resultat') {
  const parts = {
    händelse: screen.locator('.story'),
    auktion: screen.locator('.auktion'),
    resultat: screen.locator('.bokstavsgroten, .resultat')
  }
  for (const [name, part] of Object.entries(parts)) {
    if (name !== which) await expect(part, `${which}: ${name}`).toHaveCount(0)
  }
}

// #946: vad som har hänt är en egen skärm efter Would you rather, och auktionen visar bara auktionen.
test('efter Would you rather läser berättaren vad som har hänt på en egen skärm, sedan kommer auktionen', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  const clip = tv.waitForResponse(response => /\/audio\/berattare-larm-.+\.mp3$/.test(response.url()))
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()

  const alarm = tv.locator('.story')
  await expect(alarm).toContainText('slår larm!')
  await onlyShows(tv, 'händelse')
  expect((await clip).ok()).toBe(true)
  await expect(tv.getByRole('button', { name: 'Hoppa vidare' })).toBeVisible()
  await expect(tv.getByRole('heading', { name: 'Nisseauktion' })).toHaveCount(0)
  // Texten står en gång, inte också i berättarens ruta.
  await expect(tv.locator('.narration-caption')).toHaveCount(0)
  for (const phone of phones) {
    await expect(phone.getByRole('button', { name: 'Klar', exact: true })).toBeVisible()
    await expect(phone.getByRole('button', { name: 'Nästa', exact: true })).toHaveCount(0)
    await expect(phone.locator('.game')).not.toContainText('slår larm')
    await onlyShows(phone, 'händelse')
  }
  expect(await violations(tv), 'TV händelse').toEqual([])
  expect(await violations(phones[0]), 'mobil händelse').toEqual([])
  await expectNothingCut(tv, 'TV händelse')
  await expectNothingCut(phones[0], 'mobil händelse')
  await expectMobileFit(phones[0])

  for (const phone of phones) await phone.getByRole('button', { name: 'Klar', exact: true }).click()
  await expect(tv.getByRole('heading', { name: 'Nisseauktion' })).toBeVisible()
  await expect(tv.getByText('slår larm')).toHaveCount(0)
  await expect(tv.locator('.narration-caption')).toHaveCount(0)
  for (const phone of phones) await expect(phone.getByRole('button', { name: 'Avstå' })).toBeVisible()
  await expectNothingCut(tv, 'TV auktion')
  for (const screen of [tv, ...phones]) await onlyShows(screen, 'auktion')

  // Efter ett minispel: först resultatet, sedan auktionen för sig.
  await jump(tv, 'letters')
  await expect(tv.getByRole('heading', { name: 'Bokstavsgröten' })).toBeVisible()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await expect(tv.locator('.bokstavsgroten')).toContainText('Klart!')
  await onlyShows(tv, 'resultat')
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över väntetiden' }).click()
  await expect(tv.getByRole('heading', { name: 'Nisseauktion' })).toBeVisible()
  for (const screen of [tv, ...phones]) await onlyShows(screen, 'auktion')
  for (const phone of phones) await phone.context().close()
})
