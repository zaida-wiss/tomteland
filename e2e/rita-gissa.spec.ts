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

  // Ritaren startar med Jag är redo, och ordet syns inte förrän den trycker.
  const ready = drawer.getByRole('button', { name: 'Jag är redo', exact: true })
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
  await expect(tools).toHaveCount(8)
  for (const tool of await tools.all()) {
    const size = (await tool.boundingBox())!
    expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(48)
    // Hela knappen går att trycka på: inget ligger över den, till exempel fliken längst ned.
    expect(await tool.evaluate(button => {
      const box = button.getBoundingClientRect()
      return box.bottom <= innerHeight && button.contains(document.elementFromPoint(box.x + box.width / 2, box.bottom - 6))
    })).toBe(true)
  }
  expect(await violations(drawer)).toEqual([])
  await expectNothingCut(drawer, 'mobil ritar')
  // #509: ljudknappen finns bara hos ritaren.
  await expect(guesser.getByRole('button', { name: 'Läs upp', exact: true })).toHaveCount(0)
  for (const name of ['Rätt', 'Hoppa över ordet', 'Ångra', 'Börja om', 'Läs upp']) {
    const size = (await drawer.getByRole('button', { name, exact: true }).boundingBox())!
    expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(48)
  }
  // Färgen är aldrig ensam signal: valet syns på bocken (även på svart) och på en ljus ring mot den mörka plattan.
  for (const color of ['svart', 'gult', 'rött', 'vitt', 'blått', 'svart']) {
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
  const drawn = (await lines.getAttribute('points'))!.split(' ').map(pair => pair.split(',').map(Number))
  expect(drawn.at(-1)![0]).toBeCloseTo(0.8, 1)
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
  // #504: överhoppet ger ett nytt ord utan poäng, och finns bara en gång per tur.
  const shown = drawer.getByTestId('drawing-word')
  await drawer.getByRole('button', { name: 'Hoppa över ordet' }).click()
  await expect(shown).not.toHaveText(word)
  await expect(lines).toHaveCount(0)
  await expect(drawer.getByRole('button', { name: 'Hoppa över ordet' })).toHaveCount(0)
  await expect(tv.getByText('Laget har klarat 0 ord')).toBeVisible()
  await expect(tv.getByText(word, { exact: true })).toHaveCount(0)

  // Rätt: svaret visas på TV:n, pappret töms och nästa ord kommer direkt.
  const second = (await shown.innerText()).trim()
  // Ett tryck inom en sekund efter ordbytet räknas som en studs från förra ordet.
  await drawer.waitForTimeout(1100)
  await drawer.getByRole('button', { name: 'Rätt', exact: true }).dblclick()
  await expect(shown).not.toHaveText(second)
  await expect(tv.getByText('Laget har klarat 1 ord')).toBeVisible()
  await expect(tv.locator('.drawing-right')).toHaveText(`Rätt svar: ${second}`)
  await expect(tv.locator('.drawing-right')).toBeHidden({ timeout: 10000 })
  await expect(guesser.getByRole('button', { name: 'Rätt', exact: true })).toHaveCount(0)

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
  for (const phone of phones) await phone.close()
})
