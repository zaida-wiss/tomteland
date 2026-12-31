import { svagText } from './glas.js'
import { test, expect, type Page } from '@playwright/test'
import { skipSummary, skipAuction, skipIntro, skipWait, violations, expectPlayers, helaSpelet } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'

// Beslut 2026-12-24 (#684): varje val är en lista som scrollas neråt. Ett tryck på en rad väljer den.
async function fill(phone: Page) {
  await phone.getByRole('button', { name: 'Misstänkt', exact: true }).click()
  await phone.getByRole('group', { name: 'Välj misstänkt' }).locator('.valslista-rad').nth(0).click()
  await phone.getByRole('button', { name: 'Föremål', exact: true }).click()
  await phone.getByRole('group', { name: 'Välj föremål' }).locator('.valslista-rad').nth(1).click()
  for (const [field, group] of [['Plats', 'Välj plats'], ['Motiv', 'Välj motiv']]) {
    await phone.getByRole('button', { name: field, exact: true }).click()
    const row = phone.getByRole('group', { name: group }).locator('.valslista-rad').nth(1)
    const word = await row.locator('.valslista-namn').innerText()
    await row.click()
    // Namnet som läses upp bär både fältet och det synliga ordet (#357).
    await expect(phone.getByRole('button', { name: `${field}: ${word}`, exact: true })).toBeVisible()
  }
}

// Finalen (#125): hemliga gissningar som försegla på mobilen; TV:n visar bara vem som är klar.
test('slutgissningen förseglas hemligt, och TV:n kan avsluta inlämningen', async ({ browser, page: tv }) => {
  // Tio rundor med samtal tar drygt en minut även utan belastning (#1028, #1026).
  test.setTimeout(test.info().timeout * 6)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [first, second] = phones
  await helaSpelet(tv)
  await skipIntro(tv)
  for (let round = 2; round <= 10; round++) {
    await expect(first.getByTestId('phase')).toHaveText('Runda ' + round)
    for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
    tv.once('dialog', dialog => void dialog.accept())
    await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
    await skipSummary(tv)
    await skipWait(tv)
    if (round < 10) await skipAuction(tv)
    for (const phone of phones) await phone.getByRole('button', { name: 'Klar', exact: true }).click()
    await first.getByRole('button', { name: 'Nästa', exact: true }).click()
  }
  // Ingen gammal auktion får ligga kvar på mobilen när den är avslutad (#491).
  for (const phone of phones) await expect(phone.getByRole('button', { name: 'Avstå' })).toHaveCount(0)
  const list = tv.getByRole('list', { name: 'Slutgissningar' })
  await expect(list.getByText('Väntar')).toHaveCount(2)
  await expect(tv.locator('.player-bar .answered')).toHaveCount(0)

  // Diskussionen först (#367). TV:n startar betänketiden, då går det att försegla.
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Börja betänketiden' }).click()
  await expect(tv.getByText('Betänketid')).toBeVisible()
  await expectMobileFit(first)
  // Formuläret ligger bakom en knapp, så att spelboken går att öppna före gissningen.
  await expect(first.getByRole('button', { name: /Spelbok/ })).toBeVisible()
  await first.getByRole('button', { name: 'Slutgissning' }).click()
  const seal = first.getByRole('button', { name: 'Försegla', exact: true })
  await expect(seal).toBeDisabled()
  // #1217: alla 30 nissar går att peka ut, med namn.
  await first.getByRole('button', { name: 'Misstänkt', exact: true }).click()
  const misstankta = first.getByRole('group', { name: 'Välj misstänkt' })
  await expect(misstankta.locator('.valslista-rad')).toHaveCount(30)
  await expect(misstankta.locator('[data-nisse]')).toHaveCount(30)
  await expectMobileFit(first)
  // Listan stängs utan val.
  await misstankta.getByRole('button', { name: 'Tillbaka' }).click()
  await fill(first)
  await expectMobileFit(first)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await first.getByRole('button', { name: 'Gissa en gång till' }).click()
  await fill(first)
  await seal.click()
  await first.getByRole('button', { name: 'Ja, försegla' }).click()
  await expect(first.getByRole('status').filter({ hasText: 'Förseglad' })).toBeVisible()
  await expect(seal).toHaveCount(0)
  await expect(list.getByText('Förseglad')).toHaveCount(1)
  await expect(list.getByText('Väntar')).toHaveCount(1)

  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Avsluta slutgissningen' }).click()
  for (const screen of [tv, ...phones]) await expect(screen.getByText('Gissningarna är bedömda')).toBeVisible()
  await expect(second.getByRole('button', { name: 'Försegla', exact: true })).toHaveCount(0)

  // Ingen hade rätt (#312): alla trycker Klar och Nästa, och ett minispel till spelas. Gissningen kan köpas efteråt.
  await expect(first.getByText('Ingen löste mysteriet. Nu spelar vi ett minispel till.')).toBeVisible()
  await expectMobileFit(first)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  for (const phone of phones) await phone.getByRole('button', { name: 'Klar', exact: true }).click()
  await first.getByRole('button', { name: 'Nästa', exact: true }).click()
  await expect(first.getByTestId('phase')).toHaveText('Extra minispel')
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await skipSummary(tv)
  await skipWait(tv)
  for (const phone of phones) await phone.getByRole('button', { name: 'Klar', exact: true }).click()
  await first.getByRole('button', { name: 'Nästa', exact: true }).click()
  await expect(first.getByTestId('phase')).toHaveText('Final')
  for (const phone of phones) await phone.close()
})

