import { test, expect } from '@playwright/test'

// Fejkad AudioContext som räknar startade pip, eftersom ljud inte kan höras i testet.
const fake = () => {
  const w = window as unknown as { __beeps: number }
  w.__beeps = 0
  class Fake {
    state = 'running'
    currentTime = 0
    destination = {}
    resume() { return Promise.resolve() }
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (n: unknown) => n } }
    createOscillator() {
      return { frequency: { setValueAtTime() {} }, connect: (n: unknown) => n, start() { w.__beeps++ }, stop() {} }
    }
  }
  ;(window as unknown as { AudioContext: unknown }).AudioContext = Fake
}

async function startCharade(browser: import('@playwright/test').Browser, tv: import('@playwright/test').Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Klar' }).click()
  await phones[1].getByRole('button', { name: 'Nästa' }).click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  return phones
}

test('TV:ns ljudknapp slår av och på pipen vid charadens nedräkning', async ({ browser, page: tv }) => {
  await tv.addInitScript(fake)
  const phones = await startCharade(browser, tv)
  await expect(tv.getByLabel('Nedräkning')).toBeVisible()
  await expect.poll(() => tv.evaluate(() => (window as unknown as { __beeps: number }).__beeps)).toBeGreaterThan(0)
  await expect(tv.getByRole('button', { name: /Ljud på/ })).toBeVisible()
  for (const phone of phones) await phone.close()
})

test('TV:n är tyst när ljudet är avstängt', async ({ browser, page: tv }) => {
  await tv.addInitScript(fake)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  await tv.getByRole('button', { name: /Ljud på/ }).click()
  await expect(tv.getByRole('button', { name: /Ljud av/ })).toBeVisible()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Klar' }).click()
  await phones[1].getByRole('button', { name: 'Nästa' }).click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByLabel('Nedräkning')).toBeVisible()
  await tv.waitForTimeout(3500)
  expect(await tv.evaluate(() => (window as unknown as { __beeps: number }).__beeps)).toBe(0)
  for (const phone of phones) await phone.close()
})
