import { test, expect } from '@playwright/test'
import { violations } from './helpers.js'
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
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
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
  const box = (await board.boundingBox())!
  await drawer.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2)
  await drawer.mouse.down()
  await drawer.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.7, { steps: 10 })
  await drawer.mouse.up()

  const lines = tv.locator('.drawing-tv polyline')
  await expect(lines).toHaveCount(1)
  await expect(tv.getByText(word, { exact: true })).toHaveCount(0)
  await expectNothingCut(tv, 'TV teckning')
  for (const phone of phones) await phone.close()
})
