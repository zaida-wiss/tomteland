import { test, expect, type Page } from '@playwright/test'
import { skipIntro, violations, expectPlayers } from './helpers.js'
import { joinGame } from './intro.js'
import { fyll } from './manga.js'
import { jump } from './hopp.js'

// Mobilen som har fått bildkort, alltså en lagkamrat till den som visar. Klockan måste gå först.
async function guesserAmong(phones: Page[]) {
  let guesser: Page | undefined
  await expect.poll(async () => {
    for (const phone of phones) if (await phone.locator('.kort').first().isVisible()) guesser = phone
    return !!guesser
  }, { timeout: 20000 }).toBe(true)
  return guesser!
}

// Lagspel i julcharader (#554). Fyra mobiler ger två lag om två. Lagen lottas, så testet läser dem på skärmarna.
async function join(browser: import('@playwright/test').Browser, tv: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2, 3, 4]) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await skipIntro(tv)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByLabel('Nedräkning')).toBeVisible()
  return phones
}

// Den som visar har knappen "Redo" efter nedräkningen.
async function actorAmong(phones: Page[]) {
  let actor: Page | undefined
  await expect.poll(async () => {
    for (const phone of phones) if (await phone.getByRole('button', { name: 'Redo', exact: true }).isVisible()) actor = phone
    return !!actor
  }).toBe(true)
  return actor!
}

test('TV:n visar lagen, varje mobil visar sitt lag, och varje rätt gissning ger laget 50 var', async ({ browser, page: tv }) => {
  test.setTimeout(300000)
  const phones = await join(browser, tv)
  const teams = tv.getByRole('list', { name: 'Lagen' }).getByRole('listitem').filter({ hasText: 'Lag' })
  await expect(teams).toHaveCount(2)
  await expect(teams.filter({ hasText: 'Visar nu' })).toHaveCount(1)
  for (const phone of phones) await expect(phone.getByTestId('own-team')).toHaveText(/Du är i lag [12]/)

  // Fyra omgångar. Lag 1 gissar rätt, lag 2 får ingen rätt: omgång 2 och 4 hoppar TV:n inte över utan väntar ut.
  for (const turn of [1, 3]) {
    await expect(tv.getByText(`Omgång ${turn} av 4`)).toBeVisible({ timeout: 20000 })
    const actor = await actorAmong(phones)
    await actor.getByRole('button', { name: 'Redo', exact: true }).click()
    const prompt = actor.getByTestId('charade-prompt')
    await expect(prompt).toBeVisible()
    await expect(tv.locator('body')).not.toContainText(await prompt.innerText())
    // Bara det egna laget får bildkort: en lagkamrat (#906).
    const guesser = await guesserAmong(phones)
    for (const other of phones) if (other !== guesser) await expect(other.locator('.kort')).toHaveCount(0)
    await expect(tv.locator('.kort')).toHaveCount(0)
    const phrase = await prompt.innerText()
    expect(await violations(tv), 'TV lagspel').toEqual([])
    expect(await violations(actor), 'mobil visar').toEqual([])
    expect(await violations(guesser), 'mobil gissar').toEqual([])
    await guesser.getByRole('button', { name: phrase, exact: true }).click()
    await expect(tv.getByText(/gissade rätt först!/)).toBeVisible()
    await expect(tv.getByText(`Omgång ${turn + 1} av 4`)).toBeVisible({ timeout: 20000 })
    // Rätt gissning ger hela laget 50 var direkt (#905).
    await expect(tv.getByRole('list', { name: 'Lagen' })).toContainText(`${turn === 1 ? 50 : 100} tomtepengar var`)
    // Ny omgång: uppdraget är dolt tills den som visar säger att hen är redo.
    const next = await actorAmong(phones)
    await expect(next.getByTestId('charade-prompt')).toHaveCount(0)
    await next.getByRole('button', { name: 'Redo', exact: true }).click()
    const answer = await next.getByTestId('charade-prompt').innerText()
    if (turn === 1) {
      // Lag 2 lämnar rundan utan poäng: tiden får gå ut i nästa omgång genom att TV:n väntar.
      await expect(tv.getByText('Omgång 3 av 4')).toBeVisible({ timeout: 150000 })
      await expect(tv.getByText('Det var: ' + answer)).toBeVisible()
    } else {
      await (await guesserAmong(phones)).getByRole('button', { name: answer, exact: true }).click({ timeout: 20000 })
    }
  }

  await expect(tv.getByRole('status').filter({ hasText: /delar segern|vinner!/ })).toBeVisible({ timeout: 20000 })
  await expect(tv.getByText(/var och en fick \d+ tomtepengar/).first()).toBeVisible()
  for (const phone of phones) await expect(phone.getByText(/Du fick \d+ tomtepengar|Du fick inga tomtepengar/)).toBeVisible()
  expect(await violations(tv), 'TV lagresultat').toEqual([])
  for (const phone of phones) await phone.close()
})

// Lagen ska gå att läsa hela vägen även med 30 spelare: innanför TV-bilden och ovanför berättarens textrad.
for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
  test(`laglistan ryms med 30 spelare på TV ${width}×${height}`, async ({ page: tv }) => {
    await tv.setViewportSize({ width, height })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const players = await fyll(tv, Array.from({ length: 30 }, (_, i) => i % 2 ? 'Mjölkmustaschmannen' : undefined))
    await jump(tv, 'charades-play')
    // Innehållet flyttas först en bildruta efter att spelarlistans höjd har mätts, så en lastad maskin får vänta in det.
    await expect.poll(async () => {
      const list = (await tv.getByRole('list', { name: 'Lagen' }).boundingBox())!
      const caption = (await tv.locator('.narration-caption').boundingBox())!
      return list.y + list.height - Math.min(caption.y, height)
    }).toBeLessThanOrEqual(0)
    for (const socket of players) socket.disconnect()
  })
}
