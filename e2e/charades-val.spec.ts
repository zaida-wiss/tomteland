// Ägaren 2026-12-27: efter charaden står nissarna under bild och text för det de valde.
import { test, expect, type Page } from '@playwright/test'
import type { GameView } from '@tomteland/shared'
import { jump } from './hopp.js'
import { fyll } from './manga.js'
import { cutText } from './inget-kapas.js'

// Namnen och fraserna lottas. Testet byter in de längsta, så att det mäter samma sak varje körning.
const FRASER = ['Titta på tv i soffan med en filt', 'Ta ett familjefoto framför granen', 'Bygga ett pepparkakshus', 'Öppna en lucka i julkalendern', 'Vänta på att få öppna paketen', 'Skriva önskelista till tomten', 'Baka pepparkakor', 'Hänga upp en julstrumpa']
const NAMN = ['Mjölkmustasch-Nisse', 'Pepparkaks-Nisse', 'Lussekatts-Nisse', 'Tomtebloss-Nisse', 'Julskinks-Nisse']

async function längsta(tv: Page) {
  await tv.evaluate(({ fraser, namn }) => {
    document.querySelectorAll('.charad-val-kort > p').forEach((p, i) => { (p.querySelector('strong') ?? p).textContent = fraser[i % fraser.length]! })
    document.querySelectorAll('.charad-nisse b').forEach((b, i) => { b.textContent = namn[i % namn.length]! })
    let n = 0
    for (const p of document.querySelectorAll('.charad-lag section > p')) {
      for (const node of p.childNodes) if (node.nodeType === 3 && node.textContent!.includes('Nisse')) node.textContent = namn[n++ % namn.length]!
    }
  }, { fraser: FRASER, namn: NAMN })
}

for (const count of [2, 4, 10, 30]) {
  test(`utfallet visar vem som valde vad, ${count} spelare, TV 1280×720`, async ({ page: tv }) => {
    test.setTimeout(240000)
    await tv.setViewportSize({ width: 1280, height: 720 })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const players = await fyll(tv, Array.from({ length: count }, () => undefined))
    const views: (GameView | undefined)[] = []
    players.forEach((socket, i) => socket.on('game', game => { views[i] = game }))
    await jump(tv, 'charades-play', players)
    // Så många turer att alla får visa (#1288).
    await expect(tv.getByText(`Omgång 1 av ${count > 6 ? 10 : 6}`)).toBeVisible()
    const teams = count > 20 ? 3 : 1
    await expect.poll(() => views.filter(view => view?.minigame?.cards).length, { timeout: 20000 }).toBe(count - teams)
    // Över tio spelare visar varje lag sin egen fras (ägaren 2026-12-27).
    const prompts = new Map(views.flatMap(view => view?.minigame?.prompt ? [[view.minigame.team, view.minigame.prompt]] : []))
    expect(prompts.size).toBe(teams)
    await tv.waitForTimeout(13500)
    const guessers = players.map((socket, i) => ({ socket, cards: views[i]!.minigame!.cards, prompt: prompts.get(views[i]!.minigame!.team), phase: views[i]!.phase })).filter(p => p.cards)
    // Värsta fallet: i varje lag gissar en rätt och alla andra på var sitt fel kort. Med två spelare finns bara den rätta.
    const rätt = [...new Map(guessers.map(p => [p.prompt, p])).values()]
    const wrong = guessers.filter(p => !rätt.includes(p))
    for (const [index, { socket, cards, prompt, phase }] of wrong.entries()) {
      const others = cards!.filter(card => card.text !== prompt)
      socket.emit('charadeguess', phase, others[index % others.length]!.id)
    }
    await tv.waitForTimeout(500)
    for (const { socket, cards, prompt, phase } of rätt) {
      socket.emit('charadeguess', phase, cards!.find(card => card.text === prompt)!.id)
    }
    await expect(tv.getByRole('list', { name: 'Rätt gissat' }).getByRole('listitem')).toHaveCount(rätt.length)
    // Utfallet kommer när alla har rätt eller klockan har gått ut.
    await expect(tv.locator('.charad-val')).toHaveCount(teams, { timeout: 130000 })
    await expect(tv.getByRole('list', { name: /^Valde / }).getByRole('listitem')).toHaveCount(wrong.length)
    await expect.poll(() => tv.locator('.charad-svar .kort-bild img').evaluateAll(imgs => imgs.map(img => (img as HTMLImageElement).naturalWidth > 0))).toEqual(Array(teams).fill(true))
    await tv.waitForTimeout(800)
    await längsta(tv)
    if (process.env.BILDER) await tv.screenshot({ path: `${process.env.BILDER}/utfall-${count}.png` })
    await expect.poll(async () => (await cutText(tv)).filter(cut => !cut.startsWith('delat ord: Mjölkmustasch'))).toEqual([])
    expect(await tv.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true)
    for (const socket of players) socket.disconnect()
  })
}
