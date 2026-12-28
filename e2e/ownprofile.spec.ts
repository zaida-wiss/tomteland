import { test, expect } from '@playwright/test'
import { expectPlayers } from './helpers.js'
import { joinGame, takePhoto, typeNisseName, finishNameStep, miniLobby, NISSENAMN } from './intro.js'

// Egen bild är bara kameran (#559): Chromiums låtsaskamera ger bilden.
test.use({ launchOptions: {
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
} })

test('spelaren väljer eget namn, slumpar nytt och lägger in egen bild som visas för alla', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await joinGame(phone, url!)
  const field = phone.getByRole('region', { name: 'Din nisse' }).locator('.elf-info .nisse-name')
  const lotted = (await field.innerText()).trim()
  expect(lotted).toMatch(new RegExp('^(' + NISSENAMN + ')$'))
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText(lotted)).toBeVisible()

  // Eget nissenamn går bara i Bara minispel (beslut 2026-12-28).
  const friend = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await joinGame(friend, url!)
  await expectPlayers(tv, 2)
  await miniLobby(tv)
  await typeNisseName(phone, 'Pelle')
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText('Pelle', { exact: true })).toBeVisible()

  await phone.getByRole('button', { name: 'Slumpa nytt nissenamn' }).click()
  await expect(field).not.toHaveText('Pelle')
  await expect(field).toHaveText(/-Nisse$/)
  await friend.close()

  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
  // Kamerans bild, så att flytt och vridning syns i resultatet.
  await takePhoto(phone)
  const image = phone.locator('.photo-stage image[href^="data:"]')
  await expect(image).toHaveCount(1)
  await expect(phone.locator('input[type="range"]')).toHaveCount(0)

  // Två riktiga fingrar: isär och vridna ändrar bilden.
  const before = await image.getAttribute('href')
  const box = (await phone.locator('.photo-stage').boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  const touch = await phone.context().newCDPSession(phone)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x - 20, y, id: 1 }, { x: x + 20, y, id: 2 }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 40, y: y - 30, id: 1 }, { x: x + 40, y: y + 30, id: 2 }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(image).not.toHaveAttribute('href', before!)

  const touched = await image.getAttribute('href')
  await phone.locator('.photo-stage').press('ArrowRight')
  await expect(image).not.toHaveAttribute('href', touched!)
  await expect(phone.getByRole('button', { name: /Kamera/ })).toHaveCount(0)
  await phone.getByRole('button', { name: /Använd/ }).click()
  const own = phone.locator('.elf-portrait image[href^="data:"]')
  await expect(own).toHaveAttribute('href', /^data:image\/jpeg;base64,/)
  // Beslut 2026-12-24 (#683): TV:n visar bilden, både i ramen och i spelpanelen, och den finns kvar efter omladdning.
  const shown = tv.locator('.elf-portrait image[href^="data:"], .mini-portrait image[href^="data:"]')
  await expect(shown.first()).toBeAttached()
  await phone.reload()
  await expect(own.first()).toBeAttached()
  await expect(own).toHaveCount(1)
  // #709: när en ny bild ska tas visas den nuvarande, inte det slumpade ansiktet.
  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
  const editor = phone.getByRole('dialog', { name: 'Egen bild' })
  await expect(editor.locator('image[href^="data:"]')).toHaveCount(1)
  await expect(editor.locator('[data-features]')).toHaveCount(0)
  await editor.getByRole('button', { name: 'Avbryt' }).click()
  await typeNisseName(phone, 'Pia')
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText('Pia', { exact: true })).toBeVisible()
  await expect(tv.getByRole('list', { name: 'Spelare' }).locator('image[href^="data:"]')).toHaveCount(1)
  await tv.reload()
  await expect(tv.getByRole('list', { name: 'Spelare' }).locator('image[href^="data:"]')).toHaveCount(1)

  // #289: ett enda klick tar inte bort bilden.
  phone.once('dialog', dialog => void dialog.dismiss())
  await phone.getByRole('button', { name: 'Ta bort egen bild' }).click()
  await expect(own).toHaveCount(1)
  phone.once('dialog', dialog => void dialog.accept())
  await phone.getByRole('button', { name: 'Ta bort egen bild' }).click()
  await expect(own).toHaveCount(0)
  await expect(tv.locator('image[href^="data:"]')).toHaveCount(0)
  await phone.reload()
  // Namnet och valet är gjorda, så fotosteget kommer inte tillbaka (beslut 2026-12-23, #544).
  await expect(phone.getByRole('button', { name: '📷 Ta foto' })).toBeVisible()
  await expect(phone.getByRole('dialog', { name: 'Egen bild' })).toHaveCount(0)
  await expect(phone.getByRole('button', { name: 'Ta bort egen bild' })).toHaveCount(0)
  await expect(own).toHaveCount(0)
  await phone.close()
})

