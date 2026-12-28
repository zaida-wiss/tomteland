// Ägaren 2026-12-27: efter charaden står nissarna under bild och text för det de valde.
import { test, expect } from '@playwright/test'
import type { GameView } from '@tomteland/shared'
import { jump } from './hopp.js'
import { fyll } from './manga.js'
import { cutText } from './inget-kapas.js'

for (const count of [2, 4, 30]) {
  test(`utfallet visar vem som valde vad, ${count} spelare, TV 1280×720`, async ({ page: tv }) => {
    test.setTimeout(240000)
    await tv.setViewportSize({ width: 1280, height: 720 })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const players = await fyll(tv, Array.from({ length: count }, () => undefined))
    const views: (GameView | undefined)[] = []
    players.forEach((socket, i) => socket.on('game', game => { views[i] = game }))
    await jump(tv, 'charades-play')
    await expect(tv.getByText(/Omgång 1 av 6/)).toBeVisible()
    const teams = count > 20 ? 3 : 1
    await expect.poll(() => views.filter(view => view?.minigame?.cards).length, { timeout: 20000 }).toBe(count - teams)
    // Över tio spelare visar varje lag sin egen fras (ägaren 2026-12-27).
    const prompts = new Map(views.flatMap(view => view?.minigame?.prompt ? [[view.minigame.team, view.minigame.prompt]] : []))
    expect(prompts.size).toBe(teams)
    await tv.waitForTimeout(13500)
    const guessers = players.map((socket, i) => ({ socket, cards: views[i]!.minigame!.cards, prompt: prompts.get(views[i]!.minigame!.team), phase: views[i]!.phase })).filter(p => p.cards)
    // En tredjedel gissar fel. Charaden slutar då först när klockan går ut.
    const wrong = count === 2 ? [] : guessers.slice(0, Math.max(1, Math.floor(guessers.length / 3)))
    for (const [index, { socket, cards, prompt, phase }] of wrong.entries()) {
      const others = cards!.filter(card => card.text !== prompt)
      socket.emit('charadeguess', phase, others[index < 5 ? 0 : index % others.length]!.id)
    }
    await tv.waitForTimeout(500)
    for (const { socket, cards, prompt, phase } of guessers.slice(wrong.length)) {
      socket.emit('charadeguess', phase, cards!.find(card => card.text === prompt)!.id)
    }
    await expect(tv.getByRole('list', { name: 'Rätt gissat' }).getByRole('listitem')).toHaveCount(guessers.length - wrong.length)
    // Utfallet kommer när alla har rätt eller klockan har gått ut.
    await expect(tv.locator('.charad-val')).toHaveCount(teams, { timeout: 130000 })
    await expect(tv.getByRole('list', { name: /^Valde / }).getByRole('listitem')).toHaveCount(wrong.length)
    await expect.poll(() => tv.locator('.charad-svar .kort-bild img').evaluateAll(imgs => imgs.map(img => (img as HTMLImageElement).naturalWidth > 0))).toEqual(Array(teams).fill(true))
    await tv.waitForTimeout(800)
    if (process.env.BILDER) await tv.screenshot({ path: `${process.env.BILDER}/utfall-${count}.png` })
    await expect.poll(async () => (await cutText(tv)).filter(cut => !cut.startsWith('delat ord: Mjölkmustasch'))).toEqual([])
    expect(await tv.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true)
    for (const socket of players) socket.disconnect()
  })
}
