import { test, expect, type Locator, type Page } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'
import { settle } from './settle.js'
import { ADULT_WORDS } from '../server/src/letters.js'

// Bokstäverna i raden överst.
const tiles = (phone: Page) => phone.getByRole('group', { name: 'Bokstäver' }).locator('[data-tile]')
const letters = async (phone: Page) => (await tiles(phone).allTextContents()).map(text => text.toLowerCase())
const sorted = (text: string[]) => [...text].sort().join('')

const slots = (phone: Page) => phone.locator('[data-slot]')
const inSlots = async (phone: Page) => (await slots(phone).allTextContents()).join('').toLowerCase()

// Lägger bokstäverna i rutorna, genom att omväxlande trycka och dra.
async function solve(phone: Page) {
  const start = await letters(phone)
  const word = [...ADULT_WORDS.find(candidate => sorted([...candidate]) === sorted(start))!]
  const used = new Set<number>()
  let drag = false
  for (let i = 0; i < word.length; i++) {
    const from = start.findIndex((letter, tile) => letter === word[i] && !used.has(tile))
    used.add(from)
    const source = phone.locator(`[data-tile="${from}"]`), target = slots(phone).nth(i)
    if (drag) await dragTo(phone, source, target)
    else {
      await source.click()
      await target.click()
    }
    drag = !drag
    if (i < word.length - 1) await expect.poll(() => inSlots(phone)).toBe(word.slice(0, i + 1).join(''))
  }
  return word.join('')
}

async function dragTo(phone: Page, source: Locator, target: Locator) {
  // En bokstav som glider till sin plats kan passera över den som ska dras (#890). Vänta tills allt ligger stilla.
  await settle(phone)
  const a = (await source.boundingBox())!, b = (await target.boundingBox())!
  await phone.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await phone.mouse.down()
  await phone.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 })
  await phone.mouse.up()
}

// Bokstavsgröten (#547): bokstäver på mobilen, klocka och antal lösta ord på TV:n.
test('man flyttar bokstäver till ett ord, TV:n räknar, och lösta ord finns kvar efter omladdning', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.slow()
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [first, second] = phones
  await jump(tv, 'letters')

  await expect(tv.getByText('Flytta på bokstäverna tills det blir ett ord.')).toBeVisible()
  await expect(tv.getByRole('timer', { name: 'Tid kvar' })).toHaveText(/^[56]:\d\d$/)
  await expect(tiles(first).first()).toBeVisible()
  // Ingen instruktion på mobilen, och ingen klocka.
  await expect(first.getByText(/Flytta|Titta på TV/)).toBeHidden()
  await expect(first.getByRole('timer')).toHaveCount(0)
  await expect(first.getByRole('button', { name: 'Pausa', exact: true })).toHaveCount(0)
  await expect(tv.getByRole('button', { name: 'Pausa spelet' })).toHaveCount(0)
  await expectMobileFit(first)
  await expectNothingCut(first, 'mobil bokstäver')
  await expectNothingCut(tv, 'TV bokstäver')
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])

  const sound = first.waitForRequest(/bokstavsgroten-hjalp\.mp3/)
  await first.getByRole('button', { name: 'Lyssna' }).click()
  await sound

  // Ett andra finger som vilar på en bokstav stör inte det första som drar.
  const resting = await letters(first)
  const touch = await first.context().newCDPSession(first)
  const point = async (target: Locator, id: number) => {
    const box = (await target.boundingBox())!
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, id }
  }
  const [from, to, other] = [await point(tiles(first).nth(0), 1), await point(slots(first).nth(2), 1), await point(tiles(first).nth(4), 2)]
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from, other] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [to, other] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(slots(first).nth(2)).toHaveText(resting[0], { ignoreCase: true })
  await first.reload()
  await expect(slots(first).nth(2)).toHaveText(resting[0], { ignoreCase: true })
  await expectNothingCut(first, 'mobil bokstav i ruta')
  expect(await violations(first)).toEqual([])

  // En ny bokstav på en upptagen ruta skickar den gamla tillbaka till sin plats i raden (#794).
  await dragTo(first, first.locator('[data-tile="1"]'), slots(first).nth(2))
  await expect(slots(first).nth(2)).toHaveText(resting[1], { ignoreCase: true })
  await expect(first.locator('[data-home="0"]')).toHaveText(resting[0], { ignoreCase: true })
  await expect(first.locator('[data-tile]')).toHaveCount(resting.length)
  // Ett tryck på den tomma platsen hämtar hem bokstaven ur rutan.
  await first.getByRole('button', { name: 'Tom plats i raden' }).click()
  await expect(slots(first).nth(2)).toHaveText('')
  await expect.poll(() => letters(first)).toEqual(resting)

  const word = await solve(first)
  await expect(first.getByRole('status').filter({ hasText: word })).toContainText('✓')
  const row = tv.getByRole('list', { name: 'Lösta ord' }).getByRole('listitem')
  await expect(row.first()).toContainText('1 ord')
  // Som helt ord: nissenamn som Granbarrs-Nisse innehåller ord ur listan (#884).
  await expect(tv.getByText(new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, 'iu'))).toHaveCount(0)

  // Hoppa över ger ett annat ord.
  const before = sorted(await letters(second))
  await second.getByRole('button', { name: 'Hoppa över ordet' }).click()
  await expect.poll(async () => sorted(await letters(second))).not.toBe(before)

  await first.reload()
  await expect(tiles(first).first()).toBeVisible()
  await expect(row.first()).toContainText('1 ord')

  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  const result = tv.getByRole('table').locator('tbody tr')
  // Fyra poäng per löst ord för en vuxen (#1241).
  await expect(result.first()).toContainText('+4')
  await expect(first.locator('[data-tile]')).toHaveCount(0)
  await expectNothingCut(tv, 'TV resultat')
  await expectMobileFit(first)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  for (const phone of phones) await phone.close()
})
