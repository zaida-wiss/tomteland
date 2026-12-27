import { test, expect, type Page } from '@playwright/test'
import { fyll } from './manga.js'
import { jump } from './hopp.js'
import { settle } from './settle.js'
import { cutText } from './inget-kapas.js'
import { joinGame } from './intro.js'
import { skipWyr, skipSummary } from './helpers.js'

// #591: upp till 30 nissar ryms på TV:n. Högst tio per rad, namnet under bilden och anslutningen som ram.
const NAMN = ['Kim', 'Alexandra', 'Bo', 'Maximilian', 'Mjölkmustaschmannen', 'Robin', 'Charlie', undefined, 'Alex', 'Sam']

async function rutor(page: Page, css: string) {
  return page.locator(css).evaluateAll(all => all.filter(e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map(e => {
    const r = e.getBoundingClientRect()
    return { namn: e.textContent!.slice(0, 20) || e.getAttribute('aria-label') || e.className.toString(), x: r.x, y: r.y, right: r.right, bottom: r.bottom, w: r.width, h: r.height, kapad: e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 }
  }).filter(r => r.w > 2 && r.h > 2))
}

function krockar(a: Awaited<ReturnType<typeof rutor>>, b: typeof a) {
  return a.flatMap(p => b.filter(q => p !== q && p.x < q.right - 1 && p.right > q.x + 1 && p.y < q.bottom - 1 && p.bottom > q.y + 1).map(q => `${p.namn} × ${q.namn}`))
}

async function panelen(tv: Page, vy: string, antal: number, rader: number) {
  await expect(tv.locator('.player-bar > li')).toHaveCount(antal)
  await settle(tv)
  // Namn och kort kan fortfarande ändras en stund efter att de syns (#631). Mät först när panelens höjd har slutat ändras.
  let forra = -1
  await expect.poll(async () => {
    const hojd = (await tv.getByRole('list', { name: 'Spelare' }).boundingBox())!.height
    const stilla = hojd === forra
    forra = hojd
    return stilla
  }, { message: `${vy}: panelens höjd stabiliseras`, timeout: 5000, intervals: [100] }).toBe(true)
  const kort = await rutor(tv, '.player-bar > li')
  expect(kort, vy).toHaveLength(antal)
  expect(new Set(kort.map(k => Math.round(k.y))).size, `${vy}: rader`).toBe(rader)
  const panel = (await tv.getByRole('list', { name: 'Spelare' }).boundingBox())!
  expect(panel.height, `${vy}: panelens höjd`).toBeLessThanOrEqual(tv.viewportSize()!.height / 3 + 1)
  expect(krockar(kort, kort), `${vy}: kort mot kort`).toEqual([])
  const namn = await rutor(tv, '.player-bar .mini-name')
  expect(namn.filter(n => n.kapad), `${vy}: kapade namn`).toEqual([])
  expect(krockar(namn, namn), `${vy}: namn mot namn`).toEqual([])
  for (const n of namn) expect(n.bottom, `${vy}: ${n.namn}`).toBeLessThanOrEqual(panel.y + panel.height + 1)
  expect(krockar(kort, await rutor(tv, '.frame-badge, .host-bar button')), `${vy}: hörnen`).toEqual([])
  expect(await tv.evaluate(() => document.documentElement.scrollWidth <= innerWidth), vy).toBe(true)
}

for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
  test(`trettio nissar ryms på TV:n ${width}×${height}`, async ({ page: tv }) => {
    test.setTimeout(45000)
    await tv.setViewportSize({ width, height })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const spelare = await fyll(tv, Array.from({ length: 30 }, (_, i) => NAMN[i % NAMN.length]))
    await expect(tv.locator('.player-bar').getByText('Kim', { exact: true })).toHaveCount(3)
    await panelen(tv, 'lobby', 30, 3)
    // Har man skrivit sitt namn visas bara det. Annars visas nissenamnet.
    await expect(tv.locator('.player-bar .mini-nisse')).toHaveCount(0)
    await expect(tv.locator('.player-bar .nisse-name')).toHaveCount(3)
    // Så många ser bara sina egna pengar, på mobilen.
    await expect(tv.locator('.player-bar').getByRole('img', { name: /tomtepengar/ })).toHaveCount(0)
    // Ingen kö i snön när de är så många. Portalen visar en i taget, och ramarna uppe visar vilka som är med.
    await expect(tv.locator('.roster .elf')).toHaveCount(0)
    await expect(tv.locator('.portal-nisse')).toBeVisible()
    // Texten, knappen och panelen går inte in i varandra.
    const panel = await rutor(tv, '.player-bar')
    const annat = await rutor(tv, '.portal h3, .invite, .panel dl > *, .panel button, .portal figcaption')
    expect(annat.length).toBeGreaterThan(3)
    expect(krockar(panel, annat), 'lobby: panelen').toEqual([])
    // Tappad anslutning syns som röd ram, symbol och grå bild. Färgen är aldrig ensam signal.
    const forsta = tv.locator('.player-bar > li').first()
    await expect(forsta.getByRole('img', { name: 'Ansluten' })).toHaveCSS('border-top-color', 'rgb(62, 207, 110)')
    spelare[0].disconnect()
    const borta = forsta.getByRole('img', { name: 'Frånkopplad' })
    await expect(borta).toBeVisible()
    await expect(borta).toHaveCSS('border-top-color', 'rgb(224, 70, 60)')
    expect(await borta.evaluate(e => getComputedStyle(e, '::after').content)).toContain('✕')
    await expect(forsta.locator('.mini-portrait > svg')).toHaveCSS('filter', /grayscale/)

    await jump(tv, 'charades-start')
    await panelen(tv, 'spelet', 30, 3)
    const innehall = await rutor(tv, 'main section :is(p, h2, h3, button)')
    expect(krockar(await rutor(tv, '.narration-caption'), innehall), 'spelet: berättaren').toEqual([])
    for (const del of innehall) expect(del.bottom, `spelet: ${del.namn}`).toBeLessThanOrEqual(height)
    for (const socket of spelare) socket.disconnect()
  })
}

