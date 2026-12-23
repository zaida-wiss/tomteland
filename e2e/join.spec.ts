import { test, expect } from '@playwright/test'

test('efter QR-koden: först kameran med ovalen, sedan namnet, sedan lobbyn utan fält', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const context = await browser.newContext({ viewport: { width: 360, height: 800 } })
  const phone = await context.newPage()
  // Testmiljön saknar kamera: en tom ström räcker för att se att kameran öppnas direkt.
  await phone.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => document.createElement('canvas').captureStream()
  })
  await phone.goto(url!)
  const photo = phone.getByRole('dialog', { name: 'Egen bild' })
  await expect(photo.getByLabel('Kameran')).toBeVisible()
  await expect(photo.getByText('Passa in huvudet i ovalen.')).toBeVisible()
  await expect(photo.getByRole('textbox')).toHaveCount(0)
  await photo.getByRole('button', { name: 'Hoppa över' }).click()

  const step = phone.getByRole('dialog', { name: 'Ditt namn' })
  await expect(step.getByRole('textbox')).toHaveCount(1)
  await expect(step.getByText(/nisse/i)).toHaveCount(0)
  await step.getByLabel('Ditt namn', { exact: true }).fill('Kim')
  await step.getByRole('button', { name: 'Klar' }).click()

  const mine = phone.getByRole('region', { name: 'Din nisse' })
  await expect(phone.getByRole('dialog')).toHaveCount(0)
  await expect(mine.getByRole('textbox')).toHaveCount(0)
  await expect(mine.locator('strong')).toHaveText('Kim')
  const figure = (await mine.locator('.elf-portrait').boundingBox())!
  expect((await mine.locator('strong').boundingBox())!.y).toBeGreaterThanOrEqual(figure.y + figure.height - 1)
  // Nissen är störst: halva skärmen. Under står det riktiga namnet, och nissenamnet mycket mindre med citattecken.
  expect(figure.height).toBeGreaterThanOrEqual(phone.viewportSize()!.height * .45)
  const nick = mine.locator('.nisse-line .name-text')
  const size = (node: Element) => parseFloat(getComputedStyle(node).fontSize)
  expect(await nick.evaluate(size)).toBeLessThanOrEqual(await mine.locator('strong').evaluate(size) * .6)
  expect((await nick.boundingBox())!.y).toBeGreaterThanOrEqual((await mine.locator('strong').boundingBox())!.y)
  expect(await nick.evaluate(node => [getComputedStyle(node, '::before').content, getComputedStyle(node, '::after').content])).toEqual(['"”"', '"”"'])
  // Små tärningar till höger, i samma kolumn: en vid figuren och en vid nissenamnet. Ingen bakgrund.
  const dice = [mine.getByRole('button', { name: 'Slumpa ny nissefigur' }), mine.getByRole('button', { name: 'Slumpa nytt nissenamn' })]
  const [body, name] = await Promise.all(dice.map(async die => (await die.boundingBox())!))
  expect(body!.x).toBeGreaterThanOrEqual(figure.x + figure.width - 1)
  expect(Math.abs(body!.x - name!.x)).toBeLessThan(2)
  expect(name!.x).toBeGreaterThanOrEqual((await nick.boundingBox())!.x + (await nick.boundingBox())!.width - 1)
  for (const die of dice) {
    await expect(die).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    expect(await die.evaluate(size)).toBeLessThanOrEqual(18)
  }
  await context.close()
})
