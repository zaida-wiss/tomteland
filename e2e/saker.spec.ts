import { test, expect } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'

// Säker på det? Muntligt (#534): en utmaning var, TV:ns klocka och en enda knapp på mobilen.
test('den på tur startar klockan och stoppar, och turen går vidare', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.slow()
  await tv.emulateMedia({ reducedMotion: 'reduce' })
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
  await jump(tv, 'bet')

  // Satsningen på Ja eller Nej (#535) är öppen först. Den som inte har tomtepengar kan inte satsa, så den andra avstår.
  await expect(second.getByRole('group', { name: 'Ja eller Nej' })).toBeVisible()
  await second.getByRole('button', { name: 'Ja', exact: true }).click()
  await expect(second.getByRole('button', { name: '5', exact: true })).toBeDisabled()
  // #1013: medan man satsar ser bara den som satsar utmaningen. TV:n säger vem som saknas, och ingen klocka går.
  await expect(second.locator('.saker-text')).toBeVisible()
  await expect(first.locator('.saker-text')).toHaveCount(0)
  await expect(tv.locator('.saker-text')).toHaveCount(0)
  await expect(tv.getByText(/^Väntar på /)).toBeVisible()
  await expect(tv.getByRole('timer')).toHaveCount(0)
  for (const screen of [tv, first, second]) expect(await violations(screen)).toEqual([])
  for (const phone of phones) await expectMobileFit(phone)
  await expectNothingCut(tv, 'TV satsning')
  await expectNothingCut(second, 'mobil satsning')
  await second.getByRole('button', { name: 'Avstå', exact: true }).click()
  const start = first.getByRole('button', { name: 'Starta klockan', exact: true })
  await expect(start).toBeVisible()
  await expect(second.getByText('Titta på TV:n.')).toBeVisible()
  await expect(second.getByRole('button', { name: /Stopp|Starta klockan|Jag missade/ })).toHaveCount(0)
  const challenge = tv.locator('.saker-text')
  await expect(first.locator('.saker-text')).toHaveText(await challenge.innerText())
  await expect(tv.getByRole('timer')).toHaveCount(0)

  // Spelledaren byter utmaning innan klockan har startat.
  const before = await challenge.innerText()
  tv.once('dialog', dialog => dialog.accept())
  await tv.getByRole('button', { name: 'Byt utmaning' }).click()
  await expect(challenge).not.toHaveText(before)
  await expect(first.locator('.saker-text')).toHaveText(await challenge.innerText())
  for (const screen of [tv, first, second]) expect(await violations(screen)).toEqual([])
  for (const phone of phones) await expectMobileFit(phone)
  await expectNothingCut(tv, 'TV före klockan')
  await expectNothingCut(first, 'mobil före klockan')

  await start.click()
  await expect(tv.getByRole('button', { name: 'Byt utmaning' })).toHaveCount(0)
  const end = first.getByRole('button', { name: /^(Stopp|Jag missade)$/ })
  await expect(end).toHaveAttribute('aria-disabled', 'false')
  // #1013: uppläsningen finns kvar för den på tur medan klockan går.
  await expect(first.getByRole('button', { name: 'Läs upp', exact: true })).toBeVisible()
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await expectMobileFit(first)
  await expectNothingCut(tv, 'TV klockan går')
  await expectNothingCut(first, 'mobil klockan går')

  // Tappar den på tur anslutningen, här genom att ladda om, pausar spelet som i julcharader.
  await first.reload()
  for (const phone of phones) await phone.getByRole('button', { name: 'Starta', exact: true }).click()
  await expect(end).toHaveAttribute('aria-disabled', 'false')
  await end.click()
  // En klarad utmaning får först tio sekunders protesttid (#536).
  await expect(tv.locator('.saker-resultat')).toContainText(/Klarad|Inte klarad/, { timeout: 15000 })
  await expect(first.locator('.saker-resultat')).toBeVisible()
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await expectNothingCut(tv, 'TV resultat')

  // Nästa i tur: den första avstår och den andra startar.
  await expect(first.getByRole('group', { name: 'Ja eller Nej' })).toBeVisible({ timeout: 10000 })
  await first.getByRole('button', { name: 'Avstå', exact: true }).click()
  await expect(second.getByRole('button', { name: 'Starta klockan', exact: true })).toBeVisible({ timeout: 10000 })
  await expect(first.getByText('Titta på TV:n.')).toBeVisible()

  // Efter minispelet ligger inget från det kvar på mobilerna.
  tv.once('dialog', dialog => dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await expect(tv.getByText('Klart!')).toBeVisible()
  for (const phone of phones) await expect(phone.locator('.saker')).toHaveCount(0)
  for (const phone of phones) await phone.close()
})
