import { test, expect, type Page } from '@playwright/test'
import { expectPlayers, skipSummary, violations } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { joinGame } from './intro.js'
import { fyll } from './manga.js'

// #1284 och #1285: loppet och paketet spelas på sina platser i Hela spelet. TV:n visar dem och går vidare till resultatet.
test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
const shots = process.env.BILDER

for (const [place, heading] of [['skridskolopp', 'Skridskolopp'], ['paketet', 'Paketet som sprängs']] as const) {
  test(`${heading} i Hela spelet med åtta spelare`, async ({ browser, page: tv }) => {
    test.setTimeout(90000)
    await tv.setViewportSize({ width: 1280, height: 720 })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
    const phone: Page = await (await browser.newContext({ viewport: { width: 360, height: 740 } })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, 1)
    const sockets = await fyll(tv, Array.from({ length: 7 }, () => undefined), 1)
    await jump(tv, place)

    if (place === 'skridskolopp') {
      // Åtta spelare: två heat, fyra bredvid varandra, alla i heatet syns.
      await expect(tv.getByRole('list', { name: 'Banan' }).getByRole('listitem')).toHaveCount(4)
      await expect(tv.locator('.skridsko-lage')).toContainText('Heat 1 av 2')
    } else await expect(tv.locator('.parcel-tv li[data-seat]')).toHaveCount(8)
    await expectNothingCut(tv, heading + ' i Hela spelet')
    expect(await violations(tv)).toEqual([])
    if (shots) {
      await tv.screenshot({ path: `${shots}/tv-${place}.png` })
      await phone.screenshot({ path: `${shots}/mobil-${place}.png` })
    }

    tv.once('dialog', dialog => void dialog.accept())
    await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
    await skipSummary(tv)
    await phone.close()
    for (const socket of sockets) socket.disconnect()
  })
}
