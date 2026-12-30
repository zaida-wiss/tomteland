import { test, expect, type Page } from '@playwright/test'
import type { GameView } from '@tomteland/shared'
import { goOn } from './helpers.js'
import { cutText } from './inget-kapas.js'
import { fyll } from './manga.js'

// Ägaren 2026-12-28: minispelets bakgrund fyller hela TV-skärmen, utan inramad ruta, och alven står nere i vänstra hörnet.
const GAMES = ['Julcharader', 'Gissa tiden', 'Sorteringskampen', 'Ballongtävlingen', 'Reaktionsfoto', 'Säker på det?', 'Bokstavsgröten', 'Rita-gissa', 'Would you rather', 'Paketet som sprängs', 'Skridskoåkning', 'Skridskolopp']
const SIZES = [[1280, 720], [960, 540], [1920, 1080]] as const
const BANOR: Record<string, RegExp> = { 'Skridskoåkning': /skridskobanan/, 'Skridskolopp': /loppbanan/ }
const shots = process.env.HELSKARM_BILDER

const measure = (tv: Page) => tv.evaluate(() => {
  const clear = (el: Element) => {
    const style = getComputedStyle(el)
    return style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.backgroundImage === 'none' && style.backdropFilter === 'none'
      && (style.borderTopWidth === '0px' || style.borderTopColor === 'rgba(0, 0, 0, 0)') && style.boxShadow === 'none'
  }
  const framed = [...document.querySelectorAll('main > section, main .panel, main .game, .player-bar, .skridsko-framme')]
    .filter(el => !clear(el)).map(el => el.tagName + '.' + el.className)
  const elf = document.querySelector('.narrator-elf')?.getBoundingClientRect()
  const table = document.querySelector('.resultattabell')?.getBoundingClientRect()
  const ready = document.querySelector('[data-testid=ready]')?.getBoundingClientRect()
  const bana = document.querySelector('.skridsko-bana')?.getBoundingClientRect()
  return {
    framed,
    elf: elf && { left: elf.left, bottom: innerHeight - elf.bottom },
    covered: !!elf && !!table && table.left < elf.right && table.bottom > elf.top,
    readyShown: !!ready && ready.width > 1,
    background: getComputedStyle(document.getElementById('root')!).backgroundImage,
    bana: bana && bana.left <= 1 && bana.top <= 1 && bana.right >= innerWidth - 1 && bana.bottom >= innerHeight - 1,
    scroll: document.documentElement.scrollHeight - innerHeight
  }
})

test('varje minispel har bakgrunden över hela TV:n, utan ruta, med alven i vänstra hörnet', async ({ page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Långt test mot lokala servrar.')
  test.setTimeout(400000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const players = await fyll(tv, [undefined, undefined])
  const views: (GameView | undefined)[] = []
  players.forEach((socket, i) => socket.on('game', game => { views[i] = game }))
  const ready = () => players.forEach((socket, i) => socket.emit('ready', views[i]!.phase))
  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()

  async function check(name: string, stage: string) {
    for (const [width, height] of SIZES) {
      await tv.setViewportSize({ width, height })
      await tv.waitForTimeout(400)
      if (shots) await tv.screenshot({ path: `${shots}/${width}-${name.replace(/\W+/g, '-')}-${stage}.png` })
      const where = `${name}, ${stage}, ${width}×${height}`
      const seen = await measure(tv)
      expect.soft(seen.framed, where + ': inramat').toEqual([])
      if (seen.elf) {
        expect.soft(seen.elf.left, where + ': alven till vänster').toBeLessThanOrEqual(2)
        expect.soft(Math.abs(seen.elf.bottom), where + ': alven nederst').toBeLessThanOrEqual(2)
      }
      expect.soft(seen.covered, where + ': alven täcker tavlan').toBe(false)
      expect.soft(seen.readyShown, where + ': räknaren av klara').toBe(false)
      if (BANOR[name]) expect.soft(seen.background, where + ': banan').toMatch(BANOR[name]!)
      if (seen.bana !== undefined) expect.soft(seen.bana, where + ': banan fyller skärmen').toBe(true)
      expect.soft(seen.scroll, where + ': skrollar').toBeLessThanOrEqual(0)
      expect.soft((await cutText(tv)).filter(cut => !cut.startsWith('delat ord: Mjölkmustasch')), where).toEqual([])
    }
    await tv.setViewportSize({ width: 1280, height: 720 })
  }

  for (const name of GAMES) {
    await test.step(name, async () => {
      await tv.locator('.meny').getByRole('button', { name: new RegExp('^' + name.replace('?', '\\?')) }).click()
      // Alla spel presenteras först, även Would you rather (#1132).
      await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
      await check(name, '1-fore')
      ready()
      await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toHaveCount(0)
      if (name === 'Would you rather') await expect(tv.getByTestId('wyr-option-0')).toBeVisible()
      // Skridskospelen väntar in heatet innan banan visas.
      if (BANOR[name]) await expect(async () => { ready(); await expect(tv.locator('.skridsko-bana')).toBeVisible({ timeout: 1000 }) }).toPass({ timeout: 60000 })
      await check(name, '2-spelet')
      tv.once('dialog', dialog => void dialog.accept())
      await tv.getByRole('button', { name: name === 'Would you rather' ? 'Hoppa över Would you rather' : 'Hoppa över minispelet' }).click()
      if (name !== 'Would you rather') {
        await expect(tv.getByRole('button', { name: 'Hoppa vidare' })).toBeVisible()
        await check(name, '3-utfall')
        await goOn(tv)
      }
      await expect(tv.getByRole('region', { name: 'Resultat och poäng' })).toBeVisible()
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
