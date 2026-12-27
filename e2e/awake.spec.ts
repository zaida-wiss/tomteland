import { test, expect, type Browser, type Page } from '@playwright/test'
import { joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

// Testgräns: webbläsarens publika gränssnitt för skärmlås (navigator.wakeLock)
// och det spelarna ser. Webbläsarens skärmlås ersätts av en fejk som räknar
// hur många lås sidan håller, eftersom en testwebbläsare saknar riktig skärm.
function fakeWakeLock() {
  const held: EventTarget[] = []
  const active = () => held.filter(s => !(s as unknown as { released: boolean }).released)
  // hide() gör som webbläsaren när sidan döljs: släpper låsen.
  const wake = {
    requests: 0, held: () => active().length,
    hide: () => active().forEach(s => (s as unknown as { release: () => void }).release())
  }
  Object.assign(window, { wake })
  Object.defineProperty(navigator, 'wakeLock', {
    configurable: true,
    value: {
      request: async (type: string) => {
        if (type !== 'screen') throw new TypeError(type)
        const sentinel = Object.assign(new EventTarget(), {
          type, released: false,
          release: async () => {
            if (sentinel.released) return
            sentinel.released = true
            sentinel.dispatchEvent(new Event('release'))
          }
        })
        wake.requests++
        held.push(sentinel)
        return sentinel
      }
    }
  })
}

type Wake = { held: () => number, hide: () => void }
const heldLocks = (page: Page) => page.evaluate(() => (window as unknown as { wake: Wake }).wake.held())

async function switchAppAndBack(page: Page) {
  await page.evaluate(() => {
    (window as unknown as { wake: Wake }).wake.hide()
    document.dispatchEvent(new Event('visibilitychange'))
  })
}

async function startGame(browser: Browser, tv: Page, setup: () => void) {
  await tv.addInitScript(setup)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const link = tv.getByRole('link', { name: 'Gå med' })
  await expect(link).toBeVisible()
  const url = new URL((await link.getAttribute('href'))!, tv.url()).href
  const phones = await Promise.all([0, 1].map(() => browser.newPage({ viewport: { width: 375, height: 800 } })))
  for (const phone of phones) await phone.addInitScript(setup)
  await Promise.all(phones.map(phone => joinGame(phone, url)))
  await expectPlayers(tv, 2)
  return phones
}

test('mobilen håller skärmen tänd redan i lobbyn, TV:n när spelet har startat', async ({ browser, page: tv }) => {
  const phones = await startGame(browser, tv, fakeWakeLock)
  expect(await heldLocks(tv)).toBe(0)
  for (const phone of phones) await expect.poll(() => heldLocks(phone)).toBe(1)

  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  for (const screen of [tv, ...phones]) {
    await expect(screen.getByTestId('phase')).toHaveText('Introduktion')
    await expect.poll(() => heldLocks(screen)).toBe(1)
  }
  for (const phone of phones) await phone.close()
})

test('mobilen begär skärmlåset igen när spelaren kommer tillbaka efter ett appbyte', async ({ browser, page: tv }) => {
  const phones = await startGame(browser, tv, fakeWakeLock)
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await expect.poll(() => heldLocks(phones[0])).toBe(1)

  await switchAppAndBack(phones[0])
  await expect.poll(() => heldLocks(phones[0])).toBe(1)
  for (const phone of phones) await phone.close()
})

test('mobilen släpper skärmlåset när spelaren har lämnat spelet', async ({ browser, page: tv }) => {
  const phones = await startGame(browser, tv, fakeWakeLock)
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  for (const phone of phones) await expect.poll(() => heldLocks(phone)).toBe(1)

  phones[1].once('dialog', dialog => dialog.accept())
  await phones[1].getByRole('button', { name: 'Lämna spelet' }).click()
  await expect(phones[1].getByRole('status')).toContainText('Du har lämnat spelet')
  await expect.poll(() => heldLocks(phones[1])).toBe(0)
  expect(await heldLocks(phones[0])).toBe(1)
  expect(await heldLocks(tv)).toBe(1)
  for (const phone of phones) await phone.close()
})

function withoutWakeLock() {
  delete (Navigator.prototype as { wakeLock?: unknown }).wakeLock
}

const fallbackVideo = (page: Page) => page.evaluate(() => [...document.querySelectorAll('video')]
  .filter(video => video.loop && video.muted && !video.paused).length)

test('enheter utan skärmlås spelar en dold ljudlös video i en loop', async ({ browser, page: tv }) => {
  const phones = await startGame(browser, tv, withoutWakeLock)
  await expect.poll(() => fallbackVideo(phones[0])).toBe(1)
  expect(await fallbackVideo(tv)).toBe(0)

  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  for (const screen of [tv, ...phones]) {
    await expect.poll(() => fallbackVideo(screen)).toBe(1)
    // Osynlig för spelaren men kvar i sidan, så att webbläsaren räknar den som uppspelad video.
    const box = await screen.locator('video:not(.overgang)').evaluate(video => {
      const { width, height } = video.getBoundingClientRect()
      return { width, height, opacity: getComputedStyle(video).opacity }
    })
    expect(box).toEqual({ width: 1, height: 1, opacity: '0' })
  }
  for (const phone of phones) await phone.close()
})

test('reservvideon stannar när spelaren har lämnat spelet', async ({ browser, page: tv }) => {
  const phones = await startGame(browser, tv, withoutWakeLock)
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await expect.poll(() => fallbackVideo(phones[1])).toBe(1)

  phones[1].once('dialog', dialog => dialog.accept())
  await phones[1].getByRole('button', { name: 'Lämna spelet' }).click()
  await expect(phones[1].getByRole('status')).toContainText('Du har lämnat spelet')
  await expect.poll(() => fallbackVideo(phones[1])).toBe(0)
  expect(await fallbackVideo(phones[0])).toBe(1)
  for (const phone of phones) await phone.close()
})

function refusedWakeLock() {
  Object.defineProperty(navigator, 'wakeLock', {
    configurable: true,
    value: { request: () => Promise.reject(new DOMException('Nekad', 'NotAllowedError')) }
  })
}

test('spelar reservvideon när webbläsaren nekar skärmlåset', async ({ browser, page: tv }) => {
  const phones = await startGame(browser, tv, refusedWakeLock)
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  for (const screen of [tv, ...phones]) await expect.poll(() => fallbackVideo(screen)).toBe(1)
  for (const phone of phones) await phone.close()
})

function nothingKeepsAwake() {
  delete (Navigator.prototype as { wakeLock?: unknown }).wakeLock
  HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('Nekad', 'NotAllowedError'))
}

