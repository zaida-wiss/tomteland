import { test, expect } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'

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
  await step.getByRole('button', { name: 'Vuxen' }).click()
  await step.getByRole('button', { name: 'Klar' }).click()

  // #899: först nisse, sedan nissenamnet. Spelaren räknas och syns i portalen först i lobbyn.
  const pick = phone.getByRole('dialog', { name: 'Välj din nisse' })
  await expect(pick).toBeVisible()
  await expectPlayers(tv, 0)
  await expect(tv.locator('.portal-nisse')).toHaveCount(0)
  await pick.getByRole('button', { name: 'Nästa nissefigur' }).click()
  await pick.getByRole('button', { name: 'Välj', exact: true }).click()
  const arrive = phone.getByRole('dialog', { name: 'Ditt nissenamn' })
  await expect(arrive.locator('.nisse-name')).toHaveText(/nisse$/i)
  await expectPlayers(tv, 0)
  await arrive.getByRole('button', { name: 'Gå in' }).click()
  await expectPlayers(tv, 1)
  await expect(tv.locator('.portal-nisse')).toHaveCount(1)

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

// #544: man kommer inte till lobbyn och räknas inte förrän namnet är skrivet och Vuxen eller Barn är valt.
for (const [width, height] of [[320, 568], [360, 800]] as const) {
  test(`Vuxen eller Barn måste väljas före lobbyn på ${width}×${height}`, async ({ browser, page: tv }) => {
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
    const phone = await (await browser.newContext({ viewport: { width, height } })).newPage()
    await phone.goto(url!)
    await phone.getByRole('dialog', { name: 'Egen bild' }).getByRole('button', { name: 'Hoppa över' }).click()
    const step = phone.getByRole('dialog', { name: 'Ditt namn' })
    const field = step.getByRole('textbox', { name: 'Ditt namn' })
    const choice = step.getByRole('group', { name: 'Vuxen eller barn' })
    const [adult, child] = [choice.getByRole('button', { name: 'Vuxen' }), choice.getByRole('button', { name: 'Barn' })]
    const next = step.getByRole('button', { name: 'Klar' })
    const green = 'rgb(62, 207, 110)'
    // Från start är inget valt och inget har fokuskant. Steget går inte att hoppa över.
    for (const button of [adult, child]) await expect(button).toHaveAttribute('aria-pressed', 'false')
    await expect(choice).not.toHaveCSS('border-top-color', green)
    await expect(field).not.toHaveCSS('border-top-color', green)
    await expect(step.getByRole('button', { name: 'Hoppa över' })).toHaveCount(0)
    await expectNothingCut(phone, 'namnsteget')

    // Klar är grå tills allt är ifyllt. Den går ändå att trycka på, och då visas vad som saknas.
    await expect(next).toHaveAttribute('aria-disabled', 'true')
    await expect(next).not.toHaveCSS('border-top-color', green)
    await next.click({ force: true })
    await expect(step.getByRole('alert')).toContainText('Skriv ditt namn')
    await expect(step.getByRole('alert')).toContainText('Välj Vuxen eller Barn')
    await expect(choice).toHaveCSS('border-top-color', green)
    await expect(field).toHaveCSS('border-top-color', green)
    await expectNothingCut(phone, 'namnsteget med det som saknas')
    expect(await violations(phone)).toEqual([])

    await field.fill('Kim')
    await expect(field).not.toHaveCSS('border-top-color', green)
    await expect(next).toHaveAttribute('aria-disabled', 'true')
    await next.click({ force: true })
    await expect(step).toBeVisible()
    await expectPlayers(tv, 0)
    await expect(tv.locator('.player-bar > li')).toHaveCount(0)
    await child.click()
    await expect(child).toHaveAttribute('aria-pressed', 'true')
    await expect(child).toContainText('✓')
    await expect(choice).not.toHaveCSS('border-top-color', green)
    await expect(next).toHaveAttribute('aria-disabled', 'false')
    await expect(next).toHaveCSS('border-top-color', green)
    await next.click()
    await expect(step).toHaveCount(0)
    const pick = phone.getByRole('dialog', { name: 'Välj din nisse' })
    await expect(pick).toBeVisible()
    await expectPlayers(tv, 0)
    await expectNothingCut(phone, 'nissevalet')
    expect(await violations(phone)).toEqual([])
    await expect(pick.getByRole('button', { name: 'Välj', exact: true })).toBeInViewport({ ratio: 1 })
    // Omladdning mitt i flödet behåller det som redan är gjort (#899).
    await phone.reload()
    await expect(pick).toBeVisible()
    await expect(step).toHaveCount(0)
    await pick.getByRole('button', { name: 'Välj', exact: true }).click()
    const arrive = phone.getByRole('dialog', { name: 'Ditt nissenamn' })
    await expect(arrive.getByRole('button', { name: 'Gå in' })).toBeInViewport({ ratio: 1 })
    await expectNothingCut(phone, 'nissenamnet')
    expect(await violations(phone)).toEqual([])
    await phone.reload()
    await expect(pick).toHaveCount(0)
    await arrive.getByRole('button', { name: 'Gå in' }).click()
    await expectPlayers(tv, 1)

    // I lobbyn syns valet och går att ändra. Det finns kvar efter omladdning, utan att stegen kommer tillbaka.
    const mine = phone.getByRole('region', { name: 'Din nisse' })
    await expect(mine.getByRole('button', { name: 'Barn' })).toHaveAttribute('aria-pressed', 'true')
    await mine.getByRole('button', { name: 'Vuxen' }).click()
    await expect(mine.getByRole('button', { name: 'Vuxen' })).toHaveAttribute('aria-pressed', 'true')
    await expect(mine.getByRole('button', { name: 'Barn' })).toHaveAttribute('aria-pressed', 'false')
    await expectNothingCut(phone, 'lobbyn')
    await phone.reload()
    await expect(mine.getByRole('button', { name: 'Vuxen' })).toHaveAttribute('aria-pressed', 'true')
    await expect(phone.getByRole('dialog')).toHaveCount(0)
    await phone.close()
  })
}
