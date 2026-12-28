import { test, expect, type Browser, type Page } from '@playwright/test'
import { expectPlayers, violations, redoRound } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { joinGame } from './intro.js'

// #1016: skridskoåkningen. Mobilen tolkar kameran (här en låtsaskamera), och knapparna gör samma sak.
test.use({ launchOptions: { executablePath: process.env.CHROMIUM_PATH, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } })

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
  await expect(page.getByRole('status')).toContainText('gå ur bild')
  await expect.poll(() => page.locator('video:not(.awake)').evaluate((v: HTMLVideoElement) => v.videoWidth)).toBeGreaterThan(0)
  // Förhandsvisningen och siluetten är en spegel: spelarens höger är till höger på skärmen.
  for (const layer of ['video:not(.awake)', '.skridsko-kamera canvas']) await expect(page.locator(layer)).toHaveCSS('transform', /^matrix\(-1,/)
  await page.getByRole('button', { name: 'Hoppa', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Hoppa', exact: true })).toContainText(/Hoppa \d/)
  await expect(page.getByRole('status')).toHaveText(/^(Ställ dig i figuren|Backa|Gå närmare|Ställ dig i mitten|Stå still)\.$/, { timeout: 12000 })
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
  // #1075: de som åker i första heatet ställer upp sig och trycker Redo.
  await redoRound(tv, phones.slice(0, 4), 1, 6)

  await expect(tv.getByRole('list', { name: 'Banan' }).getByRole('listitem')).toHaveCount(4)
  // #1052: tio spelare delas i sex heat, ett per omgång. De som väntar får veta sin tur och kan öva.
  await expect(tv.locator('.skridsko-lage')).toContainText('Omgång 1 av 6')
  await expect(phones[4]!.locator('.skridsko')).toContainText('Du åker i omgång 2')
  await expect(phones[4]!.locator('video:not(.awake)')).toHaveCount(0)
  // Banan i perspektiv: alla på samma is, med hinder på väg mot dem. Dekoren står still för den som vill ha mindre rörelse.
  const bana = tv.locator('.skridsko-bana')
  await expect(bana.getByRole('img', { name: /^(Hoppa!|Hoppa eller sväng!|Ducka!)$/ }).first()).toBeVisible()
  const dekor = bana.locator('.skridsko-dekor img').first()
  await expect(dekor).toHaveCSS('animation-name', 'none')
  await tv.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(dekor).toHaveCSS('animation-name', 'skridsko-sida')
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

  // Banan börjar efter nedräkningen.
  await expect(tv.locator('.skridsko-lage')).toContainText('s kvar', { timeout: 45000 })
  const lane = (seat: number) => tv.locator(`.skridsko-banor li[data-seat="${seat}"]`)
  for (const [index, pushes] of [[0, 8], [1, 3], [2, 12]] as const) {
    for (let i = 0; i < pushes; i++) {
      await phones[index]!.getByRole('button', { name: 'Ta fart', exact: true }).click()
      await phones[index]!.waitForTimeout(300)
    }
  }
  // Efter sex tag står man vid första hindret tills man har hoppat eller duckat.
  await expect(lane(1)).toHaveAttribute('data-pos', /^([6-9]|1\d)$/)
  await expect(lane(2)).toHaveAttribute('data-pos', /^[3-9]$/)
  await expectNothingCut(tv, 'skridsko åkning')
  await expect(phones[0]!.getByRole('button', { name: 'Pausa' })).toHaveCount(0)
  if (process.env.BILDER) {
    await tv.emulateMedia({ reducedMotion: 'no-preference' })
    await tv.waitForTimeout(1500)
    await tv.screenshot({ path: process.env.BILDER + '/tv-akning.png' })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await phones[0]!.screenshot({ path: process.env.BILDER + '/mobil-akning.png' })
  }

  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await expect(tv.getByRole('button', { name: 'Hoppa vidare' })).toBeVisible()
  for (const phone of phones) await phone.close()
})

// #1071: den som väntar kan öva på sin mobil, och samma kamera går över till åket när det blir ens tur.
test('den som väntar övar utan att påverka heatet, och kameran följer med till åket', async ({ browser, page: tv }) => {
  test.setTimeout(180000)
  const phones = await lobby(browser, tv, 6)
  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()
  await tv.locator('.meny').getByRole('button', { name: /^Skridskoåkning/ }).click()
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await redoRound(tv, phones.slice(0, 2), 1, 6)

  // Sex spelare ger två per heat. Den tredje åker i omgång 2.
  const waiting = phones[2]!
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
  await expect(waiting.getByRole('img', { name: /^Guide/ })).toBeVisible()
  await expect(waiting.getByRole('button', { name: 'Vänster', exact: true })).toContainText('Vänster 0')
  await expect(waiting.getByRole('button', { name: 'Öva' })).toHaveCount(0)
  if (process.env.BILDER) await waiting.screenshot({ path: process.env.BILDER + '/mobil-ova.png' })
  expect(await violations(waiting)).toEqual([])
  await expectNothingCut(waiting, 'övning')
  await waiting.locator('video:not(.awake)').evaluate(video => video.setAttribute('data-samma', 'ja'))

  await expect(tv.locator('.skridsko-lage')).toContainText('s kvar', { timeout: 45000 })
  const lanes = tv.locator('.skridsko-banor li')
  await waiting.getByRole('button', { name: 'Ta fart', exact: true }).click()
  await waiting.waitForTimeout(500)
  await expect(lanes).toHaveCount(2)
  for (const seat of [1, 2]) await expect(tv.locator(`.skridsko-banor li[data-seat="${seat}"]`)).toHaveAttribute('data-pos', '0')

  // Heat 1 åker i mål. Vid hinder duckar eller hoppar man.
  await Promise.all(phones.slice(0, 2).map(async phone => {
    const done = phone.getByText('I mål!')
    for (let i = 0; i < 60 && !await tv.getByRole('heading', { name: 'Omgång 2 av 6' }).isVisible() && !await done.isVisible(); i++) {
      for (const move of ['Ta fart', 'Hoppa', 'Ducka']) {
        await phone.getByRole('button', { name: move, exact: true }).click({ timeout: 2000 }).catch(() => {})
      }
      await phone.waitForTimeout(200)
    }
  }))
  // #1075: heat 2 väntar på Redo från dem som åker, med kameran kvar.
  await redoRound(tv, phones.slice(2, 4), 2, 6)
  await expect(tv.locator('.skridsko-lage')).toContainText('Omgång 2 av 6')

  // Min tur: samma kamera, ingen ny fråga, och räknarna är borta.
  await expect(waiting.locator('video[data-samma="ja"]')).toHaveCount(1)
  await expect(waiting.getByRole('button', { name: 'Vänster', exact: true })).not.toContainText('Vänster 0')
  expect(await waiting.evaluate(() => (window as unknown as { asked: number }).asked)).toBe(1)
  await expect(tv.locator('.skridsko-lage')).toContainText('s kvar', { timeout: 20000 })
  await waiting.getByRole('button', { name: 'Ta fart', exact: true }).click()
  await expect(tv.locator('.skridsko-banor li[data-seat="3"]')).toHaveAttribute('data-pos', '1')
  for (const phone of phones) await phone.close()
})
