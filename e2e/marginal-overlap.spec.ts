import { test, expect, type Browser, type Page } from '@playwright/test'
import { joinGame } from './intro.js'
import { jump } from './hopp.js'
import { expectPlayers } from './helpers.js'

// #895: ingen symbol i marginalen täcker en rubrik eller en bild.
async function join(browser: Browser, tv: Page, viewport: { width: number, height: number }) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2, 3, 4]) {
    const phone = await browser.newPage({ viewport, isMobile: true, reducedMotion: 'reduce' })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  return phones
}

// Rubrikens text och bilderna som syns, mot knapparna i marginalen.
const covered = (phone: Page) => phone.evaluate(() => {
  const shown = (element: Element) => element.checkVisibility({ visibilityProperty: true }) && !element.closest('dialog, .egna-saker, .game-tools, .spelbok-knapp')
  const content = [...document.querySelectorAll('main :is(h1, h2, h3)')].filter(shown).flatMap(heading => {
    const range = document.createRange()
    range.selectNodeContents(heading)
    return [...range.getClientRects()].map(rect => ({ name: String(heading.textContent), rect }))
  }).concat([...document.querySelectorAll('main :is(.elf-portrait > svg, img, canvas)')].filter(shown)
    .map(image => ({ name: String(image.closest("[class]")!.getAttribute("class")), rect: image.getBoundingClientRect() })))
  return [...document.querySelectorAll('.spelbok-knapp, .egna-saker button, .game-tools button')].filter(b => b.checkVisibility()).flatMap(button => {
    const a = button.getBoundingClientRect()
    return content.filter(({ rect: b }) => b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
      .map(({ name }) => `${button.getAttribute('aria-label')} över ${name}`)
  })
})

for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
  test(`ingen symbol i marginalen täcker rubrik eller bild på ${viewport.width}×${viewport.height}`, async ({ browser, page: tv }) => {
    test.setTimeout(120000)
    const phones = await join(browser, tv, viewport)
    // Lobbyn först: spelet har inte startat.
    for (const phone of phones) expect.soft(await covered(phone), 'lobby').toEqual([])
    await phones[0].screenshot({ path: `test-results/895/${viewport.width}-lobby-1.png` })
    // Den driftsatta servern har inget hopp: där går det bara framåt, till de platser spelet självt når (#1247).
    const places = process.env.TEST_DEV === '1' ? ['intro', 'wyr', 'charades-play', 'charades-result', 'guess', 'final'] as const
      : ['intro', 'wyr', 'final', 'charades-play', 'charades-result', 'auction', 'drawing', 'timing', 'sorting', 'balloons', 'reaction', 'bet', 'letters', 'round-3', 'call', 'guess'] as const
    for (const place of places) {
      await jump(tv, place, phones)
      for (const [index, phone] of phones.entries()) {
        await expect(phone.locator('.spelbok-knapp')).toBeAttached()
        await phone.waitForTimeout(300)
        const hits = await covered(phone)
        expect.soft(hits, `${place}, mobil ${index + 1}`).toEqual([])
        if (index < 2) await phone.screenshot({ path: `test-results/895/${viewport.width}-${place}-${index + 1}.png` })
      }
    }
    for (const phone of phones) await phone.close()
  })
}
