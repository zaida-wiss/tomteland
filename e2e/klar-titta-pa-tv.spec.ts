import { test, expect } from '@playwright/test'
import { jump } from './hopp.js'
import { joinGame } from './intro.js'

// #1020: mobilen visar ingen räknare. Vilka som är klara syns på TV:n, dit mobilen hänvisar efter Klar.
test('efter Klar står det Titta på TV:n i mobilen, utan räknare', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const phones = await Promise.all(['Robin', 'Kim'].map(async name => {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true })).newPage()
    await joinGame(phone, new URL(url, tv.url()).href, name)
    return phone
  }))
  await jump(tv, 'letters')
  await expect(tv.getByRole('heading', { name: 'Bokstavsgröten' })).toBeVisible()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()

  for (const phone of phones) await expect(phone.getByRole('button', { name: 'Klar', exact: true })).toBeVisible()
  // #1122: inget antal i panelen. Vem som är klar syns i spelbrädet.
  const bar = tv.locator('.player-bar')
  await expect(bar.getByRole('img', { name: 'Väntar på att bli klar' })).toHaveCount(2)
  await expect(tv.locator('main')).not.toContainText(/\d+ av \d+ klara/)
  for (const phone of phones) await expect(phone.getByTestId('ready')).toHaveCount(0)
  await phones[0].getByRole('button', { name: 'Klar', exact: true }).click()
  // Hänvisningen står en gång, inte två.
  await expect(phones[0].getByRole('status').filter({ hasText: '✓ Klar' })).toBeVisible()
  await expect(phones[0].getByText(/Titta på TV:n/)).toHaveCount(1)
  await phones[0].screenshot({ path: 'test-results/efter-klar.png' })
  await expect(phones[0].getByRole('button', { name: 'Klar', exact: true })).toHaveCount(0)
  await expect(bar.getByRole('img', { name: 'Klar', exact: true })).toHaveCount(1)
  await expect(bar.getByRole('img', { name: 'Väntar på att bli klar' })).toHaveCount(1)
  for (const phone of phones) await phone.context().close()
})

// #1379: medan berättaren pratar finns både raden om henne och raden efter Klar. Mobilen säger meningen en gång.
// Klippen tar aldrig slut, så att berättaren pratar hela testet igenom.
const tystAlv = () => {
  (window as unknown as { Audio: unknown }).Audio = class {
    play() { return Promise.resolve() }
    pause() {}
  }
}

test('mobilen säger Titta på TV:n högst en gång medan berättaren pratar', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  await tv.addInitScript(tystAlv)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const phones = await Promise.all(['Robin', 'Kim'].map(async name => {
    const phone = await (await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true })).newPage()
    await joinGame(phone, new URL(url, tv.url()).href, name)
    return phone
  }))
  const [phone] = phones
  const meningen = phone!.getByText(/Titta på TV:n/).filter({ visible: true })
  await jump(tv, 'news')
  const klar = phone!.getByRole('button', { name: 'Klar', exact: true })
  await expect(klar).toBeVisible()
  await expect(meningen).toHaveCount(1)
  // Den ena har tryckt Klar och väntar på den andra, medan berättaren fortfarande pratar.
  await klar.click()
  await expect(klar).toHaveCount(0)
  await expect(meningen).toHaveCount(1)
  if (process.env.BILDER) await phone!.screenshot({ path: process.env.BILDER + '/1379-mobil.png' })
  for (const p of phones) await p.context().close()
})
