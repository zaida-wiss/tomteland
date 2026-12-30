import { test, expect, type Page } from '@playwright/test'
import { expectPlayers, violations } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { finishJoinSteps } from './intro.js'

const shots = process.env.GROTEN_BILDER

// Barnläget (#549) slås på med valet Barn när man går med. Hjälpen (#550), utan hopp i utvecklingsläget.
test('ett barn får korta ord och hjälp, och den vuxna får ingen', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Långt test mot lokala servrar.')
  test.setTimeout(90000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const phones: Page[] = []
  for (const [name, level] of [['Robin', 'Barn'], ['Kim', 'Vuxen']] as const) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true })).newPage()
    await phone.goto(url)
    await finishJoinSteps(phone, name, level)
    phones.push(phone)
    await expectPlayers(tv, phones.length)
  }
  const [child, adult] = phones
  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()
  await tv.locator('.meny').getByRole('button', { name: /^Bokstavsgröten/ }).click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()

  const tiles = (phone: Page) => phone.getByRole('group', { name: 'Bokstäver' }).locator('[data-home]')
  await expect(tiles(child!)).toHaveCount(2)
  await expect.poll(() => tiles(adult!).count()).toBeGreaterThan(7)
  await expect(tv.getByRole('timer', { name: 'Tid kvar' })).toHaveText(/^[56]:\d\d$/)
  if (shots) {
    await tv.screenshot({ path: `${shots}/tv-spelet.png` })
    await child!.screenshot({ path: `${shots}/mobil-barn.png` })
  }

  // #1222: barnet hör läsljudet vid ett tryck, och bokstaven blir vald utan att flyttas. Den vuxna hör inget.
  const heard: Page[] = []
  for (const phone of phones) phone.on('request', request => { if (/\/audio\/ljud-\w+\.mp3/.test(request.url())) heard.push(phone) })
  for (const phone of phones) {
    const letter = tiles(phone).first().getByRole('button')
    await letter.tap()
    await expect(letter).toHaveAttribute('aria-pressed', 'true')
    await letter.tap()
    await expect(letter).toHaveAttribute('aria-pressed', 'false')
  }
  await expect.poll(() => heard.includes(child!)).toBe(true)
  expect(heard).not.toContain(adult)

  // #1246: barnet ser också hur munnen formas, för den bokstav hen tryckte på senast. Den vuxna ser inget.
  const mouth = child!.getByRole('img', { name: /^Så formas munnen/ })
  for (const index of [1, 0]) {
    const letter = tiles(child!).nth(index).getByRole('button')
    const text = (await letter.textContent())!
    await letter.tap()
    await expect(mouth).toHaveAccessibleName(`Så formas munnen för ${text.toUpperCase()}`)
    await expect(mouth).toHaveJSProperty('complete', true)
    await expect.poll(() => mouth.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
    await letter.tap()
  }
  await expect(adult!.getByRole('img', { name: /^Så formas munnen/ })).toHaveCount(0)
  await expectNothingCut(child!, 'mobil munbild')
  await expectMobileFit(child!)
  if (shots) await child!.screenshot({ path: `${shots}/mobil-mun.png` })

  // Efter 20 sekunder sitter en bokstav fast hos barnet, inte hos den vuxna.
  await expect(child!.getByRole('img', { name: 'Sitter fast' })).toHaveCount(1, { timeout: 25000 })
  await expect(child!.getByRole('status').filter({ hasText: /hoppade till ruta 1/ })).toBeAttached()
  await expect(adult!.getByRole('img', { name: 'Sitter fast' })).toHaveCount(0)
  await expectNothingCut(child!, 'mobil hjälp')
  await expectMobileFit(child!)
  expect(await violations(child!)).toEqual([])
  if (shots) await child!.screenshot({ path: `${shots}/mobil-hjalp.png` })

  for (const phone of phones) await phone.context().close()
})
