import { test, expect, type Page } from '@playwright/test'
import { skipIntro, expectPlayers, helaSpelet } from './helpers.js'
import { joinGame } from './intro.js'
import { jump } from './hopp.js'
import { expectMobileFit } from './mobileFit.js'

// Spelboken mellan rundorna: privata anteckningar som bara finns i spelarens telefon.
test('anteckningar sparas i telefonen mellan rundorna och skickas aldrig till servern', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  const frames: string[] = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    phone.on('websocket', socket => socket.on('framesent', frame => frames.push(String(frame.payload))))
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await helaSpelet(tv)
  // Redan i introt, medan berättaren pratar (beslut 2026-12-23, #583).
  await expect(phones[0].getByRole('button', { name: /Spelbok/ })).toBeVisible()
  await skipIntro(tv)
  await expect(phones[0].getByTestId('phase')).toHaveText('Runda 2')

  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await phones[0].getByLabel('Mina anteckningar').pressSequentially('Bagaren luktade pepparkaka')
  await phones[0].keyboard.press('Enter')
  // #847: anteckningarna är en punktlista. Enter ger en ny punkt, och radering tar bort den tomma.
  await expect(phones[0].getByLabel('Mina anteckningar')).toHaveValue('• Bagaren luktade pepparkaka\n• ')
  await phones[0].keyboard.press('Backspace')
  await expect(phones[0].getByLabel('Mina anteckningar')).toHaveValue('• Bagaren luktade pepparkaka')
  await phones[0].keyboard.press('Enter')
  await phones[0].keyboard.type('Gröna vantar')
  await phones[0].reload()
  await expect(phones[0].getByTestId('phase')).toHaveText('Runda 2')
  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await expect(phones[0].getByLabel('Mina anteckningar')).toHaveValue('• Bagaren luktade pepparkaka\n• Gröna vantar')
  // Den andra telefonen ser aldrig anteckningen, och ingen text skickades till servern.
  await phones[1].getByRole('button', { name: /Spelbok/ }).click()
  await expect(phones[1].getByLabel('Mina anteckningar')).toHaveValue('')
  expect(frames.join('')).not.toContain('pepparkaka')
  for (const phone of phones) await phone.close()
})

// Misstankar i spelboken: strykning och tre nivåer, privata och bara i telefonen.
test('misstankar sparas i telefonen, börjar på grad 3 och skickas aldrig till servern', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  let frames = 0
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    phone.on('websocket', socket => socket.on('framesent', () => { frames++ }))
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  // Facit: vilken nisse som hör till vilket namn, avläst i lobbyn.
  const nissar = new Map(await tv.locator('.roster .elf').evaluateAll(elfs => elfs.map(elf =>
    [elf.querySelector('.nisse-name')!.textContent!, elf.querySelector('[data-nisse]')!.getAttribute('data-nisse')!] as const)))
  expect(nissar.size).toBe(2)
  await helaSpelet(tv)
  await skipIntro(tv)
  await expect(phones[0].getByTestId('phase')).toHaveText('Runda 2')

  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await phones[0].getByRole('tab', { name: /Misstankar/ }).click()
  const rader = phones[0].getByRole('group')
  // Alla 30 nissar går att misstänka, också de som ingen spelar (#1217).
  await expect(rader).toHaveCount(30)
  await expect(rader.locator('[data-nisse]')).toHaveCount(30)
  // Alla börjar på grad 3.
  await expect(phones[0].getByRole('button', { name: 'Misstankegrad 3', pressed: true })).toHaveCount(30)
  const egetPortratt = async () => {
    for (const [nisse, id] of nissar) {
      const rad = phones[0].getByRole('group', { name: nisse, exact: true })
      await expect(rad.locator('[data-nisse]')).toHaveAttribute('data-nisse', id)
    }
  }
  await egetPortratt()
  // #685: utfällningen visar det alla fått veta. Den finns bara i telefonen, aldrig på TV:n.
  const forsta = phones[0].getByRole('group', { name: [...nissar.keys()][0], exact: true }).getByRole('button', { name: /Vad som framkommit om/ })
  await forsta.click()
  await expect(forsta).toHaveAttribute('aria-expanded', 'true')
  await expect(phones[0].getByRole('region', { name: /Framkommet om/ })).toHaveText(/(Hjälper till hos|Är granne med) /)
  await expect(tv.getByText(/Hjälper till hos|Är granne med/)).toHaveCount(0)
  await forsta.click()
  await expect(phones[0].getByRole('region', { name: /Framkommet om/ })).toHaveCount(0)
  const namn = await rader.evaluateAll(rows => rows.map(rad => rad.getAttribute('aria-label')!))
  const alfabetiskt = [...namn].sort((a, b) => a.localeCompare(b, 'sv'))
  expect(namn).toEqual(alfabetiskt)
  const [forst, sist] = alfabetiskt
  const innan = frames
  // Den sist i alfabetet får högsta graden och hamnar överst. Den första frias och blir grå.
  await rader.filter({ has: phones[0].getByText(sist, { exact: true }) }).getByRole('button', { name: 'Misstankegrad 5' }).click()
  await rader.filter({ has: phones[0].getByText(forst, { exact: true }) }).getByRole('button', { name: 'Fri från misstanke' }).click()
  await expect(rader.first()).toHaveAttribute('aria-label', sist)
  await expect(rader.last()).toHaveAttribute('data-fri', 'true')
  // Även den som inte längre är misstänkt går att fälla ut.
  await rader.last().getByRole('button', { name: /Vad som framkommit om/ }).click()
  await expect(rader.last().getByRole('region')).toBeVisible()
  // Att markera skickar ingenting till servern (en omladdning gör det, så mät före den).
  expect(frames).toBe(innan)
  await phones[0].reload()
  await expect(phones[0].getByTestId('phase')).toHaveText('Runda 2')
  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await phones[0].getByRole('tab', { name: /Misstankar/ }).click()
  await expect(rader.first()).toHaveAttribute('aria-label', sist)
  await expect(rader.first().getByRole('button', { name: 'Misstankegrad 5' })).toHaveAttribute('aria-pressed', 'true')
  await expect(rader.last()).toHaveAttribute('data-fri', 'true')
  await egetPortratt()
  // Tillbaka på grad 3 går att välja igen.
  await rader.first().getByRole('button', { name: 'Misstankegrad 3' }).click()
  await expect(phones[0].getByRole('button', { name: 'Misstankegrad 5', pressed: true })).toHaveCount(0)
  // Den andra telefonen ser inget.
  await phones[1].getByRole('button', { name: /Spelbok/ }).click()
  await phones[1].getByRole('tab', { name: /Misstankar/ }).click()
  await expect(phones[1].getByRole('button', { name: 'Misstankegrad 3', pressed: true })).toHaveCount(30)
  for (const phone of phones) await phone.close()
})

