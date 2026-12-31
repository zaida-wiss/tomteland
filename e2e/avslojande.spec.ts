import { test, expect, type Browser, type Locator, type Page } from '@playwright/test'
import { NISSAR, NISSE_IDS } from '../server/src/nisseTexter.js'
import { svagText } from './glas.js'
import { expectPlayers, violations } from './helpers.js'
import { joinGame } from './intro.js'
import { expectMobileFit } from './mobileFit.js'

// Ägarens beslut 2026-12-30 (#1184): mysteriets vyer visar nissenamnet och spelarens ansikte som en stor bild.
const nissar = NISSE_IDS.map(id => ({ id, name: NISSAR[id]!.namn }))
// Ett ritat ansikte, aldrig ett foto av en riktig människa.
const foto = (farg: string) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 120"><rect width="90" height="120" fill="${farg}"/><circle cx="30" cy="50" r="6"/><circle cx="60" cy="50" r="6"/><path d="M25 80Q45 100 65 80" stroke="#000" stroke-width="5" fill="none"/></svg>`)
const players = (order: number[]) => order.map((n, i) => ({ seat: i + 1, id: NISSE_IDS[n]!, name: nissar[n]!.name, level: 'adult', playerName: 'Kim', status: 'online', coins: 0 }))
// Kardemumma-Nisse (16 tecken) och Skymning-Nisse är med bland de tre.
const spelare = players([0, 7, 15])
const names = spelare.map(p => p.name)
const alla = players(NISSE_IDS.map((_, n) => n))
const photos = { 1: foto('#f2c6a0'), 2: foto('#c68a5e') }

// Servern kör spelet; vyn som skärmen får byts mot den som ska prövas.
async function fake(page: Page) {
  let send: (event: string, data: unknown) => void = () => {}
  let view: object | undefined
  let faked = false
  await page.routeWebSocket(/socket\.io/, socket => {
    const server = socket.connectToServer()
    server.onMessage(message => {
      const text = String(message)
      send = (event, data) => socket.send('42' + JSON.stringify([event, data]))
      if (faked && /^42\["(game|roster|peers|photos)",/.test(text)) return
      if (text.startsWith('42["game",')) view = (JSON.parse(text.slice(2)) as [string, object])[1]
      socket.send(message)
    })
  })
  return async (change: object, roster = spelare) => {
    await expect.poll(() => view).toBeTruthy()
    faked = true
    send('roster', roster)
    send('peers', roster)
    send('photos', photos)
    send('game', { ...view, names, nissar, ...change })
  }
}

async function setup(browser: Browser, tv: Page) {
  const showTv = await fake(tv)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true })
  const phone = await context.newPage()
  const showPhone = await fake(phone)
  await joinGame(phone, (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!)
  await expectPlayers(tv, 1)
  return { context, phone, showTv, showPhone }
}

const reveal = { culprit: NISSE_IDS[7]!, item: 'lykta', place: 'verkstaden', motive: 'Var nyfiken', event: 'theft', story: 'Lyktan lånades för att lysa på isen.' }
const bedomd = { phase: 'final', winner: 2, final: { closed: true, sealed: [1, 2, 3], waiting: [] }, reveal }

async function expectSafe(tv: Page, items: Locator) {
  const { width, height } = tv.viewportSize()!
  for (const item of await items.all()) {
    const box = (await item.boundingBox())!
    expect(box.x, 'vänster').toBeGreaterThanOrEqual(width * .05 - 1)
    expect(box.y, 'uppe').toBeGreaterThanOrEqual(height * .05 - 1)
    expect(box.x + box.width, 'höger').toBeLessThanOrEqual(width * .95 + 1)
    expect(box.y + box.height, 'nere').toBeLessThanOrEqual(height * .95 + 1)
    // Inget av ramens delar ligger över.
    const covered = await item.evaluate(element => {
      const a = element.getBoundingClientRect()
      return [...document.querySelectorAll('.player-bar, .frame-badge, .invite-mini, .tv-bar, .narrator')].filter(other => {
        const b = other.getBoundingClientRect()
        return b.width && b.height && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
      }).map(other => other.className)
    })
    expect(covered, 'täckt av ramen').toEqual([])
  }
}

// Nissenamnet syns helt och ansiktet är stort, inom TV:ns säkra yta och fritt från ramen.
async function expectFaces(tv: Page, items: Locator, expected: string[], min: number) {
  const { height } = tv.viewportSize()!
  await expect(items.locator('.nisse-namn')).toHaveText(expected)
  await expectSafe(tv, items)
  for (const label of await items.locator('.nisse-namn').all()) {
    expect(await label.evaluate(element => element.scrollWidth <= element.clientWidth + 1), 'kapat namn').toBe(true)
  }
  for (const face of await items.locator('svg[data-nisse][data-view="head"]').all()) {
    expect((await face.boundingBox())!.height).toBeGreaterThanOrEqual(height * min)
  }
  await expect(items.locator('svg[data-nisse][data-view="head"]')).toHaveCount(expected.length)
  // Inga namn går in i varandra.
  expect(await items.locator('.nisse-namn').evaluateAll(labels => labels.filter((label, i) => labels.slice(i + 1).some(other => {
    const a = label.getBoundingClientRect(), b = other.getBoundingClientRect()
    return a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
  })).map(label => label.textContent)), 'namn som överlappar').toEqual([])
}

