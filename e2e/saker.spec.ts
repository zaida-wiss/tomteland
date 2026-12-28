import { test, expect, type Page } from '@playwright/test'
import { violations, expectPlayers, redoRound } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'
import { ORAL_PAIRS } from '../server/src/betChallenges.js'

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
  // #1095: den andra röstar om utmaningen klarades, den på tur får inte rösta.
  const cleared = second.getByRole('button', { name: 'Klarad', exact: true })
  await expect(cleared).toBeVisible()
  await expect(first.getByRole('button', { name: /^(Klarad|Inte klarad)$/ })).toHaveCount(0)
  await expect(tv.getByText(/röst saknas/)).toBeVisible()
  for (const screen of [tv, first, second]) expect(await violations(screen)).toEqual([])
  for (const phone of phones) await expectMobileFit(phone)
  await expectNothingCut(tv, 'TV omröstning')
  await expectNothingCut(second, 'mobil omröstning')
  await cleared.click()
  await expect(tv.locator('.saker-resultat')).toContainText(/Klarad|Inte klarad/)
  await expect(first.locator('.saker-resultat')).toBeVisible()
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await expectNothingCut(tv, 'TV resultat')

  // #1075: nästa omgång väntar på Redo.
  await redoRound(tv, phones, 2, 6)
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

// Utmaningen slumpas. Här prövas alla texter på den minsta mobilen, med raderna som kan stå runt dem som mest.
const TEXTS = ORAL_PAIRS.flatMap(pair => [pair.adult.text, pair.child.text])

async function expectAllTextsFit(phone: Page, clock: boolean) {
  await expect(phone.locator('.saker-text')).toBeVisible()
  const overflow = await phone.evaluate(({ texts, clock }) => {
    // Bara textnodernas värde ändras och egna rader läggs till, så att React kan fortsätta rita.
    const text = document.querySelector('.saker-text')!
    const saker = text.closest('.saker')!
    const added: Element[] = []
    const line = (content: string, before: Element | null) => {
      const p = document.createElement('p')
      p.textContent = content
      added.push(saker.insertBefore(p, before))
    }
    // Lagraden och tidsraden finns inte i varje omgång. Det värsta fallet mäts alltid.
    line('Du är i lag 2.', saker.firstElementChild)
    const duration = [...saker.querySelectorAll('p')].find(p => /^\d+ sekunder/.test(p.textContent!))
    const before = duration?.firstChild?.nodeValue
    if (clock && duration) duration.firstChild!.nodeValue = '60 sekunder, hela vägen'
    else if (clock) line('60 sekunder, hela vägen', saker.querySelector('.saker-knapp'))
    const original = text.firstChild!.nodeValue
    const failed = texts.filter(value => {
      text.firstChild!.nodeValue = value
      const main = document.querySelector('main')!
      return [document.documentElement, document.body, main].some(el => el.scrollHeight > innerHeight + 1 || el.scrollWidth > innerWidth + 1)
        || [...saker.querySelectorAll('*')].some(el => el.getBoundingClientRect().bottom > innerHeight + 1)
    })
    text.firstChild!.nodeValue = original
    if (clock && duration) duration.firstChild!.nodeValue = before!
    added.forEach(p => p.remove())
    return failed
  }, { texts: TEXTS, clock })
  expect(overflow).toEqual([])
}

test('alla utmaningar ryms på en liten mobil, i satsningen, före klockan och medan den går', async ({ browser, page: tv }) => {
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

  await expect(second.getByRole('group', { name: 'Ja eller Nej' })).toBeVisible()
  await expectAllTextsFit(second, false)
  await second.getByRole('button', { name: 'Avstå', exact: true }).click()
  const start = first.getByRole('button', { name: 'Starta klockan', exact: true })
  await expect(start).toBeVisible()
  await expectAllTextsFit(first, true)
  await start.click()
  await expect(first.getByRole('button', { name: /^(Stopp|Jag missade)$/ })).toBeVisible()
  await expectAllTextsFit(first, false)
  // #1095: även omröstningen ryms med alla texter.
  await expect(first.getByRole('button', { name: /^(Stopp|Jag missade)$/ })).toHaveAttribute('aria-disabled', 'false')
  await first.getByRole('button', { name: /^(Stopp|Jag missade)$/ }).click()
  await expect(second.getByRole('button', { name: 'Klarad', exact: true })).toBeVisible()
  await expectAllTextsFit(second, false)
  for (const phone of phones) await phone.close()
})
