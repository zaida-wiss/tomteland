import { test, expect, type Page } from '@playwright/test'
import { rutaIRuta, skrikigaKnappar, svagText, tomRuta, utanGlas } from './glas.js'
import { jump } from './hopp.js'
import { finishNameStep, joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

// #585: all text står på samma frostade glas och går att läsa, på TV och mobil, genom hela spelet.
async function granska(page: Page, vy: string) {
  await page.waitForTimeout(700)
  expect.soft(await utanGlas(page), `${vy}: utanför glaset`).toEqual([])
  expect.soft(await rutaIRuta(page), `${vy}: ruta i en ruta`).toEqual([])
  expect.soft(await skrikigaKnappar(page), `${vy}: knappar`).toEqual([])
  expect.soft(await tomRuta(page), `${vy}: tom ruta`).toBe(0)
  // Byter vyn mitt i mätningen gäller nästa mätning.
  let svag = await svagText(page)
  for (let again = 0; svag.length && again < 2; again++) svag = await svagText(page)
  expect.soft(svag, `${vy}: låg kontrast`).toEqual([])
}

async function spel(browser: import('@playwright/test').Browser, tv: Page, steps = false) {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await granska(tv, 'startsida tv')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2, 3]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 740 } })
    if (steps && count === 1) await phone.goto(url!)
    else await joinGame(phone, url!)
    await expectPlayers(tv, steps ? count - 1 : count)
    phones.push(phone)
  }
  return phones
}

test('startsidan och lobbyn', async ({ browser, page: tv }) => {
  const phones = await spel(browser, tv, true)
  await granska(phones[0], 'anslut mobil')
  await phones[0].getByRole('dialog', { name: 'Egen bild' }).getByRole('button', { name: 'Hoppa över' }).click()
  await phones[0].getByRole('button', { name: 'Klar' }).click({ force: true })
  await granska(phones[0], 'namnsteget med det som saknas')
  await finishNameStep(phones[0])
  await expectPlayers(tv, 3)
  await granska(phones[0], 'lobby mobil')
  for (const text of ['.own .elf-info strong', '.own .balance', '.own button']) {
    const fri = phones[0].locator(text).first()
    await expect(fri).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(fri).toHaveCSS('color', 'rgb(255, 255, 255)')
  }
  // Mobilen visar inte om de andra är anslutna.
  expect((await phones[0].getByText('Mobiler', { exact: true }).locator('xpath=ancestor::dl').boundingBox())!.width).toBeLessThan(2)
  await granska(tv, 'lobby tv')
  const start = await browser.newPage({ viewport: { width: 360, height: 740 } })
  await start.goto('/')
  await granska(start, 'startsida mobil')
  for (const phone of [start, ...phones]) await phone.close()
})

for (const [namn, platser] of [
  ['introt och Would you rather', ['intro', 'wyr']],
  ['charaden', ['charades-start', 'charades-play', 'charades-result']],
  ['Gissa tiden', ['timing']],
  ['gissningen och finalen', ['guess', 'final']]
] as const) {
  test(namn, async ({ browser, page: tv }) => {
    // Ägarens beslut 2026-12-24 (#641). Ta bort raden när minispelet ligger i spelordningen (#476).
    test.skip(process.env.TEST_DEV === '1' && namn === 'Gissa tiden', 'Gissa tiden ligger inte i spelordningen än, så dev kan inte nå det.')
    test.setTimeout(90000)
    const phones = await spel(browser, tv)
    for (const plats of platser) {
      await jump(tv, plats, phones)
      await expect(phones[0].getByTestId('phase').or(phones[0].locator('.wyr-mobile')).first()).toBeAttached()
      // Gissarens bildkort kommer efter nedräkningen. Utan väntan mäts bara nedräkningen lokalt (#1247).
      if (plats === 'charades-play') await expect.poll(async () => (await Promise.all(phones.map(p => p.locator('.kort').count()))).some(Boolean), { timeout: 30000 }).toBe(true)
      await granska(tv, plats + ' tv')
      // Spelets namn och TV:ns fasrubrik upprepar det som redan syns. De finns kvar för skärmläsare.
      for (const text of [tv.locator('header h1'), tv.getByTestId('phase'), phones[0].locator('header h1')]) {
        for (const e of await text.all()) expect.soft(await e.evaluate(n => n.closest('header, h2')!.getBoundingClientRect().width), `${plats}: onödig text`).toBeLessThan(2)
      }
      for (const [index, phone] of phones.slice(0, 2).entries()) await granska(phone, `${plats} mobil ${index + 1}`)
      if (plats === 'intro' || plats === 'guess') {
        await phones[0].getByRole('button', { name: /Spelbok/ }).click()
        await granska(phones[0], plats + ' spelbok')
        await phones[0].getByRole('tab', { name: /Misstankar/ }).click()
        await granska(phones[0], plats + ' misstankar')
        await phones[0].getByRole('button', { name: /Spelbok/ }).click()
      }
      if (plats === 'guess') {
        const gissa = phones[0].getByRole('button', { name: /^Gissningar/ })
        await gissa.click()
        await granska(phones[0], 'gissning mobil')
        // Rutan stängs igen, så att den inte täcker knapparna på vägen till finalen.
        await gissa.click()
      }
    }
    for (const phone of phones) await phone.close()
  })
}
