import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

// Fejkad Audio: klippet "spelas" i en sekund och tar sedan slut, som när alven pratat klart.
const fake = () => {
  const w = window as unknown as { Audio: unknown }
  w.Audio = class {
    src = ''
    duration = 1
    currentTime = 0
    onplaying: (() => void) | null = null
    onended: (() => void) | null = null
    onpause: (() => void) | null = null
    ontimeupdate: (() => void) | null = null
    constructor(src = '') { this.src = src }
    play() {
      setTimeout(() => this.onplaying?.(), 0)
      setTimeout(() => { this.currentTime = 0.5; this.ontimeupdate?.() }, 300)
      if (this.src.includes('berattare-intro')) setTimeout(() => this.onended?.(), 1200)
      return Promise.resolve()
    }
    pause() { this.onpause?.() }
  }
}

test('introt: texten skrivs ut medan alven pratar och Would you rather startar i mobilerna när alven är klar', async ({ browser, page: tv }) => {
  await tv.addInitScript(fake)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByLabel(/Välkomna till Tomteland/)).toBeVisible()
  for (const phone of phones) {
    await expect(phone.getByText('Titta på TV:n. Alven berättar.')).toBeVisible()
    await expect(phone.getByRole('button', { name: 'Klar' })).toHaveCount(0)
  }
  // Alven pratar klart: alla nissar och bybor presenteras, sedan går mobilerna vidare utan tryck.
  await expect(tv.getByText('Nissarna', { exact: true })).toBeVisible()
  await expect(tv.locator('.cast figcaption')).toContainText(/hjälper till hos|är granne med/)
  await expect(tv.getByText('Byborna', { exact: true })).toBeVisible({ timeout: 10000 })
  await expect(tv.locator('[data-bybo]')).toBeVisible()
  // Efter introt spelas Would you rather innan första rundan.
  for (const screen of [tv, ...phones]) await expect(screen.getByText(/fråga 1 av 8/i)).toBeVisible({ timeout: 20000 })
  for (const phone of phones) await phone.close()
})