// #575: en nedfälld nisse (grad 0) blir grå och hamnar längst ner, märkena finns kvar, och en grad höjer den igen.
test('nedfälld nisse hamnar sist, och en grad gör fotot vanligt igen även efter omladdning', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  let frames = 0
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    phone.on('websocket', socket => socket.on('framesent', () => { frames++ }))
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await helaSpelet(tv)
  await skipIntro(tv)
  await expect(phones[0].getByTestId('phase')).toHaveText('Runda 2')
  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await phones[0].getByRole('tab', { name: /Misstankar/ }).click()
  const rader = phones[0].getByRole('group')
  await expect(rader).toHaveCount(30)
  const [forst, sist] = await rader.evaluateAll(rows => rows.map(rad => rad.getAttribute('aria-label')!))
  const forstRad = rader.filter({ has: phones[0].getByText(forst, { exact: true }) })
  const sistRad = rader.filter({ has: phones[0].getByText(sist, { exact: true }) })
  const innan = frames

  // Fälls ner: raden är grå och sist, och märkena står kvar.
  await forstRad.getByRole('button', { name: 'Fri från misstanke' }).click()
  // Graden syns direkt, men kortet ligger kvar i två sekunder, så att man hinner se vad man gjorde (ägaren 2026-12-31, #1394).
  await expect(forstRad).toHaveAttribute('data-fri', 'true')
  await phones[0].waitForTimeout(1200)
  expect(await rader.first().getAttribute('aria-label')).toBe(forst)
  // En ny ändring börjar om väntan.
  await forstRad.getByRole('button', { name: 'Misstankegrad 1' }).click()
  await phones[0].waitForTimeout(1200)
  expect(await rader.first().getAttribute('aria-label')).toBe(forst)
  await forstRad.getByRole('button', { name: 'Fri från misstanke' }).click()
  await expect(rader.last()).toHaveAttribute('aria-label', forst)
  await expect(rader.last()).toHaveAttribute('data-fri', 'true')
  await expect(forstRad.getByRole('button', { name: 'Misstankegrad 3', pressed: true })).toHaveCount(0)
  await expect(forstRad.getByRole('button', { name: 'Misstankegrad 1' })).toBeVisible()

  // Höjs till grad 4: raden är vanlig, ligger överst, och fokus stannar på knappen.
  await forstRad.getByRole('button', { name: 'Misstankegrad 4' }).click()
  await expect(rader.first()).toHaveAttribute('aria-label', forst)
  await expect(rader.first()).not.toHaveAttribute('data-fri', 'true')
  await expect(forstRad.getByRole('button', { name: 'Misstankegrad 4' })).toBeFocused()
  expect(frames).toBe(innan)

  await phones[0].reload()
  await expect(phones[0].getByTestId('phase')).toHaveText('Runda 2')
  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await phones[0].getByRole('tab', { name: /Misstankar/ }).click()
  await expect(rader.first()).toHaveAttribute('aria-label', forst)
  await expect(rader.first().getByRole('button', { name: 'Misstankegrad 4', pressed: true })).toHaveCount(1)
  await expect(rader.first()).not.toHaveAttribute('data-fri', 'true')

  // Dra över märkena: sist går upp till grad 5 och ligger överst, så att raden under den inte flyttar sig när man drar i den.
  await sistRad.getByRole('button', { name: 'Misstankegrad 5' }).click()
  await expect(rader.first()).toHaveAttribute('aria-label', sist)
  // Med 30 nissar skrollar listan (#1217).
  await forstRad.scrollIntoViewIfNeeded()
  const mark = (grad: number) => forstRad.getByRole('button', { name: 'Misstankegrad ' + grad }).boundingBox()
  const tre = await mark(3)
  const ett = await mark(1)
  await phones[0].mouse.move(tre!.x + tre!.width / 2, tre!.y + tre!.height / 2)
  await phones[0].mouse.down()
  await phones[0].mouse.move(ett!.x + ett!.width / 2, ett!.y + ett!.height / 2, { steps: 5 })
  await phones[0].mouse.up()
  await expect(forstRad.getByRole('button', { name: 'Misstankegrad 1', pressed: true })).toHaveCount(1)
  await expect(rader.last()).toHaveAttribute('aria-label', forst)
  for (const phone of phones) await phone.close()
})

