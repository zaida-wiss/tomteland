import { test, expect, type Page } from '@playwright/test'
import { violations } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'
import { ADULT_WORDS } from '../server/src/letters.js'

const tiles = (phone: Page) => phone.getByRole('group', { name: 'Bokstäver' }).getByRole('button')
const letters = async (phone: Page) => (await tiles(phone).allTextContents()).map(text => text.toLowerCase())
const sorted = (text: string[]) => [...text].sort().join('')

// Flyttar bokstäverna till rätt plats, genom att omväxlande trycka och dra.
async function solve(phone: Page) {
  const start = await letters(phone)
  const word = [...ADULT_WORDS.find(candidate => sorted([...candidate]) === sorted(start))!]
  const work = [...start]
  let drag = false
  for (let i = 0; i < word.length; i++) {
    const from = work.indexOf(word[i], i)
    if (from === i) continue
    work.splice(i, 0, ...work.splice(from, 1))
    const source = tiles(phone).nth(from), target = tiles(phone).nth(i)
    if (drag) {
      const a = (await source.boundingBox())!, b = (await target.boundingBox())!
      await phone.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
      await phone.mouse.down()
      await phone.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 })
      await phone.mouse.up()
    } else {
      await source.click()
      await target.click()
    }
    drag = !drag
    if (work.join('') === word.join('')) break
    await expect.poll(() => letters(phone)).toEqual(work)
  }
  return word.join('')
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
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  const [first, second] = phones
  await jump(tv, 'letters')

  await expect(tv.getByText('Flytta på bokstäverna tills det blir ett ord.')).toBeVisible()
  await expect(tv.getByRole('timer', { name: 'Tid kvar' })).toHaveText(/^[23]:\d\d$/)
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
  const point = async (index: number, id: number) => {
    const box = (await tiles(first).nth(index).boundingBox())!
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, id }
  }
  const [from, to, other] = [await point(0, 1), await point(2, 1), await point(4, 2)]
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from, other] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [to, other] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  const dragged = [...resting]
  dragged.splice(2, 0, ...dragged.splice(0, 1))
  await expect.poll(() => letters(first)).toEqual(dragged)
  await first.reload()
  await expect(tiles(first).first()).toBeVisible()

  const word = await solve(first)
  await expect(first.getByRole('status').filter({ hasText: word })).toContainText('✓')
  const row = tv.getByRole('list', { name: 'Lösta ord' }).getByRole('listitem')
  await expect(row.first()).toContainText('1 ord')
  await expect(tv.getByText(word)).toHaveCount(0)

  // Hoppa över ger ett annat ord.
  const before = sorted(await letters(second))
  await second.getByRole('button', { name: 'Hoppa över ordet' }).click()
  await expect.poll(async () => sorted(await letters(second))).not.toBe(before)

  await first.reload()
  await expect(tiles(first).first()).toBeVisible()
  await expect(row.first()).toContainText('1 ord')

  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  const result = tv.getByRole('list', { name: 'Resultat' }).getByRole('listitem')
  await expect(result.first()).toContainText('+100 🪙')
  await expect(tiles(first)).toHaveCount(0)
  await expectNothingCut(tv, 'TV resultat')
  await expectMobileFit(first)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  for (const phone of phones) await phone.close()
})