// #899: fotot tas först och placeras sedan i den nisse man har valt. Allt finns kvar efter omladdning.
test('fotot från första steget placeras i den valda nissen före lobbyn', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 320, height: 568 } })
  await phone.goto(url!)
  const editor = phone.getByRole('dialog', { name: 'Egen bild' })
  await editor.getByRole('button', { name: '📸 Ta bilden' }).click()
  await phone.reload()
  const step = phone.getByRole('dialog', { name: 'Ditt namn' })
  await step.getByRole('textbox', { name: 'Ditt namn' }).fill('Kim')
  await step.getByRole('button', { name: 'Vuxen' }).click()
  await step.getByRole('button', { name: 'Klar' }).click()
  const pick = phone.getByRole('dialog', { name: 'Välj din nisse' })
  await pick.getByRole('button', { name: 'Nästa nissefigur' }).click()
  await pick.getByRole('button', { name: 'Välj', exact: true }).click()
  await phone.reload()
  await expect(editor.locator('.photo-stage image[href^="data:"]')).toHaveCount(1)
  await editor.getByRole('button', { name: /Använd/ }).click()
  const arrive = phone.getByRole('dialog', { name: 'Ditt nissenamn' })
  await expect(arrive.locator('image[href^="data:"]')).toHaveCount(1)
  await arrive.getByRole('button', { name: 'Gå in' }).click()
  await expect(tv.getByRole('list', { name: 'Spelare' }).locator('image[href^="data:"]')).toHaveCount(1)
  await expect(phone.getByRole('dialog')).toHaveCount(0)
  // Råbilden ligger inte kvar på telefonen när den har placerats.
  expect(await phone.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith('tomteland:join:')))).toEqual([])
  await phone.close()
})

test('bilden tas bort från telefonen när spelet avslutas', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await joinGame(phone, url!)
  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
  await takePhoto(phone)
  await phone.getByRole('button', { name: /Använd/ }).click()
  const photos = () => phone.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith('tomteland:photo:')).length)
  await expect.poll(photos).toBe(1)
  tv.once('dialog', dialog => dialog.accept())
  await tv.getByRole('button', { name: 'Avsluta spelet' }).click()
  await expect.poll(photos).toBe(0)
  await phone.close()
})

// Lösningen är hemlig, så en vinnare går inte att spela fram här. Testet ändrar serverns spelbild på vägen till telefonen (#572).
test('bilden är kvar på vinnarvyn och tas bort vid Avsluta', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  let show: ((change: object) => void) | undefined
  // Ett sent svar från servern får inte skriva över den påhittade vyn.
  let faked = false
  await phone.routeWebSocket(/socket\.io/, socket => {
    const server = socket.connectToServer()
    server.onMessage(message => {
      const text = String(message)
      if (text.startsWith('42["game",')) {
        const [, view] = JSON.parse(text.slice(2)) as [string, object]
        if (faked) return
        show = change => {
          faked = true
          socket.send('42' + JSON.stringify(['game', { ...view, ...change }]))
        }
      }
      socket.send(message)
    })
  })
  await joinGame(phone, url!)
  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
  await takePhoto(phone)
  await phone.getByRole('button', { name: /Använd/ }).click()
  await phone.getByRole('button', { name: 'Slumpa ny nissefigur' }).click()
  await expect.poll(() => !!show).toBe(true)
  const photos = () => phone.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith('tomteland:photo:')).length)
  const own = phone.locator('.elf-portrait image[href^="data:"]')

  // Löser ingen mysteriet fortsätter spelet, så bilden behövs fortfarande.
  show!({ phase: 'final', final: { closed: true, sealed: [1], waiting: [] } })
  await expect(phone.getByText('Gissningarna är bedömda')).toBeVisible()
  await expect(own.first()).toBeAttached()
  expect(await photos()).toBe(1)

  // Beslut 2026-12-24 (#700): även på vinnarvyn, tills någon trycker Avsluta.
  show!({ phase: 'final', winner: 1 })
  await expect(phone.getByText(/löste mysteriet/)).toBeVisible()
  await expect(own.first()).toBeAttached()
  expect(await photos()).toBe(1)

  tv.once('dialog', dialog => dialog.accept())
  await tv.getByRole('button', { name: 'Avsluta spelet' }).click()
  await expect.poll(photos).toBe(0)
  await expect(own).toHaveCount(0)
  await phone.close()
})

