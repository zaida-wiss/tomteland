import { test, expect, type Browser, type Page } from '@playwright/test'
import type { GameView } from '@tomteland/shared'
import { giveView } from './spelvy.js'
import { joinGame } from './intro.js'
import { violations, expectPlayers } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'

// #491: nisseauktionen efter ett minispel. Auktionen läggs in i vyn på vägen från servern, så att den syns utan att spelet når dit.
type Auction = NonNullable<GameView['auction']>
// Alla fem sakerna, så att den trångaste skärmen mäts.
const about = { reveal: 'Välj en spelare och få veta om hen har ett uppdrag. Då misslyckas det.', hacker: 'Välj en spelare, stå över minispelet och få dubbelt så mycket som hen tjänar.' }
const open = (balance: number): Auction => ({ items: ['reveal', 'peek', 'pass', 'hacker', 'point'], about, resolved: false, acted: [2], me: { balance, passed: false } })

async function room(browser: Browser, tv: Page, phones: { balance: number }[]) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const pages: Page[] = []
  for (const [index, { balance }] of phones.entries()) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
    await giveView(phone, { auction: open(balance) })
    await joinGame(phone, url!)
    await expectPlayers(tv, index + 1)
    pages.push(phone)
  }
  return pages
}

test('auktionen syns på TV:n och mobilen, och följer tillgänglighetsreglerna och ger ingen kapad text', async ({ browser, page: tv }) => {
  await giveView(tv, { auction: open(0) })
  const [rich, poor] = await room(browser, tv, [{ balance: 7 }, { balance: 0 }])
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await expect(tv.getByRole('heading', { name: 'Nisseauktion' })).toBeVisible()
  await expect(rich.getByRole('group', { name: 'Välj en sak' })).toBeVisible()
  // #1074: auktionen ligger i vyn, och budet visas först för den sak man klickar på. Man kan byta sak.
  await expect(rich.getByRole('dialog')).toHaveCount(0)
  await expect(rich.getByRole('button', { name: 'Bjud' })).toHaveCount(0)
  await rich.getByRole('button', { name: 'Peka ut', exact: true }).click()
  await rich.getByRole('button', { name: 'Hacker', exact: true }).click()
  await expect(rich.getByRole('button', { name: 'Hacker', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(rich.getByRole('form', { name: 'Hacker' })).toBeVisible()
  await expect(rich.getByRole('button', { name: 'Bjud' })).toBeVisible()
  // Ljudknappen kommer när TV:n har berättat klart.
  await expect(rich.getByRole('button', { name: 'Läs upp' })).toBeVisible({ timeout: 25000 })
  const sound = rich.waitForRequest(request => request.url().endsWith('/audio/fordel-hacker.mp3'))
  await rich.getByRole('button', { name: 'Läs upp' }).click()
  await sound
  // Har man inga tomtepengar finns inget bud att lägga, bara att avstå.
  await poor.getByRole('button', { name: 'Hacker', exact: true }).click()
  await expect(poor.getByRole('button', { name: 'Bjud' })).toHaveCount(0)
  await expect(poor.getByRole('button', { name: 'Avstå' })).toBeVisible()
  await expect(tv.getByRole('button', { name: 'Hoppa över auktionen' })).toBeVisible()
  // Klar och Nästa ska inte finnas under budgivningen.
  await expect(rich.getByRole('button', { name: 'Klar', exact: true })).toHaveCount(0)
  await expect(rich.getByRole('button', { name: 'Nästa', exact: true })).toHaveCount(0)
  expect(await violations(tv), 'TV auktion').toEqual([])
  expect(await violations(rich), 'mobil auktion').toEqual([])
  expect(await violations(poor), 'mobil utan pengar').toEqual([])
  await expectNothingCut(tv, 'TV auktion')
  await expectNothingCut(rich, 'mobil auktion')
  await expectMobileFit(rich)
  await expectNothingCut(poor, 'mobil utan pengar')
  for (const phone of [rich, poor]) await phone.context().close()
})

test('man bjuder en gång på en sak, och ett dubbeltryck ger bara ett bud', async ({ browser, page: tv }) => {
  await giveView(tv, { auction: open(0) })
  const [phone, other] = await room(browser, tv, [{ balance: 7 }, { balance: 7 }])
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  // Auktionen ritas om när spelet lämnar lobbyn. Vänta på det, annars försvinner budet som just skickades (#769).
  await expect(phone.getByTestId('phase')).toHaveText('Introduktion')
  await phone.getByRole('button', { name: 'Hacker', exact: true }).click()
  await phone.getByLabel('Bud').fill('3')
  await phone.getByRole('button', { name: 'Bjud' }).dblclick()
  await expect(phone.getByRole('status').filter({ hasText: 'Ditt svar är inskickat' })).toBeVisible()
  await expect(phone.getByRole('button', { name: 'Bjud' })).toHaveCount(0)
  await expect(phone.getByRole('button', { name: 'Avstå' })).toHaveCount(0)
  // Den andra avstår, och då syns ingens bud för någon annan än sig själv.
  await other.getByRole('button', { name: 'Avstå' }).click()
  await expect(other.getByRole('status').filter({ hasText: 'Ditt svar är inskickat' })).toBeVisible()
  for (const page of [phone, other]) await page.context().close()
})

test('TV:n visar buden och vem som vann när alla har bjudit', async ({ browser, page: tv }) => {
  const results = [{ seat: 1, kind: 'hacker', amount: 5, won: true }, { seat: 2, kind: 'hacker', amount: 3, won: false }]
  await giveView(tv, { auction: { items: ['hacker'], resolved: true, acted: [1, 2], results } })
  await room(browser, tv, [{ balance: 7 }, { balance: 7 }])
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await expect(tv.getByRole('list', { name: 'Buden' })).toContainText('vann för 5')
  await expect(tv.getByRole('list', { name: 'Buden' })).toContainText('förlorade med 3')
  expect(await violations(tv), 'TV efter auktionen').toEqual([])
  await expectNothingCut(tv, 'TV efter auktionen')
})

// #492: efter de dolda buden höjer man öppet. TV:n räknar ner varje sak och mobilen bara den egna.
test('den öppna budgivningen syns på TV:n och mobilen, och ryms på en liten skärm', async ({ browser, page: tv }) => {
  const war = [{ kind: 'hacker' as const, seat: 2, amount: 8, remaining: 60000 }, { kind: 'reveal' as const, seat: 1, amount: 5 }]
  const me = { balance: 30, passed: false, bid: { kind: 'hacker' as const, amount: 3 }, war: { high: 8, leading: false, remaining: 60000 } }
  await giveView(tv, { auction: { items: ['reveal', 'hacker'], resolved: false, acted: [1, 2], war } })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
  await giveView(phone, { auction: { items: ['reveal', 'hacker'], resolved: false, acted: [1, 2], me } })
  await joinGame(phone, url!)
  await expectPlayers(tv, 1)
  const other = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
  await joinGame(other, url!)
  await expectPlayers(tv, 2)
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await expect(tv.getByRole('list', { name: 'Budgivningen' })).toContainText('leder med 8')
  await expect(tv.getByRole('list', { name: 'Budgivningen' })).toContainText('för 5')
  await expect(phone.getByTestId('phase')).toHaveText('Introduktion')
  await expect(phone.getByRole('button', { name: '+1', exact: true })).toBeVisible()
  await expect(phone.getByRole('button', { name: '+10', exact: true })).toBeVisible()
  await phone.getByLabel('Egen summa').fill('12')
  await expect(phone.getByRole('button', { name: 'Höj' })).toBeVisible()
  expect(await violations(tv), 'TV budgivning').toEqual([])
  expect(await violations(phone), 'mobil budgivning').toEqual([])
  await expectNothingCut(tv, 'TV budgivning')
  await expectNothingCut(phone, 'mobil budgivning')
  await expectMobileFit(phone)
  for (const page of [phone, other]) await page.context().close()
})
