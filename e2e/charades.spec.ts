import { test, expect, type Page } from '@playwright/test'
import { goOn, skipIntro, expectPlayers, violations, redoRound } from './helpers.js'
import { joinGame } from './intro.js'

// Alla trycker Klar på resultatet efter en charad (#974).
async function klar(phones: Page[]) {
  for (const phone of phones) await phone.getByRole('button', { name: 'Klar', exact: true }).click()
}

// Den som visar säger att hen är redo, och gissaren trycker på det rätta bildkortet när klockan går (#906).
async function rightGuess(actor: Page, guesser: Page) {
  await actor.getByRole('button', { name: 'Redo', exact: true }).click()
  const phrase = await actor.getByTestId('charade-prompt').innerText()
  await guesser.getByRole('button', { name: phrase, exact: true }).click({ timeout: 20000 })
  return phrase
}

test('Julcharader för två: tre charader var, poäng efter tiden och lika mycket till båda efteråt, utan att visa uppdraget för gissaren eller TV:n', async ({ browser, page: tv }) => {
  test.setTimeout(210000)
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
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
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
  // Enda gissaren hade rätt: TV:n visar svaret och listan tills båda har tryckt Klar (#974).
  await expect(tv.getByText('Det var: ' + phrase)).toBeVisible()
  // Poängen går på tiden (#1218): efter felsvarets lås är den under 80.
  await expect(tv.getByRole('list', { name: 'Rätt gissat' })).toContainText(/\+[67]\d poäng/)
  // Mobilen har bara det egna och hänvisar till TV:n (#981).
  const mine = phones[1].getByText(/Du gissade rätt: \+\d+ poäng/)
  await expect(mine).toBeVisible()
  const first = (await mine.textContent())!.match(/\d+/)![0]
  for (const phone of phones) {
    await expect(phone.getByText('Titta på TV:n.')).toBeVisible()
    await expect(phone.getByRole('list', { name: 'Rätt gissat' })).toHaveCount(0)
    await expect(phone.getByText('Det var:')).toHaveCount(0)
  }
  expect(await violations(tv), 'TV charadresultat').toEqual([])
  expect(await violations(phones[0]), 'mobil charadresultat').toEqual([])
  await klar(phones)
  await redoRound(tv, phones, 2, 6)
  await expect(tv.getByText('Omgång 2 av 6')).toBeVisible()
  await expect(phones[0].getByTestId('own-points')).toHaveText('Du har 0 poäng')
  await expect(phones[1].getByTestId('own-points')).toHaveText(`Du har ${first} poäng`)
  for (const turn of [2, 3, 4, 5, 6]) {
    await expect(tv.getByText(`Omgång ${turn} av 6`)).toBeVisible({ timeout: 15000 })
    await rightGuess(phones[(turn - 1) % 2]!, phones[turn % 2]!)
    if (turn < 6) {
      await klar(phones)
      await redoRound(tv, phones, turn + 1, 6)
    }
  }
  await expect(tv.getByText('Julcharaderna är slut.')).toBeVisible({ timeout: 15000 })
  // Båda har visat och får därför lika mycket som den bästa gissaren. Tre gissningar ger högst 240.
  const paid = phones[0].getByText(/Du fick \d+ tomtepengar i julcharaderna\./)
  await expect(paid).toBeVisible()
  const top = Number((await paid.textContent())!.match(/\d+/)![0])
  expect(top).toBeGreaterThan(180)
  expect(top).toBeLessThanOrEqual(240)
  for (const phone of phones) await expect(phone.getByText(`Du fick ${top} tomtepengar i julcharaderna.`)).toBeVisible()
  expect(await violations(tv), 'TV slutresultat').toEqual([])
  expect(await violations(phones[0]), 'mobil slutresultat').toEqual([])
  // Poäng och använda fördelar har en egen skärm efter utfallet (#760).
  await goOn(tv)
  await expect(tv.getByRole('region', { name: 'Resultat och poäng' }).getByRole('cell', { name: `+${top}`, exact: true })).toHaveCount(2)
  for (const phone of phones) {
    await expect(phone.getByRole('region', { name: 'Resultat och poäng' })).toContainText(`Du fick +${top}`)
    await expect(phone.getByRole('region', { name: 'Resultat och poäng' }).getByRole('listitem')).toHaveCount(0)
  }
  for (const phone of phones) await phone.close()
})

test('med tre spelare slutar charaden när båda gissarna har valt rätt kort', async ({ browser, page: tv }) => {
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
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await skipIntro(tv)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  const phrase = await rightGuess(phones[0]!, phones[2]!)
  // Den som gissat rätt väntar, och TV:n visar hen i listan medan de andra gissar.
  await expect(phones[2]!.getByText('Ditt svar är inskickat')).toBeVisible()
  await expect(phones[2]!.locator('.kort')).toHaveCount(0)
  await expect(tv.getByRole('list', { name: 'Rätt gissat' }).getByRole('listitem')).toHaveCount(1)
  await expect(tv.getByText('Det var: ' + phrase)).toHaveCount(0)
  await phones[1]!.getByRole('button', { name: phrase, exact: true }).click()
  await expect(tv.getByText('Det var: ' + phrase)).toBeVisible()
  await expect(tv.getByRole('list', { name: 'Rätt gissat' }).getByRole('listitem')).toHaveCount(2)
  await klar(phones)
  await expect(tv.getByText('Omgång 2 av 6')).toBeVisible()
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
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await skipIntro(tv)
  await expect(tv.getByText(/slår larm/)).toHaveCount(0)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  // Den som visar lottas, så mobilen letas upp när förberedelsen är över.
  await expect(tv.getByText(/Omgång 1 av 6/)).toBeVisible()
  let actor = phones[0]
  await expect.poll(async () => {
    for (const phone of phones) {
      if (!await phone.getByText('Se till att bara du ser skärmen.').isVisible()) continue
      actor = phone
      return true
    }
    return false
  }, { timeout: 30000 }).toBe(true)
  await actor.getByRole('button', { name: 'Redo', exact: true }).click()
  const phrase = await actor.getByTestId('charade-prompt').innerText()
  // Ägaren 2026-12-27: tre lag visar samtidigt. Gissaren måste höra till samma lag som den som visar här.
  const team = (await actor.getByText(/Du är med i/).first().innerText()).match(/Lag \d/)![0]
  const name = (await tv.locator('.charad-lag section', { hasText: team }).locator('p').first().innerText()).match(/· (.+) visar/)![1]!
  let guesser = phones[0]
  await expect.poll(async () => {
    for (const phone of phones) {
      if (!await phone.getByText('Vad visar ' + name + '?').isVisible()) continue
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
  await expect(tv.getByRole('list', { name: 'Rätt gissat' }).getByRole('listitem')).toHaveCount(1)
  for (const phone of phones) await phone.close()
})