// #316: under paus kan varje spelare öppna spelboken och ändra sina misstankar, också mitt i ett minispel.
test('misstankar går att ändra under paus och finns kvar när spelet fortsätter', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await helaSpelet(tv)
  await skipIntro(tv)
  // Charaden pågår: då är spelboken stängd tills någon pausar.
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(phones[0].locator('.charade')).toBeVisible()
  // Symbolen ligger kvar i marginalen hela spelet, även under minispel (beslut 2026-12-24, #441).
  await expect(phones[0].getByRole('button', { name: /Spelbok/ })).toHaveCount(1)
  await tv.getByRole('button', { name: 'Pausa' }).click()

  for (const phone of phones) {
    await expect(phone.getByText('Pausat', { exact: true })).toBeVisible()
    await expect(phone.getByRole('button', { name: /Spelbok/ })).toBeVisible()
    await expectMobileFit(phone)
    await phone.getByRole('button', { name: /Spelbok/ }).click()
    await phone.getByRole('tab', { name: /Misstankar/ }).click()
    await phone.getByRole('group').first().getByRole('button', { name: 'Misstankegrad 5' }).click()
    await expect(phone.getByRole('button', { name: 'Misstankegrad 5', pressed: true })).toHaveCount(1)
    await expectMobileFit(phone)
    // Boken stängs, och Starta går att nå igen.
    await phone.getByRole('button', { name: /Spelbok/ }).click()
    await phone.getByRole('button', { name: 'Starta', exact: true }).click()
  }
  await expect(phones[0].getByText('Pausat', { exact: true })).toHaveCount(0)

  // Nästa paus: samma grad finns kvar.
  await tv.getByRole('button', { name: 'Pausa' }).click()
  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await phones[0].getByRole('tab', { name: /Misstankar/ }).click()
  await expect(phones[0].getByRole('group').first().getByRole('button', { name: 'Misstankegrad 5', pressed: true })).toHaveCount(1)
  for (const phone of phones) await phone.close()
})

