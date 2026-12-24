import { test, expect } from '@playwright/test'
import { expectMobileFit } from './mobileFit.js'
import { skipIntro } from './helpers.js'
import { joinGame } from './intro.js'

// Klippen tar slut när testet säger till, så att det går att se skärmarna både medan berättaren pratar och efteråt.
const fake = () => {
  const w = window as unknown as { __ljud: { src: string, onended: (() => void) | null }[], Audio: unknown }
  w.__ljud = []
  w.Audio = class {
    duration = 10
    currentTime = 5
    onplaying: (() => void) | null = null
    ontimeupdate: (() => void) | null = null
    onended: (() => void) | null = null
    onpause: (() => void) | null = null
    constructor(public src = '') { w.__ljud.push(this) }
    play() { setTimeout(() => { this.onplaying?.(); this.ontimeupdate?.() }, 0); return Promise.resolve() }
    pause() { this.onpause?.() }
  }
}
const slut = (tv: import('@playwright/test').Page) => tv.evaluate(() => {
  const ljud = (window as unknown as { __ljud: { src: string, onended: (() => void) | null }[] }).__ljud
  ljud.filter(l => l.src.includes('berattare-')).at(-1)!.onended!()
})

// #582 och #583, ersätter textraden i mobilen (#346).
test('medan berättaren pratar säger mobilen Titta på TV:n, men spelboken går att öppna', async ({ browser, page: tv }) => {
  await tv.addInitScript(fake)
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  const [phone] = phones
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(phone.getByTestId('phase')).toHaveText('Introduktion')
  await expect(phone.getByText('Titta på TV:n')).toHaveCount(1)
  await expectMobileFit(phone)
  // Man kan byta vy medan hon pratar, redan i introt.
  await phone.getByRole('button', { name: /Spelbok/ }).click()
  await phone.getByRole('tab', { name: 'Berättaren' }).click()
  await expect(phone.getByText('Välkomna till Tomteland.', { exact: false })).toBeVisible()
  await expectMobileFit(phone)
  await phone.getByRole('button', { name: /Spelbok/ }).click()

  await skipIntro(tv)
  const rad = phone.getByRole('status').filter({ hasText: 'Titta på TV:n' })
  await expect(rad).toBeVisible()
  await expect(phone.getByRole('button', { name: 'Redo', exact: true })).toBeVisible()
  await expectMobileFit(phone)
  // Den som laddar om får samma besked.
  await phone.reload()
  await expect(rad).toBeVisible()

  // Rutan står bredvid berättaren, i nedre marginalen och inom skärmen.
  const ruta = tv.locator('.narration-caption')
  await expect(ruta).toBeVisible()
  for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
    await tv.setViewportSize(size)
    const box = (await ruta.boundingBox())!
    const elf = (await tv.getByRole('img', { name: 'Berättaren, en alv' }).boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(elf.x + elf.width)
    expect(box.x + box.width).toBeLessThanOrEqual(size.width * 0.95 + 1)
    expect(box.y + box.height).toBeLessThanOrEqual(size.height * 0.95 + 1)
    expect(box.y).toBeGreaterThan(size.height * 0.6)
    expect(await ruta.evaluate(e => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1)).toBe(true)
  }

  // När hon har pratat klart försvinner beskedet, och strax efter även rutan.
  await slut(tv)
  await expect(rad).toHaveCount(0)
  await expect(ruta).toHaveCount(0)
  await phone.reload()
  await expect(phone.getByRole('button', { name: 'Redo', exact: true })).toBeVisible()
  await expect(rad).toHaveCount(0)
  for (const p of phones) await p.close()
})
