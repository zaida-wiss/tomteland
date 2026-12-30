import { test, expect, type Locator } from '@playwright/test'
import { skipIntro, expectPlayers, helaSpelet } from './helpers.js'
import { fyll } from './manga.js'
import { jump } from './hopp.js'
import { joinGame } from './intro.js'

// Lokalt är adressen kort. I drift är den lång och får inte spräcka skylten.
const driftnamn = (skylt: Locator) => skylt.locator('p:last-of-type').evaluate(p => { p.textContent = 'tomteland-dev.vercel.app' })

test('TV:ns ram med rundmärke, knappar och berättare sitter på samma ställe genom hela spelet', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const lobbyBadge = tv.getByRole('group', { name: 'Var i spelet' })
  const bar = tv.getByRole('group', { name: 'TV:ns val' })
  const elf = tv.getByRole('img', { name: 'Berättaren, en alv' })
  const badge = tv.locator('.frame-badge')
  const place = async () => ({ badge: await badge.boundingBox(), bar: await bar.boundingBox() })
  await expect(lobbyBadge).toHaveText('Väntar på spelare')
  const lobby = await place()
  expect(lobby.badge!.x).toBeLessThan(200)
  expect(lobby.badge!.y).toBeLessThan(100)
  expect(lobby.bar!.x + lobby.bar!.width).toBeGreaterThan(1280 - 200)
  expect(lobby.bar!.y).toBeLessThan(100)
  await helaSpelet(tv)
  await expect(lobbyBadge).toHaveText('Introduktion')
  const intro = await place()
  expect(intro.badge!.x).toBe(lobby.badge!.x)
  // Beslut #464: rundmärket ligger under anslutningsskylten i miniatyr när spelet har startat (#564).
  expect(intro.badge!.y).toBeGreaterThan(lobby.badge!.y)
  expect(intro.bar!.x + intro.bar!.width).toBeCloseTo(lobby.bar!.x + lobby.bar!.width, 0)
  await skipIntro(tv)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  // Rundmärket är prickar, inte text: tillgängligt namn ”Plats 2 av 10” och ingen synlig ”Runda” (beslut #464).
  const plats = tv.getByRole('group', { name: 'Plats 2 av 10' })
  await expect(plats).toBeVisible()
  await expect(plats).toHaveText('')
  await expect(plats.locator('.prick')).toHaveCount(10)
  await expect(plats.locator('.prick[data-state="nu"]')).toHaveCount(1)
  await expect(plats.locator('.prick[data-state="besokt"]')).toHaveCount(1)
  await expect(plats.locator('.prick[data-state="kommande"]')).toHaveCount(8)
  await expect(plats.locator('.stjarna[data-state="kommande"]')).toHaveCount(1)
  const round = await place()
  expect(round.badge!.x).toBe(lobby.badge!.x)
  // Beslut #464 och designsystemet: prickarna ligger under anslutningsskylten i miniatyr (#564).
  expect(round.badge!.y).toBeGreaterThan(lobby.badge!.y)
  expect(round.badge!.x + round.badge!.width).toBeLessThan(round.bar!.x)
  const box = await elf.boundingBox()
  expect(box!.x).toBeLessThan(100)
  expect(box!.y + box!.height).toBeGreaterThan(720 - 100)
  for (const phone of phones) await phone.close()
})

test('TV:ns anslutningsskylt flyttar upp till vänster i miniatyr när spelet startar (#564)', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await expect(tv.locator('.invite')).toBeVisible()
  await helaSpelet(tv)
  const mini = tv.locator('.invite-mini')
  await expect(mini).toBeVisible()
  await expect(tv.locator('.invite')).toHaveCount(0)
  await driftnamn(mini)
  const skylt = (await mini.boundingBox())!
  // Uppe till vänster, ovanför rundmärket, och utan att skymma spelarlistan.
  expect(skylt.x).toBeLessThan(200)
  expect(skylt.y).toBeLessThan(100)
  const badge = (await tv.getByRole('group', { name: 'Var i spelet' }).boundingBox())!
  expect(skylt.y + skylt.height).toBeLessThanOrEqual(badge.y)
  const forsta = (await tv.locator('.player-bar li').first().boundingBox())!
  expect(skylt.x + skylt.width).toBeLessThanOrEqual(forsta.x)
  // QR-koden är halverad i miniatyren (beslut 2026-12-24, #441). Den ska vara synlig och ha kvar sin ljusa marginal.
  const qr = (await mini.locator('> svg').boundingBox())!
  expect(qr.height).toBeGreaterThanOrEqual(50)
  await expect(tv.getByTestId('number')).toBeVisible()
  await expect(tv.getByRole('link', { name: 'Gå med' })).toBeVisible()
  for (const phone of phones) await phone.close()
})

