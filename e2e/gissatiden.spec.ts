import { test, expect, type Page } from '@playwright/test'
import { violations, expectPlayers, goOn } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'
import { fyll } from './manga.js'

// En klocktid eller ordet sekund, var som helst på skärmen. Ett portnummer i adressen (127.0.0.1:4173) är ingen tid.
const TID = /(?<![\d.])\d{1,2}:\d\d(?!\d)|sekund/

// Skärmbilder till ägaren sparas bara när mappen anges.
const bilder = process.env.GISSATIDEN_BILDER
const bild = async (page: Page, namn: string) => { if (bilder) await page.screenshot({ path: `${bilder}/${namn}.png` }) }

// Gissa tiden (#514): gemensam start, en enda knapp, och bara stoppordningen på TV:n.
test('alla startar tillsammans och stoppar var för sig, utan att någon tid syns', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  // Sex omgångar med riktig klocka: varje ny omgång har tio sekunders mellansteg och tio sekunders nedräkning (#1011).
  test.setTimeout(240000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2, 3]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [first, second, third] = phones
  const stop = (phone: typeof first) => phone.getByRole('button', { name: 'Stopp', exact: true })
  await jump(tv, 'timing')

  await expect(tv.getByText('Vänd mobilen med baksidan uppåt.')).toBeVisible()
  await expect(tv.getByRole('timer', { name: 'Nedräkning' })).toBeVisible()
  await expect(stop(first)).toBeDisabled()
  await expectMobileFit(first)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await expectNothingCut(tv, 'TV nedräkning')
  await expect(tv.getByText('Omgång 1 av 6', { exact: true })).toBeVisible()
  await bild(tv, 'tv-nedrakning')

  await expect(stop(first)).toBeEnabled({ timeout: 15000 })
  for (const screen of [tv, ...phones]) await expect(screen.getByRole('timer')).toHaveCount(0)
  // Bara Stopp, den lilla symbolen för att lämna, lådornas två flikar och spelarens egna symboler, som alltid syns (#449, #477, #496, #441, #445).
  await expect(first.getByRole('button')).toHaveCount(7)
  for (const name of ['Stopp', 'Lämna spelet', 'Dina fördelar', 'Dina uppdrag', 'Spelbok', 'Information', 'Gissningar. Öppnas efter sjätte minispelet']) await expect(first.getByRole('button', { name, exact: true })).toHaveCount(1)
  const box = async (name: string) => (await first.getByRole('button', { name, exact: true }).boundingBox())!
  expect((await box('Stopp')).y + (await box('Stopp')).height).toBeLessThanOrEqual((await box('Dina fördelar')).y)
  expect((await box('Stopp')).y + (await box('Stopp')).height).toBeLessThanOrEqual((await box('Dina uppdrag')).y)
  await expect(tv.getByRole('button', { name: 'Pausa spelet' })).toHaveCount(0)
  await expectMobileFit(first)
  await expectNothingCut(first, 'mobil klockan går')

  await stop(second).dblclick()
  await expect(second.getByText('Du har stoppat')).toBeVisible()
  const order = tv.getByRole('list', { name: 'Har stoppat' }).getByRole('listitem')
  await expect(order).toHaveCount(1)

  // Den som laddar om får samma vy och kan fortfarande stoppa.
  await first.reload()
  await stop(first).click()
  await expect(order).toHaveCount(2)
  for (const screen of [tv, first]) {
    expect(await violations(screen)).toEqual([])
    // Hela skärmen, även miniskylten (#681).
    await expect(screen.getByText(TID)).toHaveCount(0)
  }
  // Fel-fallet (#681): en inlagd tid hittas, både i spelet och i miniskylten, så att kontrollen ovan inte är tom.
  for (const yta of ['.gissatiden', '.invite-mini']) {
    await tv.locator(yta).evaluate(element => element.insertAdjacentHTML('beforeend', '<span data-testid="inlagd-tid">12:34</span>'))
    await expect(tv.getByText(TID)).toHaveCount(1)
    await tv.getByTestId('inlagd-tid').evaluate(element => element.remove())
  }
  await stop(third).click()
  const names = await tv.locator('.player-bar .mini-nisse').allInnerTexts()
  await expect(order).toHaveCount(3)
  for (const [index, name] of [names[1], names[0], names[2]].entries()) await expect(order.nth(index)).toContainText(name)

  // Mellan omgångarna (#1011): tiderna utan vinnare och tomtepengar, och nästa omgång väntar på Redo från alla.
  await expect(tv.getByText('Omgång 1 av 6 är klar. Tryck på Redo för omgång 2.')).toBeVisible()
  const redo = (phone: typeof first) => phone.getByRole('button', { name: 'Redo', exact: true })
  await expect(redo(first)).toBeVisible({ timeout: 15000 })
  await expect(tv.getByText(/Vinnare|tomtepeng/)).toHaveCount(0)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await expectNothingCut(tv, 'TV mellan omgångarna')
  await expectNothingCut(first, 'mobil mellan omgångarna')
  await expectMobileFit(first)
  await bild(tv, 'tv-mellan-omgangarna')
  await bild(first, 'mobil-redo')
  for (let omgang = 2; omgang <= 6; omgang++) {
    for (const phone of phones) await redo(phone).click({ timeout: 15000 })
    await expect(tv.getByText(`Omgång ${omgang} av 6`, { exact: true })).toBeVisible()
    await expect(stop(first)).toBeEnabled({ timeout: 15000 })
    for (const phone of [second, first, third]) await stop(phone).click()
    if (omgang < 6) await expect(tv.getByText(`Omgång ${omgang} av 6 är klar.`)).toBeVisible()
  }
  await expect(tv.getByText('Klart!')).toBeVisible()
  // Tiderna först, sedan vinnaren efter fem sekunder (#515).
  await expect(tv.getByText('Vinnare')).toHaveCount(0)
  await expect(tv.getByText('Vinnare')).toBeVisible({ timeout: 10000 })
  await expect(tv.locator('.gissatiden-storvinnare')).toContainText('sekunder fel sammanlagt')
  expect(await violations(tv)).toEqual([])
  await expectNothingCut(tv, 'TV vinnare')
  // Efter ytterligare fem sekunder sorteras listan och tomtepengarna visas, utan att något nytt händer i spelet (#515).
  await expect(order.first()).toContainText('Plats 1', { timeout: 10000 })
  await expect(order.first()).toContainText('tomtepengar')
  await expect(order.first()).toContainText('s fel')
  await bild(tv, 'tv-slutresultat')
  await bild(third, 'mobil-slut')
  await expectNothingCut(tv, 'TV sorterad lista')
  await expect(tv.getByRole('button', { name: 'Hoppa vidare' })).toBeVisible()
  await expectNothingCut(tv, 'TV klart')
  // Berättarens textruta får inte ligga över listan.
  await expect(tv.locator('.narration-caption')).toHaveCount(0)
  await expectMobileFit(third)
  for (const phone of phones) await phone.close()
})

