import { test, expect } from '@playwright/test'
import { skipIntro, expectPlayers, violations } from './helpers.js'
import { joinGame } from './intro.js'

test('Julcharader för två: två charader var, poäng och 50 var till båda, utan att visa uppdraget för gissaren eller TV:n', async ({ browser, page: tv }) => {
  test.setTimeout(150000)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByLabel(/Välkomna till Tomteland/)).toBeVisible()
  await skipIntro(tv)
  // Första charaden är minispel 2: Would you rather är slut och bybon har slagit larm.
  await expect(tv.getByText(/slår larm/)).toBeVisible()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  const prompt = phones[0].getByTestId('charade-prompt')
  for (const screen of [tv, ...phones]) await expect(screen.getByLabel('Nedräkning')).toBeVisible()
  await expect(prompt).toHaveCount(0)
  await phones[0].getByRole('button', { name: 'Jag är redo' }).click()
  await expect(prompt).toBeVisible()
  for (const other of [tv, phones[1]]) {
    await expect(other.getByText('Julcharader')).toBeVisible()
    await expect(other.locator('body')).not.toContainText(await prompt.innerText())
  }
  const guess = phones[0].getByRole('button', { name: /gissade rätt$/ }).first()
  const winner = (await guess.innerText()).replace(/ gissade rätt$/, '')
  await guess.click()
  for (const screen of [tv, ...phones]) await expect(screen.getByText(winner + ' gissade rätt först!')).toBeVisible()
  await expect(phones[1].getByRole('button', { name: 'Överklaga' })).toBeVisible()
  await expect(phones[0].getByRole('button', { name: 'Överklaga' })).toHaveCount(0)
  await expect(tv.getByRole('button', { name: 'Överklaga' })).toHaveCount(0)
  // Båda får ett poäng, och nästa charad börjar. Inga lag (#577).
  await expect(tv.getByText('Omgång 2 av 4')).toBeVisible({ timeout: 15000 })
  const points = tv.getByRole('list', { name: 'Poängen' }).getByRole('listitem')
  await expect(points).toHaveCount(2)
  for (const item of await points.all()) await expect(item).toContainText('1 poäng')
  for (const phone of phones) await expect(phone.getByTestId('own-team')).toHaveText('Du har 1 poäng och 50 tomtepengar')
  expect(await violations(tv), 'TV poäng').toEqual([])
  expect(await violations(phones[0]), 'mobil gissar').toEqual([])
  for (const turn of [2, 3, 4]) {
    await expect(tv.getByText(`Omgång ${turn} av 4`)).toBeVisible({ timeout: 15000 })
    const actor = phones[(turn - 1) % 2]
    await actor.getByRole('button', { name: 'Jag är redo' }).click()
    await actor.getByRole('button', { name: /gissade rätt$/ }).click()
  }
  for (const screen of [tv, ...phones]) await expect(screen.getByText(/delar segern!/)).toBeVisible({ timeout: 15000 })
  for (const phone of phones) await expect(phone.getByText('Du fick 200 tomtepengar i julcharaderna.')).toBeVisible()
  expect(await violations(tv), 'TV slutresultat').toEqual([])
  expect(await violations(phones[0]), 'mobil slutresultat').toEqual([])
  for (const screen of [tv, ...phones]) {
    // Poäng och använda fördelar (#760). Mobilen visar dem direkt, TV:n efter en stund.
    await expect(screen.getByRole('region', { name: 'Resultat och poäng' })).toContainText(winner + ' +200 · totalt 200', { timeout: 25000 })
  }
  for (const phone of phones) await phone.close()
})

test('Protest startar en omröstning och underkänt val går tillbaka till den som visade, vars nya val är slutgiltigt', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2, 3]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await skipIntro(tv)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await phones[0].getByRole('button', { name: 'Jag är redo' }).click()
  await phones[0].getByRole('button', { name: /gissade rätt$/ }).first().click()
  await phones[1].getByRole('button', { name: 'Överklaga' }).click()
  await expect(phones[2].getByText('Stämmer valet?')).toBeVisible()
  await expect(phones[1].getByText('Stämmer valet?')).toHaveCount(0)
  await expect(phones[0].getByText(/röstar om/)).toBeVisible()
  await phones[2].getByRole('button', { name: 'Stämmer inte' }).click()
  await expect(phones[0].getByText('Tiden är slut. Tryck på nissen som gissade rätt.')).toBeVisible()
  await phones[0].getByRole('button', { name: /gissade rätt$/ }).first().click()
  // Det nya valet är slutgiltigt: två poäng delas ut och nästa charad börjar.
  await expect(tv.getByText('Omgång 2 av 6')).toBeVisible()
  await expect(tv.getByRole('list', { name: 'Poängen' }).getByRole('listitem').filter({ hasText: '1 poäng' })).toHaveCount(2)
  for (const phone of phones) await phone.close()
})

test('med 30 spelare på 320 × 568 går den sista nissen att skrolla till och välja i rutnätet', async ({ browser, page: tv }) => {
  test.setTimeout(240000)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: import('@playwright/test').Page[] = []
  for (let count = 1; count <= 30; count++) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await skipIntro(tv)
  await expect(tv.getByText(/slår larm/)).toBeVisible()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  // 30 spelare spelar i lag (#554): den som visar lottas, så mobilen letas upp. Laget har tio, alltså nio att välja.
  let actor = phones[0]
  await expect.poll(async () => {
    for (const phone of phones) {
      if (!await phone.getByRole('button', { name: 'Jag är redo' }).isVisible()) continue
      actor = phone
      return true
    }
    return false
  }, { timeout: 30000 }).toBe(true)
  await actor.getByRole('button', { name: 'Jag är redo' }).click()
  const guesses = actor.getByRole('button', { name: /gissade rätt$/ })
  await expect(guesses.first()).toBeVisible()
  const count = await guesses.count()
  expect(count).toBeGreaterThan(3)
  const sideways = await actor.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(sideways).toBe(false)
  const scrolls = await actor.locator('.elf-picker').evaluate(el => el.scrollHeight > el.clientHeight)
  expect(scrolls).toBe(true)
  // Tryckytor på mobil är minst 48 × 48 CSS-pixlar (beslut 2026-12-24).
  const smallest = await guesses.evaluateAll(els => Math.min(...els.flatMap(el => {
    const style = getComputedStyle(el), box = el.getBoundingClientRect()
    return [parseFloat(style.minWidth), parseFloat(style.minHeight), box.width, box.height]
  })))
  expect(smallest).toBeGreaterThanOrEqual(48)
  // Ansiktena är minst lika stora som före rutnätet (64 px), så att man känner igen nissen.
  const face = await actor.locator('.elf-picker svg').first().boundingBox()
  expect(Math.min(face!.width, face!.height)).toBeGreaterThanOrEqual(64)
  const last = guesses.last()
  await last.scrollIntoViewIfNeeded()
  await expect(last).toBeInViewport()
  const winner = (await last.innerText()).replace(/ gissade rätt$/, '')
  await last.click()
  await expect(tv.getByText(winner + ' gissade rätt först!')).toBeVisible()
  for (const phone of phones) await phone.close()
})
