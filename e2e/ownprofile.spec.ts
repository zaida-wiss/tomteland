import { test, expect } from '@playwright/test'
import { skipJoinSteps, typeNisseName } from './intro.js'


test('spelaren väljer eget namn, slumpar nytt och lägger in egen bild som stannar på telefonen', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  // Allt som telefonen skickar, så att bilden aldrig lämnar den (#235).
  const sent: string[] = []
  phone.on('websocket', socket => socket.on('framesent', frame => sent.push(String(frame.payload))))
  phone.on('request', request => sent.push(request.postData() ?? ''))
  await phone.goto(url!)
  await skipJoinSteps(phone)
  const field = phone.getByRole('region', { name: 'Din nisse' }).locator('.name-text.nisse-name')
  const lotted = (await field.innerText()).trim()
  expect(lotted).toMatch(/nisse$/i)
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText(lotted)).toBeVisible()

  await typeNisseName(phone, 'Pelle')
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText('Pelle', { exact: true })).toBeVisible()

  await phone.getByRole('button', { name: 'Slumpa nytt nissenamn' }).click()
  await expect(field).not.toHaveText('Pelle')
  await expect(field).toHaveText(/nisse$/i)

  await phone.getByRole('button', { name: /Egen bild/ }).click()
  // Mönstrad bild, så att flytt och vridning syns i resultatet.
  const pattern = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="100" height="100" fill="red"/><circle cx="140" cy="60" r="30" fill="blue"/><rect y="150" width="200" height="20"/></svg>')
  await phone.getByLabel('Välj bild').setInputFiles({ name: 'ansikte.svg', mimeType: 'image/svg+xml', buffer: pattern })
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
  // Bilden finns kvar efter omladdning, men når varken servern eller TV:n.
  await phone.reload()
  await expect(own.first()).toBeAttached()
  await phone.getByRole('dialog', { name: 'Ditt namn' }).getByRole('button', { name: 'Hoppa över' }).click()
  await expect(own).toHaveCount(1)
  // Ett nytt namn når TV:n, så allt som skickats före det har hunnit fram.
  await typeNisseName(phone, 'Pia')
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText('Pia', { exact: true })).toBeVisible()
  await expect(tv.locator('.elf-portrait image[href^="data:"]')).toHaveCount(0)
  expect(sent.join()).toContain('Pia')
  expect(sent.join()).not.toContain('data:image')

  // #289: ett enda klick tar inte bort bilden.
  phone.once('dialog', dialog => void dialog.dismiss())
  await phone.getByRole('button', { name: 'Ta bort egen bild' }).click()
  await expect(own).toHaveCount(1)
  phone.once('dialog', dialog => void dialog.accept())
  await phone.getByRole('button', { name: 'Ta bort egen bild' }).click()
  await expect(own).toHaveCount(0)
  await phone.reload()
  // Utan sparad bild börjar telefonen om vid fotosteget.
  await expect(phone.getByRole('dialog', { name: 'Egen bild' })).toBeVisible()
  await expect(phone.getByRole('button', { name: 'Ta bort egen bild' })).toHaveCount(0)
  await expect(own).toHaveCount(0)
  await phone.close()
})

test('bilden tas bort från telefonen när spelet avslutas', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await phone.goto(url!)
  await skipJoinSteps(phone)
  await phone.getByRole('button', { name: /Egen bild/ }).click()
  await phone.getByLabel('Välj bild').setInputFiles({ name: 'ansikte.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="100" height="100" fill="red"/></svg>') })
  await phone.getByRole('button', { name: /Använd/ }).click()
  const photos = () => phone.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith('tomteland:photo:')).length)
  await expect.poll(photos).toBe(1)
  tv.once('dialog', dialog => dialog.accept())
  await tv.getByRole('button', { name: 'Avsluta spelet' }).click()
  await expect.poll(photos).toBe(0)
  await phone.close()
})

// Lösningen är hemlig, så en vinnare går inte att spela fram här. Testet ändrar serverns spelbild på vägen till telefonen (#572).
test('bilden är kvar i en final utan vinnare och tas bort när vinnaren är utsedd', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  let show: ((change: object) => void) | undefined
  await phone.routeWebSocket(/socket\.io/, socket => {
    const server = socket.connectToServer()
    server.onMessage(message => {
      const text = String(message)
      if (text.startsWith('42["game",')) {
        const [, view] = JSON.parse(text.slice(2)) as [string, object]
        show = change => socket.send('42' + JSON.stringify(['game', { ...view, ...change }]))
      }
      socket.send(message)
    })
  })
  await phone.goto(url!)
  await skipJoinSteps(phone)
  await phone.getByRole('button', { name: /Egen bild/ }).click()
  await phone.getByLabel('Välj bild').setInputFiles({ name: 'ansikte.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="100" height="100" fill="red"/></svg>') })
  await phone.getByRole('button', { name: /Använd/ }).click()
  await typeNisseName(phone, 'Pia')
  await expect.poll(() => !!show).toBe(true)
  const photos = () => phone.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith('tomteland:photo:')).length)
  const own = phone.locator('.elf-portrait image[href^="data:"]')

  // Löser ingen mysteriet fortsätter spelet, så bilden behövs fortfarande.
  show!({ phase: 'final', final: { closed: true, sealed: [1], waiting: [] } })
  await expect(phone.getByText('Gissningarna är bedömda')).toBeVisible()
  await expect(own.first()).toBeAttached()
  expect(await photos()).toBe(1)

  show!({ phase: 'final', winner: 1 })
  await expect.poll(photos).toBe(0)
  await expect(own).toHaveCount(0)
  await phone.close()
})

test('två nissar får inte heta samma sak', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const first = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await first.goto(url!)
  await skipJoinSteps(first)
  await typeNisseName(first, 'Pelle')
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText('Pelle', { exact: true })).toBeVisible()
  const second = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await second.goto(url!)
  await skipJoinSteps(second)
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
  for (const width of [320, 390]) {
    const phone = await browser.newPage({ viewport: { width, height: 800 } })
    await phone.goto(url!)
    await skipJoinSteps(phone)
    const panel = phone.getByRole('region', { name: 'Din nisse' })
    const right = async (name: string) => { const box = (await panel.getByRole('button', { name }).boundingBox())!; return box.x + box.width }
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
  await phone.goto(url!)
  for (const portrait of [phone.locator('.elf-portrait'), tv.locator('.elf-portrait')]) {
    await expect(portrait).toHaveCSS('background-image', 'none')
  }
  await phone.close()
})