// Vinnaren (#126). Ingen klient känner lösningen, så bedömningens vy skickas in här. Reglerna testas i finalGuess.test.ts.
test('finalen visar en vinnare, eller vilka som måste göra upp i ett utslag', async ({ browser, page: tv }) => {
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true })
  const phone = await context.newPage()
  const show: ((change: object) => void)[] = []
  for (const screen of [tv, phone]) await screen.routeWebSocket(/socket\.io/, socket => {
    const server = socket.connectToServer()
    let faked = false
    server.onMessage(message => {
      const text = String(message)
      if (text.startsWith('42["game",')) {
        if (faked) return
        const [, view] = JSON.parse(text.slice(2)) as [string, object]
        show[screen === tv ? 0 : 1] = change => {
          faked = true
          socket.send('42' + JSON.stringify(['game', { ...view, ...change }]))
        }
      }
      socket.send(message)
    })
  })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  await joinGame(phone, (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!)
  await expect.poll(() => show.filter(Boolean).length).toBe(2)
  const judged = { closed: true, sealed: [1, 2], waiting: [] }
  const all = (change: object) => show.forEach(send => send(change))

  all({ phase: 'final', names: ['Kalle', 'Lisa'], final: { ...judged, tiebreak: [1, 2] } })
  for (const screen of [tv, phone]) {
    await expect(screen.getByText('Lika! Kim och Lisa löste mysteriet. Ett utslag avgör.')).toBeVisible()
    expect(await violations(screen)).toEqual([])
  }
  await expectMobileFit(phone)

  // Utslaget spelas som Gissa tiden (#852).
  const timing = { stage: 'ready', stopped: [], replay: true, utslag: true, redo: { missing: [1, 2], open: true }, me: { stopped: false, redo: true } }
  all({ phase: 'final', names: ['Kalle', 'Lisa'], final: { ...judged, tiebreak: [1, 2] }, timing })
  await expect(tv.getByText('Utslag: de som ligger lika spelar.')).toBeVisible()
  await expect(phone.getByRole('button', { name: 'Redo', exact: true })).toBeVisible()
  for (const screen of [tv, phone]) {
    expect(await violations(screen)).toEqual([])
    await expectNothingCut(screen, 'utslag i finalen')
  }
  await expectMobileFit(phone)

  all({ phase: 'final', names: ['Kalle', 'Lisa'], winner: 2, final: judged, timing: undefined })
  for (const screen of [tv, phone]) {
    await expect(screen.getByText('Lisa löste mysteriet!')).toBeVisible()
    await expect(screen.getByText(/utslag/)).toHaveCount(0)
    await expect(screen.locator('.player-bar .answered')).toHaveCount(0)
    expect(await violations(screen)).toEqual([])
  }
  await expectMobileFit(phone)

  // En helt rätt tidig gissning avslutar utan slutgissning, så vyn saknar `final` (#714).
  all({ phase: 'final', names: ['Kalle', 'Lisa'], winner: 2, final: undefined })
  for (const screen of [tv, phone]) {
    await expect(screen.getByText('Lisa löste mysteriet!')).toBeVisible()
    await expect(screen.locator('.player-bar .answered')).toHaveCount(0)
  }
  await context.close()
})