test('uppmanar spelaren att stänga av skärmlåset när inget annat håller skärmen tänd', async ({ browser, page: tv }) => {
  const phones = await startGame(browser, tv, nothingKeepsAwake)
  const hint = /Stäng av automatiskt skärmlås/
  await expect(phones[0].getByText(hint)).toBeVisible()
  await expect(tv.getByText(hint)).toBeHidden()

  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  for (const screen of [tv, ...phones]) await expect(screen.getByText(hint)).toBeVisible()
  for (const phone of phones) await phone.close()
})

test('mobilen begär skärmlåset igen om webbläsaren släpper det av sig själv', async ({ browser, page: tv }) => {
  const phones = await startGame(browser, tv, fakeWakeLock)
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await expect.poll(() => heldLocks(phones[0])).toBe(1)

  // Släpps utan appbyte, till exempel av batterisparläge. Sidan är hela tiden synlig.
  await phones[0].evaluate(() => (window as unknown as { wake: Wake }).wake.hide())
  await expect.poll(() => heldLocks(phones[0])).toBe(1)
  for (const phone of phones) await phone.close()
})

test('mobilen försöker skärmlåset igen vid nästa tryck om det nekades', async ({ browser, page: tv }) => {
  const phones = await startGame(browser, tv, () => {
    let refuse = true
    const held: { released: boolean }[] = []
    Object.assign(window, { allowWake: () => { refuse = false }, heldNow: () => held.filter(s => !s.released).length })
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: {
        request: async () => {
          if (refuse) throw new DOMException('Nekad', 'NotAllowedError')
          const sentinel = Object.assign(new EventTarget(), { released: false, release: async () => { sentinel.released = true } })
          held.push(sentinel)
          return sentinel
        }
      }
    })
  })
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await expect(phones[0].getByTestId('phase')).toHaveText('Introduktion')
  const heldNow = () => phones[0].evaluate(() => (window as unknown as { heldNow: () => number }).heldNow())
  expect(await heldNow()).toBe(0)
  await phones[0].evaluate(() => (window as unknown as { allowWake: () => void }).allowWake())
  await phones[0].getByTestId('phase').click()
  await expect.poll(heldNow).toBe(1)
  for (const phone of phones) await phone.close()
})
