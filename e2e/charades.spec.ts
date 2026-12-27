import { test, expect, type Page } from '@playwright/test'
import { goOn, skipIntro, expectPlayers, violations } from './helpers.js'
import { joinGame } from './intro.js'

// Den som visar säger att hen är redo, och gissaren trycker på det rätta bildkortet när klockan går (#906).
async function rightGuess(actor: Page, guesser: Page) {
  await actor.getByRole('button', { name: 'Redo', exact: true }).click()
  const phrase = await actor.getByTestId('charade-prompt').innerText()
  await guesser.getByRole('button', { name: phrase, exact: true }).click({ timeout: 20000 })
  return phrase
}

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
  // Första charaden är minispel 2. Larmet har haft sin egen skärm och står inte kvar (#946).
  await expect(tv.getByText(/slår larm/)).toHaveCount(0)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  const prompt = phones[0].getByTestId('charade-prompt')
  for (const screen of [tv, ...phones]) await expect(screen.getByLabel('Nedräkning')).toBeVisible()
  await expect(prompt).toHaveCount(0)
  await phones[0].getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(prompt).toBeVisible()
  for (const other of [tv, phones[1]]) {
    await expect(other.getByText('Julcharader')).toBeVisible()
    await expect(other.locator('body')).not.toContainText(await prompt.innerText())
  }
  const phrase = await prompt.innerText()
  const cards = phones[1].locator('.kort-rutnat .kort')
  await expect(cards).toHaveCount(20, { timeout: 20000 })
  await expect(tv.locator('.kort')).toHaveCount(0)
  await expect(phones[0].locator('.kort')).toHaveCount(0)
  expect(await violations(phones[1]), 'mobil bildkort').toEqual([])
  // #928: högtalaren läser upp kortet utan att gissa. Ett fel kort får inget lås av att läsas upp.
  const other = phones[1].locator(`.kort-rutnat .kort:not([aria-label="${phrase}"])`).first()
  const otherText = await other.getAttribute('aria-label')
  const clip = phones[1].waitForRequest(/\/audio\/charad-uppdrag-\d+\.mp3/)
  await phones[1].getByRole('button', { name: `Lyssna på: ${otherText}`, exact: true }).click()
  await clip
  await expect(cards).toHaveCount(20)
  await expect(phones[1].getByText(/Fel svar/)).toHaveCount(0)
  // Fel kort: alternativen försvinner i tio sekunder.
  await phones[1].locator(`.kort-rutnat .kort:not([aria-label="${phrase}"])`).first().click()
  await expect(phones[1].getByText(/Fel svar/)).toBeVisible()
  await expect(cards).toHaveCount(0)
  await expect(cards).toHaveCount(20, { timeout: 15000 })
  await phones[1].getByRole('button', { name: phrase, exact: true }).click()
  for (const screen of [tv, ...phones]) await expect(screen.getByText(/gissade rätt först!/)).toBeVisible()
  await expect(tv.getByText('Det var: ' + phrase)).toBeVisible()
  const winner = (await tv.getByText(/gissade rätt först!/).innerText()).replace(' gissade rätt först!', '')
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
    await rightGuess(phones[(turn - 1) % 2], phones[turn % 2])
  }
  for (const screen of [tv, ...phones]) await expect(screen.getByText(/delar segern!/)).toBeVisible({ timeout: 15000 })
  for (const phone of phones) await expect(phone.getByText('Du fick 200 tomtepengar i julcharaderna.')).toBeVisible()
  expect(await violations(tv), 'TV slutresultat').toEqual([])
  expect(await violations(phones[0]), 'mobil slutresultat').toEqual([])
  // Poäng och använda fördelar har en egen skärm efter utfallet (#760).
  await goOn(tv)
  for (const screen of [tv, ...phones]) {
    await expect(screen.getByRole('region', { name: 'Resultat och poäng' })).toContainText(winner + ' +200 · totalt 200')
  }
  for (const phone of phones) await phone.close()
})

test('med tre spelare vinner den första som väljer rätt kort', async ({ browser, page: tv }) => {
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
  await rightGuess(phones[0], phones[2])
  await expect(tv.getByText('Omgång 2 av 6')).toBeVisible()
  await expect(tv.getByRole('list', { name: 'Poängen' }).getByRole('listitem').filter({ hasText: '1 poäng' })).toHaveCount(2)
  for (const phone of phones) await phone.close()
})

test('med 30 spelare på 320 × 568 går det sista bildkortet att skrolla till, och det rätta att välja', async ({ browser, page: tv }) => {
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
  await expect(tv.getByText(/slår larm/)).toHaveCount(0)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  // 30 spelare spelar i lag (#554): den som visar lottas, så mobilen letas upp. Laget har tio, alltså nio att välja.
  let actor = phones[0]
  await expect.poll(async () => {
    for (const phone of phones) {
      if (!await phone.getByRole('button', { name: 'Redo', exact: true }).isVisible()) continue
      actor = phone
      return true
    }
    return false
  }, { timeout: 30000 }).toBe(true)
  await actor.getByRole('button', { name: 'Redo', exact: true }).click()
  const phrase = await actor.getByTestId('charade-prompt').innerText()
  let guesser = phones[0]
  await expect.poll(async () => {
    for (const phone of phones) {
      if (!await phone.locator('.kort').first().isVisible()) continue
      guesser = phone
      return true
    }
    return false
  }, { timeout: 30000 }).toBe(true)
  const cards = guesser.locator('.kort-rutnat .kort')
  await expect(cards).toHaveCount(20)
  const sideways = await guesser.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(sideways).toBe(false)
  expect(await guesser.locator('.kort-rutnat').evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true)
  // Tryckytor på mobil är minst 48 × 48 CSS-pixlar (beslut 2026-12-24).
  const smallest = await cards.evaluateAll(els => Math.min(...els.flatMap(el => {
    const box = el.getBoundingClientRect()
    return [box.width, box.height]
  })))
  expect(smallest).toBeGreaterThanOrEqual(48)
  await cards.last().scrollIntoViewIfNeeded()
  await expect(cards.last()).toBeInViewport()
  const right = guesser.getByRole('button', { name: phrase, exact: true })
  await right.scrollIntoViewIfNeeded()
  await right.click()
  await expect(tv.getByText(/gissade rätt först!/)).toBeVisible()
  for (const phone of phones) await phone.close()
})
