import { test, expect } from '@playwright/test'
import { skipIntro, expectPlayers } from './helpers.js'
import { joinGame } from './intro.js'

// #163 – webbläsaren kan inte garantera en privat ljudutgång.
test('privat läsning kräver eget tryck även efter återanslutning och uppläsning kräver separat tryck', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    // Ersätter ljudobjektet helt, så testet inte beror på webbläsarens mp3-stöd. Räknar klipp och låter dem ta slut.
    await phone.addInitScript(() => {
      const played: string[] = []
      const pulses: number[] = []
      Object.assign(window, { pulses })
      Object.defineProperty(navigator, 'vibrate', { value: (ms: number) => { pulses.push(ms); return true } })
      ;(window as unknown as { played: string[] }).played = played
      class FakeAudio {
        src = ''
        volume = 1
        currentTime = 0
        onended: (() => void) | null = null
        onerror: (() => void) | null = null
        play() {
          played.push(this.src)
          setTimeout(() => this.onended?.(), 100)
          return Promise.resolve()
        }
        pause() {}
      }
      ;(window as unknown as { Audio: unknown }).Audio = FakeAudio
    })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await skipIntro(tv)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  const actor = phones[0]
  await expect(actor.getByRole('button', { name: 'Redo', exact: true })).toBeVisible()
  const ready = actor.getByRole('button', { name: 'Redo', exact: true })
  const prompt = actor.getByTestId('charade-prompt')
  await expect(prompt).toHaveCount(0)
  for (const other of [tv, phones[1]]) {
    await expect(other.getByRole('button', { name: 'Redo', exact: true })).toHaveCount(0)
    await expect(other.getByTestId('charade-prompt')).toHaveCount(0)
  }
  // Två gemensamma övergångar (WYR och förberedelse), ingen privat signal.
  for (const phone of phones) {
    expect(await phone.evaluate(() => (window as unknown as { pulses: number[] }).pulses)).toEqual([120, 120])
  }
  const listen = actor.getByRole('button', { name: /Läs upp/ })
  // Före redo läser ljudknappen bara hur man blir redo (#790), inte uppdraget.
  const howTo = actor.locator('.ready-row').getByRole('button', { name: /Läs upp/ })
  await expect(howTo).toHaveCount(1)
  await expect(listen).toHaveCount(1)
  await ready.click()
  await expect(prompt).toBeVisible()
  const text = await prompt.innerText()
  await expect(listen).toBeInViewport()
  // #289: uppläsningen startas med en liten ljudsymbol, inget annat.
  await expect(listen).toHaveText('')
  expect((await listen.boundingBox())!.width).toBeLessThanOrEqual(56)
  expect(await actor.evaluate(() => (window as unknown as { played: string[] }).played)).toEqual([])
  await listen.click()
  await expect.poll(() => actor.evaluate(() => (window as unknown as { played: string[] }).played.at(-1)), { timeout: 8000 }).toMatch(/charad-uppdrag-/)
  await actor.reload()
  await expect(ready).toBeVisible()
  await expect(howTo).toHaveCount(1)
  await expect(listen).toHaveCount(1)
  await expect(actor.locator('body')).not.toContainText(text)
  await ready.click()
  await expect(prompt).toHaveText(text)
  for (const phone of phones) await phone.close()
})