// #576: vem, föremål, plats och motiv ser likadana ut och fungerar likadant, från att spelet börjar.
test('misstankar har fyra kategorier som sparas var för sig och ryms på liten mobil', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  let frames = 0
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
    phone.on('websocket', socket => socket.on('framesent', () => { frames++ }))
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await helaSpelet(tv)
  const [phone] = phones
  const oppna = async () => {
    await phone.getByRole('button', { name: /Spelbok/ }).click()
    await phone.getByRole('tab', { name: /Misstankar/ }).click()
  }
  const rader = phone.getByRole('group')
  const kategori = (namn: string) => phone.getByRole('tab', { name: namn, exact: true })
  await oppna()
  await expect(kategori('Vem')).toHaveAttribute('aria-selected', 'true')
  await expect(rader).toHaveCount(30)
  const innan = frames
  const valda: Record<string, string> = {}
  for (const namn of ['Föremål', 'Plats', 'Motiv']) {
    await kategori(namn).click()
    await expect(kategori(namn)).toHaveAttribute('aria-selected', 'true')
    expect(await rader.count()).toBeGreaterThan(1)
    await expect(phone.getByRole('button', { name: 'Misstankegrad 3', pressed: true })).toHaveCount(await rader.count())
    // Varje rad har en synlig bild. Listan får skrolla, men sidan ryms (beslut 2026-12-23, #565).
    // Samma design som gissningens lista (#684): ljudknapp på varje rad, och bild och tryckytor minst 48 px.
    await expect(rader.getByRole('button', { name: /^Lyssna på / })).toHaveCount(await rader.count())
    for (const knapp of [...await rader.first().getByRole('button').all(), ...await phone.getByRole('tab').all()]) {
      const ruta = (await knapp.boundingBox())!
      expect(ruta.height).toBeGreaterThanOrEqual(47.9)
      expect(ruta.width, await knapp.evaluate(e => e.textContent + e.className)).toBeGreaterThanOrEqual(47.9)
    }
    for (const bild of await phone.locator('.misstankar-bild').all()) expect((await bild.boundingBox())!.height).toBeGreaterThanOrEqual(48)
    // Själva bilden, inte bara knappen, är 48 px så att den känns igen.
    for (const bild of await phone.locator('.misstankar-bild > :is(svg, img, .elf-portrait)').all()) expect((await bild.boundingBox())!.width).toBeGreaterThanOrEqual(47.9)
    const lista = (await phone.locator('.misstankar').boundingBox())!
    expect(lista.y + lista.height).toBeLessThanOrEqual(568)
    expect(await phone.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([320, 568])
    expect(await phone.locator('.misstankar').evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true)
    valda[namn] = (await rader.last().getAttribute('aria-label'))!
    await rader.last().getByRole('button', { name: 'Misstankegrad 5' }).click()
    await expect(rader.first()).toHaveAttribute('aria-label', valda[namn])
  }
  await kategori('Vem').click()
  await expect(phone.getByRole('button', { name: 'Misstankegrad 5', pressed: true })).toHaveCount(0)
  expect(frames).toBe(innan)

  await phone.reload()
  await oppna()
  for (const [namn, vald] of Object.entries(valda)) {
    await kategori(namn).click()
    await expect(rader.first()).toHaveAttribute('aria-label', vald)
    await expect(rader.first().getByRole('button', { name: 'Misstankegrad 5', pressed: true })).toHaveCount(1)
  }
  for (const screen of phones) await screen.close()
})

// #1237 och #1039: listan som rullar får minst två tredjedelar av höjden, också när larmet har gått.
for (const [width, height] of [[360, 740], [320, 568]] as const) {
  test(`misstankelistan får två tredjedelar av ${width}x${height} när larmet har gått`, async ({ browser, page: tv }) => {
    test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
    const phones: Page[] = []
    for (const count of [1, 2]) {
      const phone = await (await browser.newContext({ viewport: { width, height }, isMobile: true })).newPage()
      await joinGame(phone, url!)
      await expectPlayers(tv, count)
      phones.push(phone)
    }
    await jump(tv, 'call')
    const [phone] = phones
    await phone.getByRole('button', { name: /Spelbok/ }).click()
    // Larmet står kvar överst när boken öppnas (#1126).
    // Alla ser bilden av det aktuella mysteriet och texten, på varje mobil (ägaren 2026-12-31, #1394).
    for (const mobil of phones) {
      if (mobil !== phone) await mobil.getByRole('button', { name: /Spelbok/ }).click()
      await expect(mobil.locator('.spelbok-larm p')).toBeInViewport({ ratio: 1 })
      const bild = mobil.locator('.spelbok-larm img')
      await expect(bild).toHaveAttribute('src', /^\/mysterier\//)
      await expect(bild).toBeInViewport({ ratio: 1 })
      expect(await bild.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0)
      await expectMobileFit(mobil)
    }
    await phone.getByRole('tab', { name: /Misstankar/ }).click()
    const lista = phone.locator('.misstankar')
    await expect(phone.getByRole('group')).toHaveCount(30)
    expect((await lista.boundingBox())!.height).toBeGreaterThanOrEqual(height * 2 / 3)
    expect(await phone.evaluate(() => document.documentElement.scrollHeight)).toBe(height)
    // Sista raden går att skrolla fram ovanför flikarna nertill.
    await lista.evaluate(e => e.scrollTo(0, e.scrollHeight))
    const sista = (await phone.getByRole('group').last().boundingBox())!
    const flik = await phone.locator('.lada-flik').count() ? (await phone.locator('.lada-flik').first().boundingBox())!.y : height
    expect(sista.y + sista.height).toBeLessThanOrEqual(flik + 0.5)
    for (const screen of phones) await screen.close()
  })
}