// #655: hela vägen i ett riktigt flöde, med fotot taget i första steget efter QR-koden.
test('bilden syns i portalen, i kön och när spelet har börjat', async ({ browser, page: tv }) => {
  test.slow()
  // Fejkad Audio: alven pratar klart direkt, så att presentationen börjar.
  await tv.addInitScript(() => {
    const w = window as unknown as { Audio: unknown }
    w.Audio = class {
      src = ''
      duration = 1
      currentTime = 0
      onplaying: (() => void) | null = null
      onended: (() => void) | null = null
      onpause: (() => void) | null = null
      ontimeupdate: (() => void) | null = null
      constructor(src = '') { this.src = src }
      play() {
        setTimeout(() => this.onplaying?.(), 0)
        if (this.src.includes('berattare-intro')) setTimeout(() => this.onended?.(), 500)
        return Promise.resolve()
      }
      pause() { this.onpause?.() }
    }
  })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const name of ['Pia', 'Kim']) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await phone.goto(url!)
    // Första steget öppnar kameran direkt.
    await phone.getByRole('button', { name: '📸 Ta bilden' }).click()
    await finishNameStep(phone, name)
    phones.push(phone)
  }
  const photo = 'image[href^="data:image/jpeg"]'
  // Kön: en nisse står i portalen och är dold i kön, de andra står i kön med sin bild.
  const queue = tv.getByRole('region', { name: 'Spelpanel' }).locator('.elf')
  await expect(queue).toHaveCount(2)
  await expect(queue.locator(photo)).toHaveCount(2)
  await expect(queue.filter({ visible: true }).locator(photo).first()).toBeVisible()
  // Portalen: de turas om, och båda har sin bild.
  const portal = tv.getByRole('figure', { name: 'Tomtelandet' })
  for (const name of ['Pia', 'Kim']) {
    await expect(portal.locator('figcaption b')).toHaveText(name, { timeout: 16000 })
    await expect(portal.locator(photo)).toBeVisible()
  }
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  // Introt går vidare till Would you rather (#1135), och bilden följer med i spelarpanelen.
  await expect(tv.getByText(/fråga 1 av 8/i)).toBeVisible()
  await expect(tv.locator(photo).first()).toBeVisible()
  for (const phone of phones) await phone.close()
})

test('två nissar får inte heta samma sak', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const first = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await joinGame(first, url!)
  const second = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await joinGame(second, url!)
  await expectPlayers(tv, 2)
  await miniLobby(tv)
  await typeNisseName(first, 'Pelle')
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText('Pelle', { exact: true })).toBeVisible()
  const field = second.getByRole('region', { name: 'Din nisse' }).locator('.name-text.nisse-name')
  const before = (await field.innerText()).trim()
  await typeNisseName(second, 'pelle')
  await expect(second.getByText('Namnet är upptaget')).toBeVisible()
  await expect(field).toHaveText(before)
  await first.close()
  await second.close()
})

test('tärningarna följer samma kolumnlinje längst till höger i lobbyn', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const width of [320, 390]) {
    const phone = await browser.newPage({ viewport: { width, height: 800 } })
    await joinGame(phone, url!)
    phones.push({ phone, width })
  }
  // Tärningen för nissenamnet finns bara i Bara minispel (beslut 2026-12-28).
  await expectPlayers(tv, 2)
  await miniLobby(tv)
  for (const { phone, width } of phones) {
    const panel = phone.getByRole('region', { name: 'Din nisse' })
    const right = async (name: string) => { const box = (await panel.getByRole('button', { name }).boundingBox())!; return box.x + box.width }
    await expect(panel.getByRole('button', { name: 'Slumpa nytt nissenamn' })).toBeVisible()
    const margin = await panel.evaluate(el => el.getBoundingClientRect().right
      - parseFloat(getComputedStyle(el).paddingRight) - parseFloat(getComputedStyle(el).borderRightWidth))
    expect(await right('Slumpa ny nissefigur')).toBeCloseTo(margin, 0)
    expect(await right('Slumpa nytt nissenamn')).toBeCloseTo(margin, 0)
    expect(await phone.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await phone.close()
  }
})

test('inget sken bakom nissen', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage()
  await joinGame(phone, url!)
  for (const portrait of [phone.locator('.elf-portrait'), tv.locator('.elf-portrait')]) {
    await expect(portrait).toHaveCSS('background-image', 'none')
  }
  await phone.close()
})
