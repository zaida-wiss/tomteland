import { test, expect } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { joinGame } from './intro.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'

// Rita-gissa (#503): en tur på mobilen, och strecken växer fram på TV:n utan ordet.
test('ritaren ser ordet på mobilen, strecken syns på TV:n och ordet syns inte där medan turen pågår', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(90000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [drawer, guesser] = phones
  await jump(tv, 'drawing')

  // Ritaren startar med Redo, och ordet syns inte förrän den trycker.
  const ready = drawer.getByRole('button', { name: 'Redo', exact: true })
  await expect(ready).toBeVisible()
  await expect(drawer.getByTestId('drawing-word')).toHaveCount(0)
  await expectMobileFit(drawer)
  for (const screen of [tv, drawer]) expect(await violations(screen)).toEqual([])
  await expectNothingCut(drawer, 'mobil ritare')

  await ready.click()
  const word = (await drawer.getByTestId('drawing-word').innerText()).trim()
  expect(word).not.toBe('')
  await expect(tv.getByText(word, { exact: true })).toHaveCount(0)
  await expect(guesser.getByText(word, { exact: true })).toHaveCount(0)

  // Tio sekunder att läsa, sedan går klockan och det går att rita.
  const board = drawer.locator('.drawing-board[data-interactive]')
  await expect(board).toBeVisible({ timeout: 20000 })
  // Ordet slumpas, så layouten provas med det längsta: det får inte trycka ner pennan.
  await drawer.getByTestId('drawing-word').evaluate(el => { el.textContent = 'Adventsljusstake' })
  // Pennans knappar är tryckytor på minst 48×48 px (beslut 2026-12-24), och inget kapas medan man ritar.
  const tools = drawer.getByRole('group', { name: 'Penna' }).getByRole('button')
  // Femton färger och tre tjocklekar (ägaren 2026-12-28). Färgraden skrollas i sidled.
  await expect(tools).toHaveCount(18)
  for (const tool of await tools.all()) {
    await tool.scrollIntoViewIfNeeded()
    const size = (await tool.boundingBox())!
    expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(48)
    // Hela knappen går att trycka på: inget ligger över den, till exempel fliken längst ned.
    expect(await tool.evaluate(button => {
      const box = button.getBoundingClientRect()
      return box.bottom <= innerHeight && button.contains(document.elementFromPoint(box.x + box.width / 2, box.bottom - 6))
    })).toBe(true)
  }
  // Raden skrollas tillbaka till början, där den valda svarta pennan står.
  await drawer.locator('.drawing-colors').evaluate(el => { el.scrollLeft = 0 })
  expect(await violations(drawer)).toEqual([])
  await expectNothingCut(drawer, 'mobil ritar')
  // #509: ljudknappen finns bara hos ritaren.
  await expect(guesser.getByRole('button', { name: 'Läs upp', exact: true })).toHaveCount(0)
  for (const name of ['Byt ord', 'Ångra', 'Börja om', 'Läs upp']) {
    const size = (await drawer.getByRole('button', { name, exact: true }).boundingBox())!
    expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(48)
  }
  // Färgen är aldrig ensam signal: valet syns på bocken (även på svart) och på en ljus ring mot den mörka plattan.
  for (const color of ['svart', 'rött', 'orange', 'gult', 'ljusgrönt', 'grönt', 'ljusblått', 'blått', 'lila', 'rosa', 'brunt', 'ljusbrunt', 'beige', 'grått', 'vitt', 'svart']) {
    const button = drawer.getByRole('button', { name: color, exact: true })
    await button.click()
    await expect(button).toHaveText('✓')
    const contrast = await button.evaluate(el => {
      const light = (css: string) => {
        const [r, g, b] = css.match(/\d+/g)!.slice(0, 3).map(n => Number(n) / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05
      }
      const ratio = (a: string, b: string) => Math.max(light(a), light(b)) / Math.min(light(a), light(b))
      const style = getComputedStyle(el)
      // Plattan bakom pennan är mörkblå.
      return { check: ratio(style.color, style.backgroundColor), ring: ratio(style.outlineColor, 'rgb(20, 30, 50)') }
    })
    expect(contrast.check, `bocken på ${color}`).toBeGreaterThanOrEqual(3)
    expect(contrast.ring, `ringen runt ${color}`).toBeGreaterThanOrEqual(3)
  }
  const box = (await board.boundingBox())!
  await drawer.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2)
  await drawer.mouse.down()
  // Ett andra finger på pappret får varken dra iväg linjen eller avsluta den.
  const other = { pointerId: 99, isPrimary: false, clientX: box.x + box.width * 0.95, clientY: box.y + box.height * 0.05, bubbles: true }
  await board.dispatchEvent('pointermove', other)
  await board.dispatchEvent('pointerup', other)
  await drawer.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.7, { steps: 10 })
  const lines = tv.locator('.drawing-tv polyline')
  // #732: strecket syns på TV:n innan fingret lyfts. En sista rörelse skickas efter strypningens paus.
  await drawer.waitForTimeout(150)
  await drawer.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.7)
  await drawer.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.71)
  await expect(lines).toHaveCount(1)
  await drawer.mouse.up()
  await expect(lines).toHaveCount(1)
  // Antalet är redan ett medan det pågående strecket visas, så vänta in slutpunkten från det färdiga strecket.
  const points = async () => (await lines.getAttribute('points'))!.split(' ').map(pair => pair.split(',').map(Number))
  await expect.poll(async () => (await points()).at(-1)![0]).toBeCloseTo(0.8, 1)
  const drawn = await points()
  expect(Math.min(...drawn.map(([, y]) => y!))).toBeGreaterThan(0.15)
  await expect(tv.getByText(word, { exact: true })).toHaveCount(0)
  await expectNothingCut(tv, 'TV teckning')
  // #507: Ångra tar bort senaste strecket och Börja om tömmer teckningen, också på TV:n.
  const stroke = async (y: number) => {
    await drawer.mouse.move(box.x + box.width * 0.2, box.y + box.height * y)
    await drawer.mouse.down()
    await drawer.mouse.move(box.x + box.width * 0.6, box.y + box.height * y, { steps: 3 })
    await drawer.mouse.up()
  }
  await stroke(0.8)
  await expect(lines).toHaveCount(2)
  await drawer.getByRole('button', { name: 'Ångra', exact: true }).click()
  await expect(lines).toHaveCount(1)
  await stroke(0.9)
  await expect(lines).toHaveCount(2)
  await drawer.getByRole('button', { name: 'Börja om', exact: true }).click()
  await expect(lines).toHaveCount(0)
  await stroke(0.5)
  await expect(lines).toHaveCount(1)
  // Ordet går att byta en gång per tur, så länge ingen har gissat rätt.
  const shown = drawer.getByTestId('drawing-word')
  await drawer.getByRole('button', { name: 'Byt ord' }).click()
  await expect(shown).not.toHaveText(word)
  await expect(lines).toHaveCount(0)
  await expect(drawer.getByRole('button', { name: 'Byt ord' })).toHaveCount(0)
  await expect(tv.getByText(word, { exact: true })).toHaveCount(0)
  await expect(drawer.getByRole('button', { name: 'Rätt', exact: true })).toHaveCount(0)

  // Ägaren 2026-12-27: gissaren trycker på bilden. Korten får minst två tredjedelar av skärmen.
  const second = (await shown.innerText()).trim()
  const cards = guesser.locator('.kort-rutnat')
  await expect(cards.locator('.kort')).toHaveCount(50)
  // Ägaren 2026-12-28: tre bilder i bredd också på 320 px, och bara rutnätet skrollar.
  const columns = await cards.locator('.kort').evaluateAll(list => new Set(list.map(card => Math.round(card.getBoundingClientRect().x))).size)
  expect(columns).toBe(3)
  for (const card of await cards.locator('.kort').all()) {
    const size = (await card.boundingBox())!
    expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(44)
  }
  await cards.locator('.kort').last().scrollIntoViewIfNeeded()
  expect(await cards.evaluate(el => el.scrollTop)).toBeGreaterThan(0)
  expect(await guesser.evaluate(() => document.documentElement.scrollWidth <= innerWidth && scrollY === 0)).toBe(true)
  await expect(guesser.locator('.drawing-status [aria-label$="sekunder kvar"]')).toBeInViewport()
  await cards.evaluate(el => { el.scrollTop = 0 })
  if (process.env.SKARMBILD) await guesser.screenshot({ path: process.env.SKARMBILD })
  const grid = (await cards.boundingBox())!
  expect(grid.height, 'kortens höjd av 568').toBeGreaterThanOrEqual(568 * 2 / 3)
  expect(await violations(guesser)).toEqual([])
  await expectMobileFit(guesser)
  // Fel bild låser en stund.
  await cards.locator(`.kort:not([aria-label="${second}"])`).first().click()
  await expect(guesser.getByText('Fel svar. Vänta en stund.')).toBeVisible()
  await expect(cards).toHaveCount(0)

  // #737: sekunderna på TV:n räknar ner mellan händelserna och står still under paus.
  const clock = tv.locator('.drawing-status [aria-label$="sekunder kvar"]')
  const secondsLeft = async () => parseInt((await clock.getAttribute('aria-label'))!, 10)
  const before = await secondsLeft()
  await expect.poll(secondsLeft).toBeLessThanOrEqual(before - 2)
  await guesser.getByRole('button', { name: 'Pausa', exact: true }).click()
  await expect(guesser.getByText('Pausat', { exact: true })).toBeVisible()
  await expect(tv.getByText('Pausat', { exact: true })).toBeVisible()
  const stopped = await secondsLeft()
  await tv.waitForTimeout(2200)
  expect(await secondsLeft()).toBe(stopped)
  for (const phone of phones) await phone.getByRole('button', { name: 'Starta', exact: true }).click()
  await expect.poll(secondsLeft).toBeLessThanOrEqual(stopped - 2)

  // Teckningen ligger kvar för måtten nedan.
  await board.click()
  await expect(lines).toHaveCount(1)

  // Hela teckningen syns på TV:n, både i 1080p och 720p.
  for (const size of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
    await tv.setViewportSize(size)
    await expect.poll(() => tv.locator('.drawing-tv .drawing-board').evaluate(el => Math.ceil(el.getBoundingClientRect().bottom) - innerHeight),
      { message: `teckningen i ${size.height}p` }).toBeLessThanOrEqual(0)
  }
  // Rätt bild: turen är slut, och TV:n visar ordet och vem som gissade rätt.
  await guesser.locator(`.kort-rutnat .kort[aria-label="${second}"]`).click({ timeout: 20000 })
  await expect(tv.getByText('Ordet var')).toBeVisible()
  await expect(tv.locator('.drawing-tv').getByText(/^\+\d\d$/)).toBeVisible()
  expect(await violations(tv)).toEqual([])
  await expectNothingCut(tv, 'TV ordet')
  for (const phone of phones) await phone.close()
})