test('tjugo nissar står i två rader', async ({ page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const spelare = await fyll(tv, Array.from({ length: 20 }, (_, i) => NAMN[i % NAMN.length]))
  await panelen(tv, 'lobby', 20, 2)
  for (const socket of spelare) socket.disconnect()
})

// Nissenamnen lottas. Här syns alla 30 samtidigt, och sedan breda egna namn, så att höjden aldrig beror på lotten.
for (const [vad, namn] of [['alla nissenamn', [undefined]], ['breda egna namn', ['Wilhelmina', 'Gammelmamma', 'Mamma Emma', 'Emma-Wilma', 'Mjölkmustaschmannen']]] as const) {
  test('panelen ryms med ' + vad, async ({ page: tv }) => {
    await tv.setViewportSize({ width: 1280, height: 720 })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const spelare = await fyll(tv, Array.from({ length: 30 }, (_, i) => namn[i % namn.length]))
    await expect(tv.locator('.player-bar .nisse-name')).toHaveCount(namn[0] ? 0 : 30)
    await panelen(tv, vad, 30, 3)
    // Ett ord delas aldrig, inte heller det längsta nissenamnet (#965). Egna ord på upp till 11 tecken ryms också.
    const delade = (await cutText(tv)).filter(c => c.startsWith('delat ord') && !c.endsWith('Mjölkmustaschmannen'))
    expect(delade, vad).toEqual([])
    for (const socket of spelare) socket.disconnect()
  })
}

// #965: Misstänkt-listan på den minsta mobilen visar varje nissenamn helt. Alla 30 står i listan, så lotten spelar ingen roll.
test('alla nissenamn står hela i Misstänkt på mobilen', async ({ browser, page: tv }) => {
  test.setTimeout(60000)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const spelare = await fyll(tv, Array.from({ length: 29 }, () => undefined))
  const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
  await joinGame(phone, url!, 'Kim')
  await expect(tv.locator('.player-bar > li')).toHaveCount(30)
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await skipWyr(tv)
  // Misstänkt går bara att använda efter minispelet, sedan väntan före det togs bort (beslut 2026-12-27, #1030).
  // Alla 30 trycker Redo, så att minispelet startar och kan hoppas över.
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  for (const socket of spelare) socket.emit('ready', 'round-2')
  await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await skipSummary(tv)
  await phone.getByRole('button', { name: 'Misstänkt: peka ut någon' }).click()
  const sheet = phone.getByRole('dialog', { name: 'Misstänkt' })
  await expect(sheet.getByRole('group', { name: 'Välj en spelare' }).getByRole('button')).toHaveCount(29)
  // Listan bläddras, så bara delade ord räknas här.
  expect((await cutText(phone)).filter(c => c.startsWith('delat ord'))).toEqual([])
  await phone.context().close()
  for (const socket of spelare) socket.disconnect()
})