for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
  test(`avslöjandet visar stora ansikten med nissenamnet i TV-ramen, ${width}x${height}`, async ({ browser, page: tv }) => {
    await tv.setViewportSize({ width, height })
    const { context, showTv } = await setup(browser, tv)
    await showTv(bedomd)
    const group = tv.getByRole('group', { name: 'Avslöjandet' })
    const next = group.getByRole('button', { name: 'Nästa', exact: true })
    const culprit = group.locator(`svg[data-nisse="${NISSE_IDS[7]}"][data-view="head"]`)
    // Vinnarens ansikte.
    expect((await culprit.boundingBox())!.height).toBeGreaterThanOrEqual(height * .2)
    await expectSafe(tv, culprit)
    await next.click()
    // Den skyldiges ansikte.
    expect((await culprit.boundingBox())!.height).toBeGreaterThanOrEqual(height * .25)
    await expect(group.getByRole('definition').first()).toContainText(nissar[7]!.name)
    await expectSafe(tv, group.getByRole('definition'))
    await next.click()
    await next.click()
    await expectFaces(tv, group.getByRole('list', { name: 'Alla nissar' }).getByRole('listitem'), names, .15)
    expect(await svagText(tv), 'kontrast').toEqual([])
    expect(await violations(tv)).toEqual([])
    await context.close()
  })

  test(`finalens förseglingar visar ansiktena i TV-ramen, ${width}x${height}`, async ({ browser, page: tv }) => {
    await tv.setViewportSize({ width, height })
    const { context, showTv } = await setup(browser, tv)
    await showTv({ phase: 'final', winner: undefined, final: { closed: false, sealed: [1], waiting: [2, 3] } })
    await expectFaces(tv, tv.getByRole('list', { name: 'Slutgissningar' }).getByRole('listitem'), names, .15)
    expect(await violations(tv)).toEqual([])
    await context.close()
  })

  test(`avslöjandets lista med 30 spelare ryms i TV-ramen, ${width}x${height}`, async ({ browser, page: tv }) => {
    await tv.setViewportSize({ width, height })
    const { context, showTv } = await setup(browser, tv)
    const many = alla.map(p => p.name)
    await showTv({ ...bedomd, names: many }, alla)
    const next = tv.getByRole('button', { name: 'Nästa', exact: true })
    for (let i = 0; i < 3; i++) await next.click()
    await expectFaces(tv, tv.getByRole('list', { name: 'Alla nissar' }).getByRole('listitem'), many, .08)
    await context.close()
  })
}

// #1390: berättaren läser upp hur det gick till av sig själv, en gång, och tystnar vid Nästa.
test('förklaringen läses upp när den visas och tystnar när man går vidare', async ({ browser, page: tv }) => {
  await tv.addInitScript(() => {
    const ljud: string[] = []
    const Riktig = window.Audio
    Object.assign(window, { ljud, Audio: function (src?: string) {
      const sound = new Riktig()
      sound.play = () => { ljud.push('spelar ' + src); return Promise.resolve() }
      sound.pause = () => { ljud.push('tystnar ' + src) }
      return sound
    } })
  })
  const klipp = () => tv.evaluate(() => (window as unknown as { ljud: string[] }).ljud.filter(rad => rad.includes('berattare-losning')))
  const { context, showTv } = await setup(browser, tv)
  await showTv({ ...bedomd, narration: 'berattare-slut', reveal: { ...reveal, clip: 'berattare-losning-ishal' } })
  const next = tv.getByRole('group', { name: 'Avslöjandet' }).getByRole('button', { name: 'Nästa', exact: true })
  await next.click()
  expect(await klipp()).toEqual([])
  await next.click()
  await expect(tv.getByText(reveal.story)).toBeVisible()
  await expect.poll(klipp).toEqual(['spelar /audio/berattare-losning-ishal.mp3'])
  await next.click()
  await expect.poll(async () => (await klipp()).at(-1)).toBe('tystnar /audio/berattare-losning-ishal.mp3')
  expect((await klipp()).filter(rad => rad.startsWith('spelar'))).toHaveLength(1)
  await context.close()
})

test('mobilen väljer misstänkt med stora ansikten', async ({ browser, page: tv }) => {
  const { context, phone, showPhone } = await setup(browser, tv)
  const options = { culprit: [...NISSE_IDS], item: ['lykta'], place: ['verkstaden'], motive: ['Var nyfiken'] }
  await showPhone({ phase: 'final', winner: undefined, me: { name: names[0], started: true, left: false },
    final: { closed: false, sealed: [], waiting: [1], clock: { stage: 'thinking', remaining: 100000 }, me: { attemptsLeft: 1, sealed: false, options } } })
  await phone.getByRole('button', { name: 'Slutgissning' }).click()
  await phone.getByRole('button', { name: 'Misstänkt', exact: true }).click()
  const rows = phone.getByRole('group', { name: 'Välj misstänkt' }).locator('.valslista-rad')
  await expect(rows).toHaveCount(30)
  expect((await rows.first().locator('svg[data-nisse]').boundingBox())!.height).toBeGreaterThanOrEqual(96)
  // Listan är en kopia ur misstankeboken (ägaren 2026-12-31, #1366): med samma grad i bokstavsordning.
  const ordning = [...nissar].sort((a, b) => a.name.localeCompare(b.name, 'sv'))
  await expect(rows.locator('.valslista-namn')).toHaveText(ordning.map(n => n.name))
  await expectMobileFit(phone)
  expect(await violations(phone)).toEqual([])
  await rows.first().click()
  const chosen = phone.getByRole('button', { name: `Misstänkt: ${ordning[0]!.name}` })
  expect((await chosen.locator('svg[data-nisse]').boundingBox())!.height).toBeGreaterThanOrEqual(96)
  await expectMobileFit(phone)
  await context.close()
})
