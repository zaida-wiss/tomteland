import { test, expect, type Browser, type Page } from '@playwright/test'
import { expectPlayers, helaSpelet, skipIntro, violations } from './helpers.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'
import { jump } from './hopp.js'

type Vy = { choices?: Record<string, string[]>, nissar?: { id: string }[] }

// Vyn från servern, med möjlighet att lägga till det som annars kräver tio rundor.
async function start(browser: Browser, tv: Page) {
  const context = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })
  const phone = await context.newPage()
  let view: Vy = {}
  let send: (change: object) => void = () => {}
  let faked = false
  await phone.routeWebSocket(/socket\.io/, socket => {
    const server = socket.connectToServer()
    server.onMessage(message => {
      const text = String(message)
      if (text.startsWith('42["game",')) {
        if (faked) return
        view = (JSON.parse(text.slice(2)) as [string, Vy])[1]
        send = change => { faked = true; socket.send('42' + JSON.stringify(['game', { ...view, ...change }])) }
      }
      socket.send(message)
    })
  })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  await joinGame(phone, (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!)
  await expectPlayers(tv, 1)
  // Hela spelet kräver två spelare.
  await joinGame(await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage(), (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!)
  await expectPlayers(tv, 2)
  await helaSpelet(tv)
  await skipIntro(tv)
  await expect(phone.getByRole('button', { name: 'Redo', exact: true })).toBeVisible()
  await expect.poll(() => !!view.choices && !!view.nissar).toBe(true)
  return { context, phone, view: () => view, show: (change: object) => send(change) }
}

const final = (view: Vy) => ({
  phase: 'final', preparation: undefined, final: {
    closed: false, sealed: [], waiting: [1], clock: { stage: 'thinking', remaining: 300000 },
    me: { attemptsLeft: 2, sealed: false, options: { culprit: view.nissar!.map(n => n.id), ...view.choices } }
  }
})

// #1365 och #1366: boken går att fylla i mitt i slutgissningen, och listorna följer den.
test('spelboken går att fylla i under slutgissningen, och gissningens listor följer den', async ({ browser, page: tv }) => {
  const { context, phone, view, show } = await start(browser, tv)
  show(final(view()))
  await phone.getByRole('button', { name: 'Slutgissning' }).click()
  await phone.getByRole('button', { name: 'Spelbok', exact: true }).click()
  await phone.getByRole('tab', { name: /Misstankar/ }).click()
  const rows = phone.locator('.misstankar-rad')
  await expect(rows).toHaveCount(30)
  const struck = (await rows.first().getAttribute('aria-label'))!
  await rows.first().getByRole('button', { name: 'Fri från misstanke' }).click()
  const top = (await rows.nth(20).getAttribute('aria-label'))!
  await phone.getByRole('group', { name: top, exact: true }).getByRole('button', { name: 'Misstankegrad 5' }).click()
  await expectMobileFit(phone)
  await phone.getByRole('button', { name: 'Stäng boken' }).click()

  await phone.getByRole('button', { name: 'Misstänkt', exact: true }).click()
  const list = phone.getByRole('group', { name: 'Välj misstänkt' })
  await expect(list.locator('.valslista-rad')).toHaveCount(29)
  await expect(list.locator('.valslista-namn').first()).toHaveText(top)
  await expect(list.getByText(struck, { exact: true })).toHaveCount(0)
  await list.locator('.valslista-rad').first().click()
  await expect(phone.getByRole('button', { name: `Misstänkt: ${top}`, exact: true })).toBeVisible()

  // Kryssas det valda bort i boken är det inte längre valt.
  await phone.getByRole('button', { name: 'Spelbok', exact: true }).click()
  await phone.getByRole('group', { name: top, exact: true }).getByRole('button', { name: 'Fri från misstanke' }).click()
  // Gissningssymbolen går tillbaka till gissningen.
  await phone.getByRole('button', { name: /^Gissningar/ }).click()
  await expect(phone.getByRole('button', { name: 'Misstänkt', exact: true })).toBeVisible()
  expect(await violations(phone)).toEqual([])
  await context.close()
})

// #1367: resultatet ligger inte kvar över spelet, men står i spelboken tills det finns en vinnare.
test('gissningens resultat går att stänga, försvinner av sig självt och står kvar i spelboken', async ({ browser, page: tv }) => {
  const { context, phone, show } = await start(browser, tv)
  await phone.clock.install()
  const box = phone.getByRole('status', { name: 'Gissningar' })
  show({ guessResults: [{ seat: 1, correct: 1 }] })
  await expect(box).toContainText('1 av 4 rätt')
  await phone.getByRole('button', { name: 'Stäng resultatet' }).click()
  await expect(box).toHaveCount(0)
  // En ny gissning visas, utan den gamla.
  show({ guessResults: [{ seat: 1, correct: 1 }, { seat: 2, correct: 3 }] })
  await expect(box).toContainText('3 av 4 rätt')
  await expect(box).not.toContainText('1 av 4 rätt')
  await phone.clock.fastForward(16000)
  await expect(box).toHaveCount(0)

  await phone.getByRole('button', { name: 'Spelbok', exact: true }).click()
  const log = phone.getByRole('list', { name: 'Gissningar hittills' })
  await expect(log.getByRole('listitem')).toHaveCount(2)
  await expectMobileFit(phone)
  await phone.screenshot({ path: test.info().outputPath('logg.png') })
  expect(await violations(phone)).toEqual([])
  show({ guessResults: [{ seat: 1, correct: 1 }], winner: 2 })
  await expect(log).toHaveCount(0)
  await context.close()
})

// #1368: Redo ligger ovanpå den öppna boken.
test('Redo syns och går att trycka på medan spelboken är öppen', async ({ browser, page: tv }) => {
  const { context, phone } = await start(browser, tv)
  await phone.getByRole('button', { name: 'Spelbok', exact: true }).click()
  await phone.getByRole('tab', { name: /Misstankar/ }).click()
  const ready = phone.getByRole('button', { name: 'Redo', exact: true })
  await expect(ready).toBeInViewport({ ratio: 1 })
  expect(await violations(phone)).toEqual([])
  await phone.screenshot({ path: test.info().outputPath('redo.png') })
  await expectMobileFit(phone)
  await ready.click()
  await expect(phone.getByRole('tab', { name: /Misstankar/ })).toBeVisible()
  await expect(ready).toHaveCount(0)
  await context.close()
})

// #1368: spelboken går alltid att öppna, även medan man ritar och gissar på teckningen.
test('spelboken går att öppna medan man ritar, och teckningen finns kvar efteråt', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const phones: Page[] = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [drawer, guesser] = phones
  await jump(tv, 'drawing')
  await drawer.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(drawer.locator('.drawing-board[data-interactive]')).toBeVisible({ timeout: 20000 })
  for (const phone of [drawer, guesser]) {
    await phone.getByRole('button', { name: 'Spelbok', exact: true }).click()
    await expect(phone.getByRole('tab', { name: /Misstankar/ })).toBeVisible()
    await phone.getByRole('button', { name: 'Stäng boken' }).click()
  }
  await expect(drawer.locator('.drawing-board[data-interactive]')).toBeVisible()
})
