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
  // Ägaren 2026-12-28: köpen ligger längst ner även under den öppna budgivningen.
  await giveView(phone, { auction: { items: ['reveal', 'hacker'], about, resolved: false, acted: [1, 2], me }, call: { price: 50, coins: 70, open: true } })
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
  for (const name of ['samtal', 'uppdrag']) {
    const box = (await phone.getByRole('button', { name: new RegExp('Köp ett ' + name) }).boundingBox())!
    expect(box.y + box.height, 'ovanför flikarna').toBeLessThanOrEqual(568 - 28)
  }
  for (const page of [phone, other]) await page.context().close()
})

// Ägaren 2026-12-28: fördelarna står på podierna i bakgrundsbilden. Ringarnas mitt i bildens egna punkter (1672 × 941).
const RINGAR = [[536, 477], [686, 537], [874, 631], [1060, 537], [1201, 477]] as const

for (const [width, height] of [[1280, 720], [960, 540], [1920, 1080], [1024, 768]] as const) {
  test(`fördelarna står på podierna på TV:n ${width}×${height}`, async ({ browser, page: tv }) => {
    await tv.setViewportSize({ width, height })
    await giveView(tv, { auction: open(0) })
    const [phone, other] = await room(browser, tv, [{ balance: 70 }, { balance: 70 }])
    await tv.getByRole('button', { name: 'Hela spelet' }).click()
    const images = tv.locator('.auktion-tv .auktion-saker img')
    await expect(images).toHaveCount(5)
    // Samma beskärning som bakgrunden (cover, mitten).
    const scale = Math.max(width / 1672, height / 941)
    for (const [index, [x, y]] of RINGAR.entries()) {
      const box = (await images.nth(index).boundingBox())!
      expect(Math.abs(box.x + box.width / 2 - (width / 2 + (x - 836) * scale)), `podium ${index + 1} i sidled`).toBeLessThan(3)
      // Det synliga föremålet vilar på ringen. Bildfilerna har olika mycket genomskinlig luft under sig.
      const luft = [.036, .094, .026, .12, .17][index]!
      expect(Math.abs(box.y + box.height * (1 - luft) - (height / 2 + (y - 470.5) * scale)), `podium ${index + 1} i höjdled`).toBeLessThan(16 * scale)
    }
    await expectNothingCut(tv, 'TV podier')
    for (const page of [phone, other]) await page.context().close()
  })
}

// Ägaren 2026-12-28: på mobilen kan man även köpa samtal och uppdrag. De syns inte på TV:n.
test('mobilen har podierna och köpen utan ruta, och TV:n visar inga köp', async ({ browser, page: tv }) => {
  const call = { price: 50, coins: 70, open: true }
  await giveView(tv, { auction: open(0) })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
  await giveView(phone, { auction: open(70), call })
  await joinGame(phone, url!)
  await expectPlayers(tv, 1)
  const other = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
  await joinGame(other, url!)
  await expectPlayers(tv, 2)
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await expect(phone.getByTestId('phase')).toHaveText('Introduktion')
  const items = phone.locator('.auktion-bilder button')
  await expect(items).toHaveCount(5)
  for (const item of await items.all()) {
    const box = (await item.boundingBox())!
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
    // Varje tryck når just den saken.
    await item.click({ trial: true })
  }
  await items.nth(3).click()
  await expect(phone.getByRole('button', { name: 'Bjud' })).toBeVisible()
  await expect(phone.getByRole('button', { name: /Köp ett samtal/ })).toBeVisible()
  await expect(phone.getByRole('button', { name: /Köp ett uppdrag/ })).toBeVisible()
  await expect(phone.getByRole('dialog')).toHaveCount(0)
  // Längst ner i vyn, under budet, med priset under namnet, och ovanför flikarna.
  const bud = (await phone.getByRole('button', { name: 'Bjud' }).boundingBox())!
  for (const name of ['samtal', 'uppdrag']) {
    const button = phone.getByRole('button', { name: new RegExp('Köp ett ' + name) })
    const box = (await button.boundingBox())!
    expect(box.y).toBeGreaterThan(bud.y + bud.height - 1)
    expect(box.y + box.height).toBeLessThanOrEqual(568 - 28)
    const title = (await button.locator('span span').first().boundingBox())!
    const price = (await button.locator('span span').last().boundingBox())!
    expect(price.y).toBeGreaterThan(title.y)
    expect(price.height, 'priset på en rad').toBeLessThan(20)
    await button.click({ trial: true })
  }
  await expect(phone.locator('.auktion-mobil')).not.toContainText('Du har 70')
  await expect(tv.getByRole('button', { name: /Köp ett/ })).toHaveCount(0)
  await expect(tv.getByText(/Köp ett/)).toHaveCount(0)
  expect(await violations(phone), 'mobil med köp').toEqual([])
  await expectNothingCut(phone, 'mobil med köp')
  await expectMobileFit(phone)
  for (const page of [phone, other]) await page.context().close()
})

// Gråa knappar får en förklaring, och vyn ska ändå rymmas på den minsta mobilen.
for (const [state, call, text] of [
  ['utan råd', { price: 50, coins: 0, open: true }, 'Du har inte råd.'],
  ['redan köpt', { price: 50, coins: 70, open: false }, 'Du har redan köpt på den här platsen.'],
  ['väntande samtal', { price: 50, coins: 70, open: false, queued: true }, 'Samtalet är köpt och kommer i detektivstugan.']
] as const) {
  test(`köpen ${state} är gråa med förklaring och ryms på 320 × 568`, async ({ browser, page: tv }) => {
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
    const pages: Page[] = []
    for (const count of [1, 2]) {
      const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
      await giveView(phone, { auction: open(70), call })
      await joinGame(phone, url!)
      await expectPlayers(tv, count)
      pages.push(phone)
    }
    await tv.getByRole('button', { name: 'Hela spelet' }).click()
    const phone = pages[0]!
    await expect(phone.getByTestId('phase')).toHaveText('Introduktion')
    await phone.getByRole('button', { name: 'Hacker', exact: true }).click()
    await expect(phone.getByText(text)).toBeVisible()
    for (const name of ['samtal', 'uppdrag']) {
      const button = phone.getByRole('button', { name: new RegExp('Köp ett ' + name) })
      await expect(button).toBeDisabled()
      const box = (await button.boundingBox())!
      expect(box.y + box.height, 'ovanför flikarna').toBeLessThanOrEqual(568 - 28)
    }
    expect(await violations(phone), state).toEqual([])
    await expectNothingCut(phone, state)
    await expectMobileFit(phone)
    for (const page of pages) await page.context().close()
  })
}
