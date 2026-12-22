import { test, expect } from '@playwright/test'


test('spelaren väljer eget namn, slumpar nytt och lägger in egen bild som syns på TV:n', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await phone.goto(url!)
  const field = phone.getByLabel('Ditt nissenamn')
  const lotted = await field.inputValue()
  expect(lotted).toMatch(/nisse$/i)
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText(lotted)).toBeVisible()

  await field.fill('Pelle')
  await field.press('Enter')
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText('Pelle', { exact: true })).toBeVisible()

  await phone.getByRole('button', { name: 'Slumpa nytt nissenamn' }).click()
  await expect(field).not.toHaveValue('Pelle')
  await expect(field).toHaveValue(/nisse$/i)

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
  await expect(tv.locator('.elf-portrait image[href^="data:"]')).toHaveAttribute('href', /^data:image\/jpeg;base64,/)
  await expect(phone.locator('.elf-portrait image[href^="data:"]')).toHaveCount(1)

  await phone.getByRole('button', { name: 'Ta bort egen bild' }).click()
  await expect(tv.locator('.elf-portrait image[href^="data:"]')).toHaveCount(0)
  await phone.close()
})

test('två nissar får inte heta samma sak', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const first = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await first.goto(url!)
  await first.getByLabel('Ditt nissenamn').fill('Pelle')
  await first.getByLabel('Ditt nissenamn').press('Enter')
  await expect(tv.getByRole('list', { name: 'Spelare' }).getByText('Pelle', { exact: true })).toBeVisible()
  const second = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await second.goto(url!)
  const field = second.getByLabel('Ditt nissenamn')
  const before = await field.inputValue()
  await field.fill('pelle')
  await field.press('Enter')
  await expect(second.getByText('Namnet är upptaget')).toBeVisible()
  await expect(field).toHaveValue(before)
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
    const panel = phone.getByRole('region', { name: 'Din nisse' })
    const right = async (name: string) => {
      const box = (await panel.getByRole('button', { name }).boundingBox())!
      return box.x + box.width
    }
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