for (const antal of [2, 30]) {
  test(`anslutningsskylten i miniatyr krockar inte med spelarlistan med ${antal} spelare (#564)`, async ({ page: tv }) => {
    await tv.setViewportSize({ width: 1280, height: 720 })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const spelare = await fyll(tv, Array.from({ length: antal }, (_, i) => `Nisse ${i + 1}`))
    await expect(tv.locator('.player-bar > li')).toHaveCount(antal)
    // Startknappen går bara att trycka på med 2–4 spelare. Med fler hoppar vi till spelet, som trettio-testet.
    if (antal > 4) await jump(tv, 'charades-start')
    else await helaSpelet(tv)
    const skylt = (await tv.locator('.invite-mini').boundingBox())!
    // Skylten ryms i marginalen, på spelbrädet, utan att gå in på spelytan (ägaren 2026-12-24, #441).
    const brada = (await tv.locator('.player-bar').boundingBox())!
    await expect.poll(async () => (await tv.locator('.invite-mini').boundingBox())!.y + (await tv.locator('.invite-mini').boundingBox())!.height).toBeLessThanOrEqual(brada.y + brada.height)
    for (const kort of await tv.locator('.player-bar > li').all()) {
      const ruta = (await kort.boundingBox())!
      const krockar = skylt.x < ruta.x + ruta.width && skylt.x + skylt.width > ruta.x
        && skylt.y < ruta.y + ruta.height && skylt.y + skylt.height > ruta.y
      expect(krockar, `skylt ${JSON.stringify(skylt)} kort ${JSON.stringify(ruta)}`).toBe(false)
    }
    for (const socket of spelare) socket.disconnect()
  })
}

// Ägaren 2026-12-24 (#441): ”den ska rymmas i marginalen och texten ändrar placering utifrån om spelbrädan är hög eller låg”.
test('anslutningsskylten ryms på spelbrädet, med koden till vänster om texten (#1318)', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await helaSpelet(tv)
  const mini = tv.locator('.invite-mini')
  await driftnamn(mini)
  for (const [width, height] of [[960, 540], [1280, 720], [1920, 1080], [1920, 1200], [1920, 700]] as const) {
    await tv.setViewportSize({ width, height })
    await expect(async () => {
      const box = async (l: ReturnType<typeof tv.locator>) => (await l.boundingBox())!
      const skylt = await box(mini), brada = await box(tv.locator('.player-bar')), qr = await box(mini.locator('> svg'))
      const forsta = await box(tv.locator('.player-bar li').first())
      expect(skylt.y + skylt.height).toBeLessThanOrEqual(brada.y + brada.height)
      expect(skylt.x + skylt.width).toBeLessThanOrEqual(forsta.x)
      for (const text of [tv.getByTestId('number'), mini.getByRole('link', { name: 'Gå med' })]) {
        const t = await box(text)
        expect(t.x + t.width).toBeLessThanOrEqual(skylt.x + skylt.width + 1)
        expect(t.x).toBeGreaterThanOrEqual(qr.x + qr.width - 1)
      }
      // Koden är större än före #1318 (5,5 rem).
      expect(qr.width).toBeGreaterThanOrEqual(await tv.evaluate(() => 6.5 * parseFloat(getComputedStyle(document.documentElement).fontSize) - .5))
    }, `${width}x${height}`).toPass({ timeout: 5000 })
  }
  for (const phone of phones) await phone.close()
})

// Ägarens förlaga 2026-12-24: välkomsten på träskyltens bräda och därunder rutan med QR-kod, ”Spelnummer”,
// numret stort, adressen och ”Gå med”, sedan #1318 till höger om koden. Ersätter halveringen i lobbyn. Måtten är andelar av lobbybilden.
test('lobbyskylten följer ägarens förlaga', async ({ page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const skylt = tv.locator('.invite')
  const brada = tv.getByRole('heading', { name: 'Välkommen till Tomteland' })
  for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
    await tv.setViewportSize({ width, height })
    const sh = width * 9 / 16
    await expect(skylt.getByText('Spelnummer')).toBeInViewport()
    await driftnamn(skylt)
    const ruta = (await skylt.boundingBox())!, valkommen = (await brada.boundingBox())!
    const qr = (await skylt.locator('> svg').boundingBox())!
    expect(ruta.width).toBeCloseTo(width * .2, 0)
    expect(qr.height).toBeCloseTo(sh * .16, 0)
    const px = (selector: string) => skylt.locator(selector).evaluate(e => parseFloat(getComputedStyle(e).fontSize))
    expect(await px('.number')).toBeCloseTo(sh * .026, 0)
    for (const text of [skylt.getByText('Spelnummer'), skylt.getByTestId('number'), skylt.getByRole('link', { name: 'Gå med' })]) {
      const t = (await text.boundingBox())!
      expect(t.x).toBeGreaterThanOrEqual(qr.x + qr.width - 1)
      expect(t.x + t.width).toBeLessThanOrEqual(ruta.x + ruta.width + 1)
      expect(t.y + t.height).toBeLessThanOrEqual(ruta.y + ruta.height)
    }
    // Brädan ligger mitt över rutan, ovanför den, med välkomsten på två rader.
    expect(valkommen.x + valkommen.width / 2).toBeCloseTo(ruta.x + ruta.width / 2, -1)
    expect(valkommen.y + valkommen.height).toBeLessThanOrEqual(ruta.y)
    expect(valkommen.width).toBeGreaterThan(ruta.width)
    expect(await brada.evaluate(e => Math.round((e.clientHeight - parseFloat(getComputedStyle(e).paddingTop) * 2) / parseFloat(getComputedStyle(e).lineHeight)))).toBe(2)
  }
})

// Hörnskyltens kod är större (ägaren 2026-12-27, #1003), med 12 px text kvar.
test('anslutningsskyltens kod i hörnet går att skanna och texten är 12 px', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await helaSpelet(tv)
  const mini = tv.locator('.invite-mini')
  await expect(mini).toBeVisible()
  expect((await mini.locator('> svg').boundingBox())!.height).toBeGreaterThanOrEqual(87.5)
  for (const px of await mini.locator('.number, p:last-of-type, > a').evaluateAll(all => all.map(e => parseFloat(getComputedStyle(e).fontSize)))) expect(px).toBe(12)
  for (const phone of phones) await phone.close()
})
