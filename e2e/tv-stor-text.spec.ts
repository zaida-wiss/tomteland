import { test, expect, type Page } from '@playwright/test'
import type { GameView } from '@tomteland/shared'
import { goOn } from './helpers.js'
import { cutText } from './inget-kapas.js'
import { fyll } from './manga.js'

// Ägaren 2026-12-27: på TV:n ska minispelens instruktioner och resultat synas stort och fylla skärmen.
const GAMES = ['Julcharader', 'Gissa tiden', 'Sorteringskampen', 'Ballongtävlingen', 'Reaktionsfoto', 'Säker på det?', 'Bokstavsgröten', 'Rita-gissa', 'Would you rather', 'Paketet som sprängs', 'Skridskoåkning', 'Skridskolopp']
const shots = process.env.STOR_TEXT_BILDER

// Spelarraden överst delar långa namn redan i dag (#965).
const cut = async (tv: Page) => (await cutText(tv)).filter(text => !text.startsWith('delat ord: Mjölkmustasch'))

// Radhöjden för den minsta texten i minispelets vy, som andel av skärmens höjd, och hur mycket av ytan vyn fyller.
const measure = (tv: Page) => tv.evaluate(() => {
  const game = document.querySelector('.game')!
  const walker = document.createTreeWalker(game, NodeFilter.SHOW_TEXT)
  const lines: number[] = []
  const boxes: DOMRect[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement!
    if (!node.textContent!.trim() || parent.closest('svg') || !parent.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const rects = [...range.getClientRects()].filter(r => r.width > 1 && r.height > 1)
    if (!rects.length || parent.getBoundingClientRect().width <= 1) continue
    lines.push(rects[0]!.height / innerHeight)
    boxes.push(...rects)
  }
  return { smallest: Math.min(...lines), largest: Math.max(...lines), scroll: document.documentElement.scrollHeight - innerHeight,
    bottom: Math.max(...boxes.map(r => r.bottom)) / innerHeight }
})

for (const [width, height] of [[1280, 720], [1920, 1080], [960, 540]] as const) {
  for (const count of [4, 30]) {
    test(`stor text i alla minispel, ${count} spelare på ${width}×${height}`, async ({ page: tv }) => {
      test.skip(process.env.TEST_DEV === '1', 'Långt test mot lokala servrar.')
      test.setTimeout(240000)
      await tv.emulateMedia({ reducedMotion: 'reduce' })
      await tv.setViewportSize({ width, height })
      await tv.goto('/')
      await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
      const players = await fyll(tv, Array.from({ length: count }, (_, i) => i % 2 ? 'Mjölkmustaschmannen' : undefined))
      const views: (GameView | undefined)[] = []
      players.forEach((socket, i) => socket.on('game', game => { views[i] = game }))
      await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()

      async function check(name: string, stage: string) {
        await tv.waitForTimeout(400)
        if (shots) await tv.screenshot({ path: `${shots}/${width}-${count}-${name.replace(/\W+/g, '-')}-${stage}.png` })
        const where = `${name}, ${stage}`
        const size = await measure(tv)
        expect.soft(await cut(tv), where).toEqual([])
        expect.soft(size.scroll, where + ': skrollar').toBeLessThanOrEqual(0)
        // Med få spelare finns gott om plats: även de långa instruktionerna har då rader på minst 1/36 av skärmens höjd.
        if (count === 4) expect.soft(size.smallest, where + ': minsta raden').toBeGreaterThanOrEqual(1 / 36)
      }

      for (const name of GAMES) {
        await test.step(name, async () => {
          await tv.locator('.meny').getByRole('button', { name: new RegExp('^' + name.replace('?', '\\?')) }).click()
          // Alla spel presenteras först, även Would you rather (#1132).
          await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
          await check(name, '1-fore')
          players.forEach((socket, i) => socket.emit('ready', views[i]!.phase))
          await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toHaveCount(0)
          if (name === 'Would you rather') await expect(tv.getByTestId('wyr-option-0')).toBeVisible()
          await check(name, '2-spelet')
          tv.once('dialog', dialog => void dialog.accept())
          await tv.getByRole('button', { name: name === 'Would you rather' ? 'Hoppa över Would you rather' : 'Hoppa över minispelet' }).click()
          const result = tv.getByRole('region', { name: 'Resultat och poäng' })
          if (name !== 'Would you rather') {
            await expect(tv.getByRole('button', { name: 'Hoppa vidare' })).toBeVisible()
            await check(name, '3-utfall')
            await goOn(tv)
          }
          await expect(result).toBeVisible()
          await check(name, '4-resultat')
          await goOn(tv)
          // #1288: vissa spel spelas ett varv till. Även den vyn ska rymmas, sedan går TV:n tillbaka till menyn.
          const again = tv.getByRole('heading', { name: 'Omgång 2 av 2' })
          await expect(tv.locator('.meny button').first().or(again)).toBeVisible()
          if (await again.isVisible()) {
            await check(name, '5-omgang-2')
            await tv.getByRole('button', { name: 'Tillbaka till menyn' }).click()
          }
          await expect(tv.locator('.meny button')).toHaveCount(12)
        })
      }
      for (const socket of players) socket.disconnect()
    })
  }
}
