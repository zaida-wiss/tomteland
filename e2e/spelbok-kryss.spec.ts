import { test, expect, type Page, type Locator } from '@playwright/test'
import { joinGame } from './intro.js'
import { jump } from './hopp.js'
import { expectPlayers } from './helpers.js'

// #1304: spelboken stängs med ett kryss uppe till höger, i både vuxen- och barnläget.
async function krysset(phone: Page, kryss: Locator) {
  await expect(kryss).toBeInViewport({ ratio: 1 })
  const box = (await kryss.boundingBox())!
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48)
  const bok = (await phone.locator('.spelbok').boundingBox())!
  expect(Math.abs(box.x + box.width - (bok.x + bok.width)), 'vid bokens högra kant').toBeLessThanOrEqual(1)
  expect(box.y, 'överst, under marginalens symboler').toBeLessThan(80)
  // Inget annat ligger över krysset, och krysset täcker inga av bokens kontroller.
  expect(await kryss.evaluate(button => {
    const a = button.getBoundingClientRect()
    if (!button.contains(document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2))) return 'täckt'
    return [...document.querySelectorAll('.spelbok button, .spelbok textarea, .game-tools button, .egna-saker button')]
      .filter(other => other !== button && other.checkVisibility() && !other.closest('.misstankar'))
      .filter(other => { const b = other.getBoundingClientRect(); return a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1 })
      .map(other => other.textContent || other.getAttribute('aria-label')).join()
  })).toBe('')
}

test('spelboken stängs med krysset uppe till höger, för vuxen och barn', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const [index, level] of (['Vuxen', 'Barn'] as const).entries()) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true, reducedMotion: 'reduce' })
    await joinGame(phone, url!, level, level)
    await expectPlayers(tv, index + 1)
    phones.push(phone)
  }
  await jump(tv, 'charades-result', phones)

  for (const phone of phones) {
    const bok = phone.getByRole('button', { name: 'Spelbok', exact: true })
    const kryss = phone.getByRole('button', { name: 'Stäng boken', exact: true })
    await expect(kryss).toHaveCount(0)

    await bok.click()
    await krysset(phone, kryss)

    // Kvar på samma plats när innehållet skrollas.
    await phone.getByRole('tab', { name: /Misstankar/ }).click()
    await krysset(phone, kryss)
    await phone.locator('.misstankar').evaluate(list => { list.scrollTop = list.scrollHeight })
    await phone.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await krysset(phone, kryss)

    await kryss.click()
    await expect(bok).toHaveAttribute('aria-expanded', 'false')
    await expect(phone.locator('.spelbok-flikar')).toHaveCount(0)

    // Också med tangentbordet, och fokus går tillbaka till spelbokens symbol.
    await bok.click()
    await kryss.focus()
    await phone.keyboard.press('Enter')
    await expect(bok).toHaveAttribute('aria-expanded', 'false')
    await expect(bok).toBeFocused()
  }
  for (const phone of phones) await phone.close()
})
