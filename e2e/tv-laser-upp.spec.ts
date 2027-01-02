import { test, expect, type Page } from '@playwright/test'
import { expectPlayers } from './helpers.js'
import { jump } from './hopp.js'
import { joinGame } from './intro.js'

// Ägaren 2027-01-02 (#1407): TV:n läser själv upp det som gäller alla. Mobilen läser bara efter ett tryck.
// Låtsasljudet skriver upp klippen och spelar klart direkt.
async function fakeAudio(page: Page) {
  await page.addInitScript(() => {
    const played: string[] = []
    Object.assign(window, { played, Audio: class extends EventTarget {
      src: string
      volume = 1
      preload = ''
      paused = true
      ended = false
      currentTime = 0
      duration = 1
      onended: (() => void) | null = null
      constructor(src = '') { super(); this.src = src }
      play() {
        played.push(this.src.replace(/^.*\/audio\/|\.mp3$/g, ''))
        this.paused = this.ended = false
        setTimeout(() => { this.paused = this.ended = true; this.onended?.() }, 50)
        return Promise.resolve()
      }
      pause() { this.paused = true }
    } })
  })
}
const played = (page: Page) => page.evaluate(() => (window as unknown as { played: string[] }).played)

async function start(tv: Page) {
  await fakeAudio(tv)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await tv.context().browser()!.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await fakeAudio(phone)
    await joinGame(phone, url)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  return phones
}

test('Reaktionsfoto: TV:n läser frasen och vad man ska göra, mobilen läser efter ett tryck', async ({ page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(60000)
  const phones = await start(tv)
  const before = (await played(phones[0]!)).length
  await jump(tv, 'reaction')
  const phrase = await tv.getByTestId('fras').innerText()
  await expect.poll(async () => (await played(tv)).at(-1)).toMatch(/^reaktion-\d+$/)
  const clip = (await played(tv)).at(-1)!
  // Mobilen visar samma fras och är tyst tills man trycker.
  await expect(phones[0]!.getByTestId('fras')).toHaveText(phrase)
  expect(await played(phones[0]!)).toHaveLength(before)
  await phones[0]!.getByRole('button', { name: 'Läs upp', exact: true }).click()
  await expect.poll(async () => (await played(phones[0]!)).at(-1)).toBe(clip)
  // När fotona ska tas: vad man ska göra, och frasen en gång till.
  await expect.poll(async () => (await played(tv)).slice(-2), { timeout: 15000 }).toEqual(['reaktion-ta-bild', clip])
  expect((await played(tv)).filter(name => name === clip)).toHaveLength(2)
  for (const phone of phones) await phone.close()
})

test('TV:n läser själv upp instruktionerna i de andra spelen, men inte när ljudet är av', async ({ page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(90000)
  const phones = await start(tv)
  for (const [place, clip] of [['timing', /^gissa-tiden-tv$/], ['sorting', /^sorteringskampen-instruktion$/], ['balloons', /^berattare-ballong$/], ['bet', /^saker-tv-satsa$/], ['wyr', /^wyr-fraga-/]] as const) {
    await jump(tv, place)
    await expect.poll(async () => (await played(tv)).some(name => clip.test(name)), { message: place }).toBe(true)
  }
  await tv.getByRole('button', { name: 'Ljud på. Tryck för att stänga av' }).click()
  // Hoppet laddar om TV:n, så listan börjar om. Valet av ljud finns kvar.
  await jump(tv, 'reaction')
  await expect(tv.getByTestId('fras')).toBeVisible()
  await tv.waitForTimeout(500)
  expect(await played(tv)).toEqual([])
  for (const phone of phones) await phone.close()
})
