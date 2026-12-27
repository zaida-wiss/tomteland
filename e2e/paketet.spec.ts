import { test, expect, type Browser, type Page } from '@playwright/test'
import { expectPlayers, skipSummary, violations } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'
import { fyll } from './manga.js'

// #1014: paketet som sprängs. Skärmbilder sparas när PAKET_BILDER pekar ut en mapp.
const shot = async (page: Page, name: string) => {
  if (process.env.PAKET_BILDER) await page.screenshot({ path: `${process.env.PAKET_BILDER}/${name}.png` })
}

async function lobby(browser: Browser, tv: Page) {
  await tv.setViewportSize({ width: 1280, height: 720 })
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
  return phones
}

test('paketet startas i menyn och skickas vidare med knappen på mobilen', async ({ browser, page: tv }) => {
  test.setTimeout(90000)
  const [first, second] = await lobby(browser, tv)
  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()
  await tv.locator('.meny').getByRole('button', { name: /^Paketet som sprängs/ }).click()
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  for (const phone of [first, second]) await phone.getByRole('button', { name: 'Redo', exact: true }).click()

  await expect(tv.getByText(/Omgång 1 av 3/)).toBeVisible()
  const send = (phone: Page) => phone.getByRole('button', { name: 'Skicka vidare' })
  await expect(send(first)).toBeVisible()
  await expect(send(second)).toHaveCount(0)
  await expect(second.getByText('Titta på TV:n')).toBeVisible()
  await expect(tv.locator('.parcel-tv li[data-seat="1"][data-holds] .parcel-poang')).toHaveText(/^[1-9]\d* poäng$/)
  await expect(tv.getByRole('button', { name: 'Pausa spelet' })).toHaveCount(0)
  await expect(first.getByRole('button', { name: 'Pausa', exact: true })).toHaveCount(0)
  // Smällen kan komma efter fem sekunder, så det som mäts görs innan paketet skickas.
  await expectNothingCut(tv, 'TV paketet, 2 spelare')
  await expectMobileFit(first)
  await expectNothingCut(first, 'mobil paketet')
  await shot(tv, 'tv-2-spelare')
  await shot(first, 'mobil-haller')
  await shot(second, 'mobil-vantar')
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await expect(tv.locator('.parcel-paket span')).toHaveCSS('animation-name', 'none')
})

test('knappen flyttar paketet till nästa tomte', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(90000)
  const [first, second] = await lobby(browser, tv)
  await jump(tv, 'parcel')
  await first.getByRole('button', { name: 'Skicka vidare' }).click()
  await expect(second.getByRole('button', { name: 'Skicka vidare' })).toBeVisible()
  await expect(tv.locator('.parcel-tv li[data-holds]')).toHaveAttribute('data-seat', '2')
  // En annan som laddar om får ingen knapp, och den som håller har kvar sin.
  await first.reload()
  await expect(first.getByText('Titta på TV:n')).toBeVisible()
  await expect(second.getByRole('button', { name: 'Skicka vidare' })).toBeVisible()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await skipSummary(tv)
})

for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
  test(`trettio tomtar i två rader och sot efter smällen, TV ${width}×${height}`, async ({ page: tv }) => {
    test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
    test.setTimeout(90000)
    await tv.setViewportSize({ width, height })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    await fyll(tv, Array.from({ length: 30 }, (_, i) => ['Kim', 'Alexandra', 'Bo', 'Maximilian', undefined][i % 5]))
    await jump(tv, 'parcel')
    const elves = tv.locator('.parcel-tv li[data-seat]')
    await expect(elves).toHaveCount(30)
    const rows = await elves.evaluateAll(all => new Set(all.map(e => Math.round(e.getBoundingClientRect().top))).size)
    expect(rows).toBe(2)
    await expectNothingCut(tv, 'TV paketet, 30 spelare')
    // Namnen går inte in i varandra.
    const names = await tv.locator('.parcel-namn').evaluateAll(all => all.map(e => {
      const range = document.createRange()
      range.selectNodeContents(e)
      const r = range.getBoundingClientRect()
      return { text: e.textContent, x: r.x, y: r.y, right: r.right, bottom: r.bottom }
    }))
    expect(names.flatMap((a, i) => names.slice(i + 1).filter(b => a.x < b.right - 1 && a.right > b.x + 1 && a.y < b.bottom - 1 && a.bottom > b.y + 1).map(b => `${a.text} × ${b.text}`))).toEqual([])
    expect(await tv.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, document.documentElement.scrollHeight <= innerHeight])).toEqual([true, true])
    await shot(tv, `tv-30-spelare-${height}`)
    await expect(tv.getByText(/PANG! Det smällde för/)).toBeVisible({ timeout: 25000 })
    await expect(tv.locator('.parcel-tv li[data-soot]')).toHaveCount(1)
    await expect(tv.locator('.parcel-tv li[data-soot] .parcel-poang')).toHaveText('0')
    await expectNothingCut(tv, 'TV smäll, 30 spelare')
    await shot(tv, `tv-30-small-${height}`)
    expect(await violations(tv)).toEqual([])
    await expect(tv.getByText(/Omgång 2 av 3/)).toBeVisible({ timeout: 15000 })
  })
}