// Utfallet ryms på TV:n även med många spelare (#515).
for (const [width, height, antal] of [[1280, 720, 10], [1920, 1080, 30]] as const) {
  test(`${antal} spelares utfall ryms på TV:n ${width}×${height}`, async ({ page: tv }) => {
    test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
    test.setTimeout(240000)
    await tv.setViewportSize({ width, height })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const spelare = await fyll(tv, Array.from({ length: antal }, () => undefined))
    await jump(tv, 'timing')
    const nedrakning = tv.getByRole('timer', { name: 'Nedräkning' })
    await expect(nedrakning).toBeVisible()
    await expect(nedrakning).toHaveCount(0, { timeout: 15000 })
    for (const socket of spelare) socket.emit('stop')
    const order = tv.getByRole('list', { name: 'Har stoppat' }).getByRole('listitem')
    await expect(order).toHaveCount(antal)
    for (let omgang = 2; omgang <= 6; omgang++) {
      await expect(tv.getByText(`Omgång ${omgang - 1} av 6 är klar.`)).toBeVisible()
      if (omgang === 2) await expectNothingCut(tv, 'TV mellan omgångarna')
      // Redo öppnar efter mellansteget. Ett för tidigt tryck räknas inte.
      await expect(async () => {
        for (const socket of spelare) socket.emit('redo')
        await expect(nedrakning).toBeVisible({ timeout: 500 })
      }).toPass({ timeout: 20000 })
      await expect(nedrakning).toHaveCount(0, { timeout: 15000 })
      for (const socket of spelare) socket.emit('stop')
    }
    await expect(tv.getByText('Klart!')).toBeVisible()
    await expectNothingCut(tv, 'TV tiderna')
    await expect(tv.getByText('Vinnare')).toBeVisible({ timeout: 10000 })
    await expectNothingCut(tv, 'TV vinnaren')
    await expect(order.first()).toContainText('Plats 1', { timeout: 10000 })
    await expectNothingCut(tv, 'TV sorterad lista')
    // Inom TV:ns säkra yta, de innersta 90 procenten.
    for (const row of await order.all()) {
      const box = (await row.boundingBox())!
      expect(box.y + box.height).toBeLessThanOrEqual(height * 0.95)
    }
    // Därefter kommer resultat och poäng på en egen skärm, med alla spelare och utan att något kapas (#760).
    await goOn(tv)
    const resultat = tv.getByRole('region', { name: 'Resultat och poäng' })
    await expect(resultat.getByRole('listitem')).toHaveCount(antal)
    await expectNothingCut(tv, 'TV resultat och poäng')
    expect(await violations(tv)).toEqual([])
    for (const socket of spelare) socket.disconnect()
  })
}
