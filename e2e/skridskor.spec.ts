import { test, expect, type Browser, type Page } from '@playwright/test'
import { expectPlayers, violations, setupRound } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { joinGame } from './intro.js'
import { expectFeetOnIce } from './fotter.js'

// #1016: skridskoåkningen. Mobilen tolkar kameran (här en låtsaskamera). Knappar finns bara bakom rullstolssymbolen (#1143).
test.use({ launchOptions: { executablePath: process.env.CHROMIUM_PATH, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } })

const knappar = (page: Page) => page.getByRole('button', { name: 'Styr med knappar' })

/** Rullstolssymbolen kräver ett avsiktligt val för att slå på knapparna. */
async function valjKnappar(page: Page) {
  await knappar(page).click()
  await page.getByRole('button', { name: 'Ja, styr med knappar' }).click()
}

async function lobby(browser: Browser, tv: Page, count: number) {
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (let i = 1; i <= count; i++) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 740 } })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, i)
    phones.push(phone)
  }
  return phones
}

test('provläget visar kameran och räknar rörelserna, utan spel och utan TV', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/?prova=skridskor')
  await expect(page.getByRole('status')).toContainText('Ställ dig på strecket i mitten')
  await expect.poll(() => page.locator('video:not(.awake)').evaluate((v: HTMLVideoElement) => v.videoWidth)).toBeGreaterThan(0)
  // Förhandsvisningen och siluetten är en spegel: spelarens höger är till höger på skärmen.
  await expect(page.locator('video:not(.awake)')).toHaveCSS('transform', /^matrix\(-1,/)
  // #1143: man styr med kroppen. Inga styrknappar förrän man själv väljer dem.
  await expect(page.getByRole('list', { name: 'Det kameran ser' })).toContainText(/Hoppa \d+/)
  await expect(page.getByRole('button', { name: 'Hoppa', exact: true })).toHaveCount(0)
  await valjKnappar(page)
  await page.getByRole('button', { name: 'Hoppa', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Hoppa', exact: true })).toContainText('Hoppa 1')
  await knappar(page).click()
  await expect(page.getByRole('status')).toContainText(/^(Steg \d av 6|✓ Redo)/, { timeout: 12000 })
  expect(await violations(page)).toEqual([])
  await expectNothingCut(page, 'provläget')
})

test('nissarna åker på TV:n när mobilerna ger rörelser', async ({ browser, page: tv }) => {
  test.setTimeout(180000)
  const phones = await lobby(browser, tv, 10)
  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()
  await tv.locator('.meny').getByRole('button', { name: /^Skridskoåkning/ }).click()
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  // #1159: alla ställer in mobilen samtidigt, också den som åker sist, och TV:n visar vilka som är klara.
  // Med kameran går Redo inte att trycka på förrän rörelserna gjorts. Låtsaskameran gör dem inte, så knappar väljs.
  await expect(phones[9]!.getByRole('list', { name: 'Gör så här' })).toBeVisible()
  await expect(phones[2]!.getByRole('button', { name: 'Redo', exact: true })).toBeDisabled()
  for (const phone of phones) await valjKnappar(phone)
  await phones[9]!.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByText(/Klara: \S/)).toBeVisible()
  if (process.env.BILDER) await tv.screenshot({ path: process.env.BILDER + '/tv-uppstallning.png' })
  await expectNothingCut(tv, 'skridsko uppställning')
  expect(await violations(tv)).toEqual([])
  await setupRound(tv, phones.slice(0, 9))

  await expect(tv.getByRole('list', { name: 'Banan' }).getByRole('listitem')).toHaveCount(2)
  // #1398: högst två åker samtidigt, så tio spelare som åker två gånger var ger tio heat. De som väntar får veta sin tur och kan öva.
  await expect(tv.locator('.skridsko-lage')).toContainText('Omgång 1 av 10')
  await expect(phones[4]!.locator('.skridsko')).toContainText('Du åker i omgång 3')
  await expect(phones[4]!.locator('video:not(.awake)')).toHaveCount(0)
  // Banan i perspektiv: alla på samma is, med hinder på väg mot dem. Inget passerar förbi för den som vill ha mindre rörelse.
  const bana = tv.locator('.skridsko-bana')
  await expect(bana.getByRole('img', { name: /^(Hoppa!|Ducka!|Byt spår!)$/ }).first()).toBeVisible()
  const sidorna = bana.locator('.skridsko-omgivning')
  await expect(sidorna).toBeHidden()
  // #1052: en gemensam slingrande isbana. Med mindre rörelse är den rak och utan svängpilar.
  const pilar = bana.getByRole('img', { name: /^Sväng åt (höger|vänster)$/ })
  const mittspar = bana.locator('[data-spar="2"]')
  const rakt = await mittspar.getAttribute('points')
  await expect(pilar).toHaveCount(0)
  await tv.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(sidorna).toBeVisible()
  await expect(pilar.first()).toBeVisible()
  expect(await mittspar.getAttribute('points')).not.toBe(rakt)
  expect(await pilar.evaluateAll(all => all.every(i => (i as HTMLImageElement).naturalWidth > 0))).toBe(true)
  if (process.env.BILDER) await tv.screenshot({ path: process.env.BILDER + '/tv-nedrakning-rorelse.png' })
  // #1190: före start har ingen åkt, så sidorna står helt stilla.
  const lage = () => sidorna.locator('img').evaluateAll(all => all.map(i => (i as HTMLElement).style.transform).join())
  const fore = await lage()
  await tv.waitForTimeout(500)
  expect(await lage()).toBe(fore)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  // Kyrkan långt bort i början, den nära först mot slutet. Ingen zoom med mindre rörelse.
  const vyer = bana.locator('.skridsko-vy')
  await expect(vyer).toHaveCount(3)
  await expect(vyer.first()).toHaveCSS('transform', 'none')
  await expect(vyer.first()).toHaveCSS('opacity', '1')
  await expect(vyer.last()).toHaveCSS('opacity', '0')
  expect(await tv.locator('img').evaluateAll(all => all.filter(i => !(i as HTMLImageElement).naturalWidth).length)).toBe(0)
  await expect(tv.locator('.skridsko')).toContainText('Ta bort saker från golvet')
  await expect(phones[0]!.locator('.skridsko')).toContainText('Ta bort saker från golvet')
  if (process.env.BILDER) await tv.screenshot({ path: process.env.BILDER + '/tv-nedrakning.png' })
  await expectNothingCut(tv, 'skridsko nedräkning')
  await expectNothingCut(phones[0]!, 'skridsko mobil')
  expect(await violations(tv)).toEqual([])
  expect(await violations(phones[0]!)).toEqual([])

  // Under åket går valet av knappar inte att ändra av misstag.

  // Banan börjar efter nedräkningen.
  await expect(tv.locator('.skridsko-lage')).toContainText('s kvar', { timeout: 45000 })
  const lane = (seat: number) => tv.locator(`.skridsko-banor li[data-seat="${seat}"]`)
  // #1077: fyra spår med hinder i alla. Man byter spår när man vill, och nissarna glider av sig själva.
  for (const spar of [0, 1, 2, 3]) await expect(bana.locator(`.skridsko-hinder[data-lane="${spar}"]`).first()).toBeAttached()
  await expect(lane(1)).toHaveAttribute('data-lane', '1')
  // #1207: alla står på isen, på alla TV-storlekar.
  await expectFeetOnIce(tv)
  await phones[0]!.getByRole('button', { name: 'Vänster', exact: true }).click()
  await expect(lane(1)).toHaveAttribute('data-lane', '0')
  await expect(lane(1)).toHaveAttribute('data-act', 'left')
  await phones[1]!.getByRole('button', { name: 'Ta fart', exact: true }).click()
  await expect(lane(2)).toHaveAttribute('data-pos', /^[1-9]/)
  await expect(phones[0]!.locator('.skridsko')).toContainText('I ditt spår:')
  await expect(knappar(phones[0]!)).toHaveCount(0)
  await expectNothingCut(tv, 'skridsko åkning')
  await expect(phones[0]!.getByRole('button', { name: 'Pausa' })).toHaveCount(0)
  if (process.env.BILDER) {
    await tv.emulateMedia({ reducedMotion: 'no-preference' })
    await tv.waitForTimeout(1500)
    await tv.screenshot({ path: process.env.BILDER + '/tv-akning.png' })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await phones[0]!.screenshot({ path: process.env.BILDER + '/mobil-akning.png' })
  }

  // Ingen gör något mer: alla åker in i något, mobilen säger vad som hände, och efter tre sekunder åker man vidare.
  await expect(lane(1)).toHaveAttribute('data-out', /^(line|branch|hole|drift)$/, { timeout: 20000 })
  await expect(lane(1)).toContainText('💥')
  const besked = phones[0]!.getByRole('alert')
  await expect(besked).toContainText(/Du (åkte in i|plumsade i|hamnade i)/)
  await expect(besked).toContainText('Du reser dig strax och åker vidare.')
  // #1159: bara beskedet, ingen kamera och inga knappar att styra med.
  await expect(phones[0]!.locator('.akar-full:not(.akar-ensam)')).toBeHidden()
  await expect(phones[0]!.getByRole('button', { name: 'Vänster', exact: true })).toHaveCount(0)
  expect(await violations(phones[0]!)).toEqual([])
  await expectNothingCut(phones[0]!, 'krasch mobil')
  if (process.env.BILDER) {
    await phones[0]!.screenshot({ path: process.env.BILDER + '/mobil-krasch.png' })
    await tv.screenshot({ path: process.env.BILDER + '/tv-krasch.png' })
  }
  // #1399: nissen reser sig, och knapparna att styra med kommer tillbaka.
  await expect(besked).toHaveCount(0)
  await expect(lane(1)).not.toHaveAttribute('data-out')
  await expect(phones[0]!.getByRole('button', { name: 'Vänster', exact: true })).toBeVisible()
  // #1159: nästa heat börjar utan ny uppställning, när alla har nått mål trots krascherna.
  await expect(tv.locator('.skridsko-lage')).toContainText('Omgång 2 av 10', { timeout: 60000 })
  await expect(phones[2]!.getByText('Din tur!')).toBeVisible()

  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await expect(tv.getByRole('button', { name: 'Hoppa vidare' })).toBeVisible()
  for (const phone of phones) await phone.close()
})

// #1071: den som väntar kan öva på sin mobil, och samma kamera går över till åket när det blir ens tur.
test('den som väntar övar utan att påverka heatet, och kameran följer med till åket', async ({ browser, page: tv }) => {
  test.setTimeout(180000)
  const phones = await lobby(browser, tv, 6)
  const waiting = phones[2]!
  // #1159: testet görs bara en gång. Den här har redan klarat det, och blir redo av sig själv i uppställningen.
  await waiting.evaluate(() => sessionStorage.setItem(`tomteland.akar.hinder.${location.pathname}${location.search}`, '{}'))
  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()
  await tv.locator('.meny').getByRole('button', { name: /^Skridskoåkning/ }).click()
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  const others = phones.filter(phone => phone !== waiting)
  for (const phone of others) await valjKnappar(phone)
  await setupRound(tv, others)

  // Sex spelare ger två per heat. Den tredje åker i omgång 2.
  await expect(waiting.locator('.skridsko')).toContainText('Du åker i omgång 2')
  await expect(waiting.locator('video:not(.awake)')).toHaveCount(0)
  await expect(phones[0]!.getByRole('button', { name: 'Öva' })).toHaveCount(0)
  await waiting.evaluate(() => {
    const media = navigator.mediaDevices, real = media.getUserMedia.bind(media)
    const w = window as unknown as { asked: number }
    w.asked = 0
    media.getUserMedia = constraints => { w.asked++; return real(constraints) }
  })
  await waiting.getByRole('button', { name: 'Öva' }).click()
  await expect(waiting.getByRole('list', { name: 'Gör så här' })).toBeVisible()
  await expect(waiting.getByRole('list', { name: 'Det kameran ser' })).toContainText(/Vänster \d+/)
  await expect(waiting.getByRole('button', { name: 'Öva' })).toHaveCount(0)
  if (process.env.BILDER) await waiting.screenshot({ path: process.env.BILDER + '/mobil-ova.png' })
  expect(await violations(waiting)).toEqual([])
  await expectNothingCut(waiting, 'övning')

  await expect(tv.locator('.skridsko-lage')).toContainText('s kvar', { timeout: 45000 })
  const lanes = tv.locator('.skridsko-banor li')
  await valjKnappar(waiting)
  await waiting.getByRole('button', { name: 'Vänster', exact: true }).click()
  await waiting.waitForTimeout(500)
  await expect(lanes).toHaveCount(2)
  await expect(tv.locator('.skridsko-banor li[data-act]')).toHaveCount(0)
  await knappar(waiting).click()
  await waiting.locator('video:not(.awake)').evaluate(video => video.setAttribute('data-samma', 'ja'))
  const asked = await waiting.evaluate(() => (window as unknown as { asked: number }).asked)

  // Heat 1 åker i mål: mobilen säger vad som står i spåret, och man hoppar, duckar eller byter spår.
  const RORELSE: [RegExp, string][] = [[/⬅/, 'Vänster'], [/➡/, 'Höger'], [/Hoppa!/, 'Hoppa'], [/Ducka!/, 'Ducka']]
  await Promise.all(phones.slice(0, 2).map(async phone => {
    const hint = phone.getByRole('status').filter({ hasText: 'I ditt spår:' })
    const end = Date.now() + 60000
    while (Date.now() < end && !await tv.getByText('Omgång 2 av 6').isVisible() && !await phone.getByText('I mål!').isVisible() && !await phone.getByRole('alert').isVisible()) {
      const text = await hint.innerText({ timeout: 500 }).catch(() => '')
      const move = RORELSE.find(([pattern]) => pattern.test(text))?.[1]
      if (move) await phone.getByRole('button', { name: move, exact: true }).click({ timeout: 2000 }).catch(() => {})
      await phone.waitForTimeout(500)
    }
    await expect(phone.getByRole('alert')).toHaveCount(0)
  }))
  // #1159: heat 2 börjar utan ny uppställning.
  await expect(tv.locator('.skridsko-lage')).toContainText('Omgång 2 av 6', { timeout: 45000 })
  await expect(waiting.getByText('Din tur!')).toBeVisible()

  // Min tur: samma kamera, ingen ny fråga, och räknarna är borta.
  await expect(waiting.locator('video[data-samma="ja"]')).toHaveCount(1)
  await expect(waiting.getByRole('list', { name: 'Det kameran ser' })).toHaveCount(0)
  expect(await waiting.evaluate(() => (window as unknown as { asked: number }).asked)).toBe(asked)
  await valjKnappar(waiting)
  await expect(tv.locator('.skridsko-lage')).toContainText('s kvar', { timeout: 20000 })
  await waiting.getByRole('button', { name: 'Vänster', exact: true }).click()
  await expect(tv.locator('.skridsko-banor li[data-seat="3"]')).toHaveAttribute('data-act', 'left')
  for (const phone of phones) await phone.close()
})
