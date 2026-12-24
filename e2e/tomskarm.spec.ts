import { test, expect } from '@playwright/test'
import { violations } from './helpers.js'
import { joinGame } from './intro.js'

// #289 – docs/design/DESIGN_SYSTEM.md, Tom skärm.
test('inget enskilt klick på TV:n lämnar spelet eller hoppar över något', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const link = tv.getByRole('link', { name: 'Gå med' })
  const url = (await link.getAttribute('href'))!
  const questions: string[] = []
  tv.on('dialog', dialog => { questions.push(dialog.message()); void dialog.dismiss() })

  await link.click()
  await expect.poll(() => questions.length).toBe(1)
  expect(tv.context().pages()).toHaveLength(1)

  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await joinGame(phone, url)
  const second = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await joinGame(second, url)
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  const skip = tv.getByRole('button', { name: 'Hoppa över introt' })
  await skip.click()
  await expect.poll(() => questions.length).toBe(2)
  await expect(skip).toBeVisible()
  await expect(tv.getByRole('button', { name: 'Hoppa över Would you rather' })).toHaveCount(0)
  await phone.close()
  await second.close()
})

test('mobilens val för hela spelet är små symboler uppe till höger', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const phone = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
  await joinGame(phone, url)
  const second = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await joinGame(second, url)
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  for (const name of ['Pausa', 'Lämna spelet']) {
    const button = phone.getByRole('button', { name, exact: true })
    await expect(button).toBeAttached()
    await expect(button).toHaveText('')
    await expect(button.locator('svg')).toHaveCount(1)
    const box = (await button.boundingBox())!
    expect(box.width).toBeGreaterThanOrEqual(24)
    expect(box.width).toBeLessThanOrEqual(56)
    expect(box.x).toBeGreaterThan(180)
    expect(box.y).toBeLessThan(120)
  }
  const [pause, leave] = await Promise.all(['Pausa', 'Lämna spelet'].map(name => phone.getByRole('button', { name, exact: true }).boundingBox()))
  expect(pause!.x + pause!.width).toBeLessThanOrEqual(leave!.x)
  expect(await violations(phone)).toEqual([])
  await phone.close()
  await second.close()
})
