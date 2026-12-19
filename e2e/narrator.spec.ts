import { test, expect } from '@playwright/test'

// Fejkad Audio som skriver ner vilka klipp som spelas och låtsas spela dem, eftersom ljud inte kan höras i testet.
const fake = () => {
  const w = window as unknown as { __played: string[], Audio: unknown }
  w.__played = []
  w.Audio = class {
    src = ''
    onplaying: (() => void) | null = null
    onended: (() => void) | null = null
    onpause: (() => void) | null = null
    constructor(src = '') { this.src = src }
    play() { w.__played.push(this.src); setTimeout(() => this.onplaying?.(), 0); return Promise.resolve() }
    pause() { this.onpause?.() }
  }
}
const played = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as unknown as { __played: string[] }).__played)

async function start(browser: import('@playwright/test').Browser, tv: import('@playwright/test').Page) {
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
  return phones
}

test('berättaren, en alv, startar av sig själv på TV:n, byter klipp med vyn och följer ljudknappen', async ({ browser, page: tv }) => {
  await tv.addInitScript(fake)
  const phones = await start(browser, tv)
  const elf = tv.getByRole('img', { name: 'Berättaren, en alv' })
  await expect(elf).toBeVisible()
  await expect.poll(() => played(tv)).toContain('/audio/berattare-intro.mp3')
  await expect(elf).toHaveClass(/speaking/)
  for (const phone of phones) await expect(phone.getByRole('img', { name: 'Berättaren, en alv' })).toHaveCount(0)
  for (const phone of phones) await phone.getByRole('button', { name: 'Klar' }).click()
  await phones[1].getByRole('button', { name: 'Nästa' }).click()
  await expect.poll(() => played(tv)).toContain('/audio/berattare-minispel.mp3')
  await tv.getByRole('button', { name: /Ljud på/ }).click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByLabel('Nedräkning')).toBeVisible()
  await tv.waitForTimeout(500)
  expect(await played(tv)).not.toContain('/audio/berattare-charad.mp3')
  for (const phone of phones) await phone.close()
})