// Avslöjandet (#128). Ordningen är beslutad 2026-12-20: vinnaren, lösningen, sambanden, sist alla profiler.
test('TV:n avslöjar i ordning: vinnaren, lösningen, sambanden och alla nissar', async ({ browser, page: tv }) => {
  let show: (change: object) => void = () => {}
  let ready = false
  await tv.routeWebSocket(/socket\.io/, socket => {
    const server = socket.connectToServer()
    let faked = false
    server.onMessage(message => {
      const text = String(message)
      if (text.startsWith('42["game",')) {
        if (faked) return
        const [, view] = JSON.parse(text.slice(2)) as [string, object]
        ready = true
        show = change => {
          faked = true
          socket.send('42' + JSON.stringify(['game', { ...view, ...change }]))
        }
      }
      socket.send(message)
    })
  })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true })
  const phone = await context.newPage()
  await joinGame(phone, (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!)
  await expectPlayers(tv, 1)
  await expect.poll(() => ready).toBe(true)

  // #1383: servern säger slutorden så fort vinnaren är utsedd. TV:n väntar med dem tills avslöjandet är visat.
  const slutord = 'Och så är sagan slut. Tack för att ni spelade. Ni var, ska jag säga, rätt underhållande. Ses nästa jul.'
  const ruta = tv.locator('.narration-caption')
  let spelat = 0
  tv.on('request', request => { if (request.url().endsWith('/audio/berattare-slut.mp3')) spelat++ })
  show({ phase: 'final', names: ['Kalle'], winner: 1, final: { closed: true, sealed: [1], waiting: [] },
    narration: 'berattare-slut', narrationText: slutord,
    // Den skyldige kan vara en nisse som ingen spelar (#1217).
    nissar: [{ id: 'N07', name: 'Stjärna' }],
    reveal: { culprit: 'N07', item: 'lykta', place: 'verkstaden', motive: 'Var nyfiken', event: 'theft' } })
  const reveal = tv.getByRole('group', { name: 'Avslöjandet' })
  const next = reveal.getByRole('button', { name: 'Nästa', exact: true })
  await expect(reveal.getByText('Kalle löste mysteriet!')).toBeVisible()
  await expect(reveal.getByText('lykta', { exact: false })).toHaveCount(0)
  // #1136: slutbilden fyller skärmen, utan ruta, med vinnaren längst ner.
  await expect(tv.locator('html')).toHaveAttribute('data-scene', 'lost-theft')
  await expect(tv.locator('#root')).toHaveCSS('background-image', /\/handelser\/theft-lost\.webp/)
  await expect(tv.locator('main > section').last()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  expect((await reveal.getByText('Kalle löste mysteriet!').boundingBox())!.y).toBeGreaterThan(tv.viewportSize()!.height * .6)
  expect(await svagText(tv), 'TV slutbild, kontrast').toEqual([])
  expect(await violations(tv)).toEqual([])

  await expect(ruta).toHaveCount(0)
  await next.click()
  await expect(reveal.getByRole('term')).toHaveText(['Vem', 'Vad', 'Var', 'Varför'])
  await expect(reveal.getByRole('definition')).toContainText(['Stjärna', 'Lykta', 'Tomteverkstaden', 'Var nyfiken'])
  expect(await violations(tv)).toEqual([])

  await next.click()
  await expect(reveal.getByRole('heading', { name: 'Så hänger det ihop' })).toBeVisible()
  await expect(ruta).toHaveCount(0)
  expect(spelat, 'klippet väntar').toBe(0)
  expect(await violations(tv)).toEqual([])

  await next.click()
  await expect(reveal.getByRole('list', { name: 'Alla nissar' }).getByRole('listitem')).toHaveText(['Kalle'])
  await expect(next).toHaveCount(0)
  await expect(ruta.locator('.transcript')).toHaveAttribute('aria-label', slutord)
  await expect.poll(() => spelat).toBeGreaterThan(0)
  expect(await violations(tv)).toEqual([])
  await context.close()
})
