import { test, expect, type Page } from '@playwright/test'
import { joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

// #919: svarsbilderna till fråga 2C. Frågan dras slumpvis, så vyn byts mot 2C på väg till skärmarna.
const text = 'Lampan går ut på julafton. Du...'
const options = ['Gör skuggdjur på väggen med ficklampan', 'Hämtar ficklampan som du la i lådan i oktober', 'Ropar: Alla hit, vi tänder tusen ljus!', 'Håller den som är rädd för mörkret i handen', 'Tänder ett ljus och tycker att det är mysigt']

async function show2C(page: Page) {
  await page.routeWebSocket(/socket\.io/, socket => {
    const server = socket.connectToServer()
    server.onMessage(message => {
      const raw = String(message)
      if (!raw.startsWith('42["game",')) return socket.send(message)
      const [event, view] = JSON.parse(raw.slice(2)) as [string, { wyr?: object }]
      if (view.wyr) view.wyr = { ...view.wyr, questionId: '2C', text, options }
      socket.send('42' + JSON.stringify([event, view]))
    })
  })
}

const loaded = (page: Page) => expect.poll(() => page.locator('img.wyr-bild').evaluateAll(all => all.filter(e => (e as HTMLImageElement).naturalWidth > 0).length))
const noScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth)

for (const [width, height] of [[320, 568], [360, 800]]) {
  test(`svarsbilderna syns på TV och mobil (${width} × ${height})`, async ({ browser, page: tv }) => {
    await tv.setViewportSize({ width: 1280, height: 720 })
    await show2C(tv)
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
    const phones: Page[] = []
    for (const count of [1, 2]) {
      const phone = await (await browser.newContext({ viewport: { width, height } })).newPage()
      await show2C(phone)
      // Den andra telefonen får inte en av bilderna: svaret ska fungera ändå.
      if (count === 2) await phone.route('**/wyr/2C-1.webp', route => route.abort())
      await joinGame(phone, url!)
      await expectPlayers(tv, count)
      phones.push(phone)
    }
    await tv.getByRole('button', { name: 'Starta spelet' }).click()
    tv.once('dialog', dialog => void dialog.accept())
    await tv.getByRole('button', { name: 'Hoppa över introt' }).click()

    await loaded(tv).toBe(5)
    for (const option of [0, 1, 2, 3, 4]) await expect(tv.getByTestId(`wyr-option-${option}`).locator('img')).toHaveAttribute('src', `/wyr/2C-${option}.webp`)
    expect(await noScroll(tv)).toBe(true)

    const [first, second] = phones
    await loaded(first).toBe(5)
    await expect(second.locator('img.wyr-bild')).toHaveCount(4)
    for (const [option, words] of options.entries()) {
      // Bilden är dekoration: knappens namn är fortfarande bara svaret.
      const button = first.getByRole('button', { name: words, exact: true })
      await expect(button.locator('img')).toHaveAttribute('src', `/wyr/2C-${option}.webp`)
      const [box, image, answer] = [(await button.boundingBox())!, (await button.locator('img').boundingBox())!, (await button.locator('.wyr-answer').boundingBox())!]
      // Ut i kanterna, ovanför texten, och texten ryms i rutan.
      expect(image.width).toBeGreaterThan(box.width - 3)
      expect(image.height).toBeGreaterThan(30)
      expect(image.y + image.height).toBeLessThanOrEqual(answer.y + 1)
      expect(answer.y + answer.height).toBeLessThanOrEqual(box.y + box.height + 1)
    }
    await expect(first.getByRole('button', { name: 'Klar', exact: true })).toBeInViewport({ ratio: 1 })
    // De längsta texterna får skrolla på den minsta telefonen, men aldrig i sidled.
    expect(await first.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (height === 800) expect(await noScroll(first)).toBe(true)

    // Dra nissen till en ruta med bild, och välj rutan vars bild saknas.
    const mine = first.getByRole('button', { name: /^Din nisse/ })
    await mine.dragTo(first.getByRole('button', { name: options[1], exact: true }))
    await expect(mine).toHaveAccessibleName(new RegExp('lådan i oktober'))
    await first.getByRole('button', { name: /^Kompisens nisse/ }).dragTo(first.getByRole('button', { name: options[1], exact: true }))
    for (let i = 0; i < 2; i++) await second.getByRole('button', { name: options[1], exact: true }).click()
    for (const phone of phones) await phone.getByRole('button', { name: 'Klar', exact: true }).click()

    await expect(tv.getByTestId('wyr-hits')).toBeVisible()
    await expect(tv.locator('.wyr-standing-elf')).toHaveCount(2)
    await expect(tv.locator('.wyr-key')).toBeInViewport({ ratio: 1 })
    for (const elf of await tv.locator('.wyr-standing-elf').all()) await expect(elf).toBeInViewport({ ratio: 1 })
    for (const answer of await tv.locator('.wyr-option .wyr-text').all()) await expect(answer).toBeInViewport({ ratio: 1 })
    for (const phone of phones) await phone.context().close()
  })
}
