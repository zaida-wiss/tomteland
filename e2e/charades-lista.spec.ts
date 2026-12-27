import { test, expect } from '@playwright/test'
import type { GameView } from '@tomteland/shared'
import { jump } from './hopp.js'
import { fyll } from './manga.js'
import { cutText } from './inget-kapas.js'

// #974: listan med dem som gissat rätt ska rymmas på TV:n även när nästan alla 30 har rätt.
for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
  test(`29 rätta gissare ryms i julcharadernas lista på TV ${width}×${height}`, async ({ page: tv }) => {
    await tv.setViewportSize({ width, height })
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const players = await fyll(tv, Array.from({ length: 30 }, (_, i) => i % 2 ? 'Mjölkmustaschmannen' : undefined))
    const views: (GameView | undefined)[] = []
    players.forEach((socket, i) => socket.on('game', game => { views[i] = game }))
    await jump(tv, 'charades-play')
    await expect(tv.getByText(/Omgång 1 av 6/)).toBeVisible()
    // Klockan går efter nedräkningen och läsningen. Alla gissare väljer då det rätta kortet.
    await expect.poll(() => views.filter(view => view?.minigame?.cards).length, { timeout: 20000 }).toBe(29)
    const prompt = views.find(view => view?.minigame?.prompt)!.minigame!.prompt
    await tv.waitForTimeout(13500)
    players.forEach((socket, i) => {
      const card = views[i]!.minigame!.cards?.find(c => c.text === prompt)
      if (card) socket.emit('charadeguess', views[i]!.phase, card.id)
    })
    await expect(tv.getByRole('list', { name: 'Rätt gissat' }).getByRole('listitem')).toHaveCount(29)
    await expect(tv.getByText('Det var: ' + prompt)).toBeVisible()
    // #978: svarets bild är inläst, inte bara symbolen.
    await expect.poll(() => tv.locator('.charad-svar img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    await tv.screenshot({ path: `test-results/charadsvar-${width}.png` })
    // Spelarraden överst delar det långa namnet redan i dag (#965). Allt annat ska rymmas helt.
    await expect.poll(async () => (await cutText(tv)).filter(cut => !cut.startsWith('delat ord: Mjölkmustasch'))).toEqual([])
    for (const socket of players) socket.disconnect()
  })
}
