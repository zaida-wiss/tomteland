import { test, expect, type Page } from '@playwright/test'
import { svagText, utanGlas } from './glas.js'
import { jump } from './hopp.js'
import { skipJoinSteps } from './intro.js'

// #585: all text står på samma frostade glas och går att läsa, på TV och mobil, genom hela spelet.
async function granska(page: Page, vy: string) {
  await page.waitForTimeout(700)
  expect.soft(await utanGlas(page), `${vy}: utanför glaset`).toEqual([])
  expect.soft(await svagText(page), `${vy}: låg kontrast`).toEqual([])
}

async function spel(browser: import('@playwright/test').Browser, tv: Page) {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await granska(tv, 'startsida tv')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2, 3]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 740 } })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  return phones
}

test('startsidan och lobbyn', async ({ browser, page: tv }) => {
  const phones = await spel(browser, tv)
  await granska(phones[0], 'anslut mobil')
  await skipJoinSteps(phones[0])
  await granska(phones[0], 'lobby mobil')
  await granska(tv, 'lobby tv')
  const start = await browser.newPage({ viewport: { width: 360, height: 740 } })
  await start.goto('/')
  await granska(start, 'startsida mobil')
  for (const phone of [start, ...phones]) await phone.close()
})

for (const [namn, platser] of [
  ['introt och Would you rather', ['intro', 'wyr']],
  ['charaden', ['charades-start', 'charades-play', 'charades-result']],
  ['Gissa tiden, gissningen och finalen', ['timing', 'guess', 'final']]
] as const) {
  test(namn, async ({ browser, page: tv }) => {
    test.setTimeout(90000)
    const phones = await spel(browser, tv)
    for (const plats of platser) {
      await jump(tv, plats)
      await expect(phones[0].getByTestId('phase').or(phones[0].locator('.wyr-mobile')).first()).toBeAttached()
      await granska(tv, plats + ' tv')
      for (const [index, phone] of phones.slice(0, 2).entries()) await granska(phone, `${plats} mobil ${index + 1}`)
      if (plats === 'intro' || plats === 'guess') {
        await phones[0].getByRole('button', { name: /Spelbok/ }).click()
        await granska(phones[0], plats + ' spelbok')
        await phones[0].getByRole('tab', { name: /Misstankar/ }).click()
        await granska(phones[0], plats + ' misstankar')
        await phones[0].getByRole('button', { name: /Spelbok/ }).click()
      }
      if (plats === 'guess') {
        await phones[0].getByRole('button', { name: /Gissa/ }).first().click()
        await granska(phones[0], 'gissning mobil')
      }
    }
    for (const phone of phones) await phone.close()
  })
}
