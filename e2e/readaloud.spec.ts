import { test, expect } from '@playwright/test'

// #46 – uppläsningen ska kunna startas om så många gånger spelaren behöver.
test('uppläsningsknappen läser upp uppdraget igen vid varje tryck', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    // Ersätter ljudobjektet helt, så testet inte beror på webbläsarens mp3-stöd. Räknar klipp och låter dem ta slut.
    await phone.addInitScript(() => {
      const played: string[] = []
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
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Klar' }).click()
  await phones[1].getByRole('button', { name: 'Nästa' }).click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  const actor = phones[0]
  await expect(actor.getByTestId('charade-prompt')).toBeVisible()
  const count = () => actor.evaluate(() => (window as unknown as { played: string[] }).played.length)
  const button = actor.getByRole('button', { name: /Läs upp/ })
  const sources = () => actor.evaluate(() => (window as unknown as { played: string[] }).played.map(src => src.split('/').pop()))
  // Varje tryck: tystnad som låser upp ljudet, 2 sekunders väntan, sedan instruktionen och uppdraget.
  for (const presses of [1, 2, 3]) {
    await button.click()
    await expect.poll(count, { timeout: 8000 }).toBe(presses * 3)
    await expect(button).toBeVisible()
  }
  const all = await sources()
  for (const press of [0, 1, 2]) {
    expect(all[press * 3]).toBe('tystnad.mp3')
    expect(all[press * 3 + 1]).toBe('charad-visa.mp3')
    expect(all[press * 3 + 2]).toMatch(/^charad-uppdrag-\d+\.mp3$/)
  }
  for (const phone of phones) await phone.close()
})
