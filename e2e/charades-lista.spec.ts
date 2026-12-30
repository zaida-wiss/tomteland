import { test, expect } from '@playwright/test'
import type { GameView } from '@tomteland/shared'
import { jump } from './hopp.js'
import { fyll } from './manga.js'
import { cutText } from './inget-kapas.js'

// #974: listorna med dem som gissat rätt ska rymmas på TV:n även när nästan alla 30 har rätt.
// Ägaren 2026-12-27: över 20 spelare är det tre lag som visar samtidigt, så 27 gissar, nio i varje lista.
for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
  test(`27 rätta gissare i tre lag ryms i julcharadernas listor på TV ${width}×${height}`, async ({ page: tv }) => {
    await tv.setViewportSize({ width, height })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const players = await fyll(tv, Array.from({ length: 30 }, (_, i) => i % 2 ? 'Mjölkmustaschmannen' : undefined))
    const views: (GameView | undefined)[] = []
    players.forEach((socket, i) => socket.on('game', game => { views[i] = game }))
    await jump(tv, 'charades-play', players)
    await expect(tv.getByText(/Omgång 1 av 10/)).toBeVisible()
    // Klockan går efter nedräkningen och läsningen. Alla gissare väljer då det rätta kortet.
    await expect.poll(() => views.filter(view => view?.minigame?.cards).length, { timeout: 20000 }).toBe(27)
    // Varje lags fras står i lagets visandes vy.
    const prompts = new Map(views.flatMap(view => view?.minigame?.prompt ? [[view.minigame.team, view.minigame.prompt]] : []))
    expect(prompts.size).toBe(3)
    await tv.waitForTimeout(13500)
    players.forEach((socket, i) => {
      const card = views[i]!.minigame!.cards?.find(c => c.text === prompts.get(views[i]!.minigame!.team))
      if (card) socket.emit('charadeguess', views[i]!.phase, card.id)
    })
    await expect(tv.getByRole('list', { name: 'Rätt gissat' }).getByRole('listitem')).toHaveCount(27)
    for (const prompt of prompts.values()) await expect(tv.getByText('Det var: ' + prompt)).toBeVisible()
    // #978: svarets bild är inläst, inte bara symbolen.
    await expect.poll(() => tv.locator('.charad-lag .charad-svar .kort-bild img').evaluateAll(imgs => imgs.map(img => (img as HTMLImageElement).naturalWidth > 0))).toEqual([true, true, true])
    await tv.screenshot({ path: `test-results/charadsvar-${width}.png` })
    // Spelarraden överst delar det långa namnet redan i dag (#965). Allt annat ska rymmas helt.
    await expect.poll(async () => (await cutText(tv)).filter(cut => !cut.startsWith('delat ord: Mjölkmustasch'))).toEqual([])
    for (const socket of players) socket.disconnect()
  })
}
