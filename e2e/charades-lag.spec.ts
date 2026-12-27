import { test, expect, type Page } from '@playwright/test'
import { skipIntro, violations, expectPlayers } from './helpers.js'
import { joinGame } from './intro.js'
import { fyll } from './manga.js'
import { jump } from './hopp.js'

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

// Den som visar har knappen "Jag är redo" efter nedräkningen.
async function actorAmong(phones: Page[]) {
  let actor: Page | undefined
  await expect.poll(async () => {
    for (const phone of phones) if (await phone.getByRole('button', { name: 'Jag är redo' }).isVisible()) actor = phone
    return !!actor
  }).toBe(true)
  return actor!
}

test('TV:n visar lagen, varje mobil visar sitt lag, och varje rätt gissning ger laget 50 var', async ({ browser, page: tv }) => {
  test.setTimeout(120000)
  const phones = await join(browser, tv)
  const teams = tv.getByRole('list', { name: 'Lagen' }).getByRole('listitem').filter({ hasText: 'Lag' })
  await expect(teams).toHaveCount(2)
  await expect(teams.filter({ hasText: 'Visar nu' })).toHaveCount(1)
  for (const phone of phones) await expect(phone.getByTestId('own-team')).toHaveText(/Du är i lag [12]/)

  // Fyra omgångar. Lag 1 gissar rätt, lag 2 får ingen rätt: omgång 2 och 4 hoppar TV:n inte över utan väntar ut.
  for (const turn of [1, 3]) {
    await expect(tv.getByText(`Omgång ${turn} av 4`)).toBeVisible({ timeout: 20000 })
    const actor = await actorAmong(phones)
    await actor.getByRole('button', { name: 'Jag är redo' }).click()
    const prompt = actor.getByTestId('charade-prompt')
    await expect(prompt).toBeVisible()
    await expect(tv.locator('body')).not.toContainText(await prompt.innerText())
    // Bara det egna laget går att välja: en lagkamrat.
    await expect(actor.getByRole('button', { name: /gissade rätt$/ })).toHaveCount(1)
    expect(await violations(tv), 'TV lagspel').toEqual([])
    expect(await violations(actor), 'mobil lagspel').toEqual([])
    await actor.getByRole('button', { name: /gissade rätt$/ }).click()
    await expect(tv.getByText(/gissade rätt först!/)).toBeVisible()
    await expect(tv.getByText(`Omgång ${turn + 1} av 4`)).toBeVisible({ timeout: 20000 })
    // Rätt gissning ger hela laget 50 var direkt (#905).
    await expect(tv.getByRole('list', { name: 'Lagen' })).toContainText(`${turn === 1 ? 50 : 100} tomtepengar var`)
    // Ny omgång: uppdraget är dolt tills den som visar säger att hen är redo.
    const next = await actorAmong(phones)
    await expect(next.getByTestId('charade-prompt')).toHaveCount(0)
    await next.getByRole('button', { name: 'Jag är redo' }).click()
    const guess = next.getByRole('button', { name: /gissade rätt$/ })
    await expect(guess).toHaveCount(1)
    if (turn === 1) {
      // Lag 2 lämnar rundan utan poäng: den som gissar överklagar det egna valet.
      // Knappen får inte blinka till innan sin fördröjning (#761): räkna varje gång den dyker upp.
      for (const phone of phones) await phone.evaluate(() => {
        const seen = window as unknown as { appeals: number }
        seen.appeals = 0
        let there = false
        new MutationObserver(() => {
          const now = !!document.querySelector('button.protest')
          if (now && !there) seen.appeals++
          there = now
        }).observe(document.body, { subtree: true, childList: true })
      })
      await guess.click()
      const appeal = async () => {
        for (const phone of phones) {
          const button = phone.getByRole('button', { name: 'Överklaga' })
          if (phone !== next && await button.isVisible()) return button
        }
      }
      await expect.poll(async () => !!await appeal(), { timeout: 8000 }).toBe(true)
      const appeals = async () => (await Promise.all(phones.map(phone => phone.evaluate(() => (window as unknown as { appeals: number }).appeals)))).reduce((sum, n) => sum + n, 0)
      await tv.waitForTimeout(2500)
      expect(await appeals(), 'Överklaga dyker upp en gång').toBe(1)
      await (await appeal())!.click()
      await expect(next.getByText('Tiden är slut. Tryck på nissen som gissade rätt.')).toBeVisible({ timeout: 15000 })
      // Inget nytt val: valtiden på 15 sekunder går ut.
    } else {
      await guess.click()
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
