import { test, expect, type Locator } from '@playwright/test'
import { svagText } from './glas.js'
import { joinGame, typeNisseName } from './intro.js'
import { expectPlayers } from './helpers.js'

// WCAG: bakgrundsbilden kan vara vad som helst, så plattan måste räcka både över svart och över vitt.
async function contrast(locator: Locator) {
  return locator.first().evaluate(node => {
    const rgba = (value: string) => value.match(/[\d.]+/g)!.map(Number)
    // Närmaste platta. Mobilens panel har sin platta på ::before.
    let glass: CSSStyleDeclaration | undefined
    for (let e: Element | null = node; e && e.id !== 'root' && !glass; e = e.parentElement) {
      glass = [getComputedStyle(e), getComputedStyle(e, '::before')].find((style, i) => (!i || style.position === 'absolute') && (rgba(style.backgroundColor)[3] ?? 1) > 0)
    }
    const [r, g, b, a = 1] = glass ? rgba(glass.backgroundColor) : [0, 0, 0, 0]
    // Glaset dämpar det som ligger bakom.
    const dim = Number(glass?.backdropFilter.match(/brightness\(([\d.]+)\)/)?.[1] ?? 1)
    const light = (c: number[]) => c.slice(0, 3).reduce((sum, v, i) => {
      const s = v / 255
      return sum + [.2126, .7152, .0722][i]! * (s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4)
    }, 0)
    const text = light(rgba(getComputedStyle(node).color))
    return Math.min(...[0, 255].map(under => {
      const back = light([r!, g!, b!].map(c => c * a + under * dim * (1 - a)))
      return (Math.max(text, back) + .05) / (Math.min(text, back) + .05)
    }))
  })
}

test('lobbyns texter står på frostat glas och går att läsa', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 375, height: 720 } })
  await joinGame(phone, url!)
  await expectPlayers(tv, 1)
  // Det längsta slumpnamnet varje gång (#305), så att slumpen inte avgör om plattan prövas.
  await typeNisseName(phone, 'Mjölkmustasch-Nisse')
  // Spelarens eget namn står överst och nissenamnet på raden under (#544: alla har skrivit sitt namn).
  const name = tv.locator('.roster .elf-info .nisse-line')
  await expect(name).toHaveText('Mjölkmustasch-Nisse')
  expect(await name.evaluate(node => { const range = document.createRange(); range.selectNodeContents(node); return range.getClientRects().length }), 'namnet på en rad').toBe(1)
  for (const text of ['.roster .elf-info strong', '.roster .elf-info .nisse-line', '.player-bar .mini-name', '.portal h3', '.portal figcaption']) {
    expect(await contrast(tv.locator(text)), 'TV ' + text).toBeGreaterThanOrEqual(4.5)
  }
  // Mobilens lobby har ingen platta: texten mäts mot den verkliga bakgrunden.
  await expect(phone.locator('.own .elf-info strong').first()).toBeVisible()
  expect(await svagText(phone)).toEqual([])
  // Genomskinligt frostat glas, samma som i resten av spelet, och inte bredare än texten behöver.
  // Välkomsten står på en träbräda (ägarens förlaga 2026-12-24), inte på glas. Kontrasten mäts ovan.
  for (const text of ['.roster .elf-info strong', '.roster .elf-info .nisse-line', '.portal figcaption']) {
    const plate = await tv.locator(text).first().evaluate(node => ({
      alpha: Number(getComputedStyle(node).backgroundColor.match(/[\d.]+/g)![3] ?? 1),
      blur: getComputedStyle(node).backdropFilter, spare: node.clientWidth,
      text: (() => { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect().width })()
    }))
    expect(plate.alpha, text).toBeLessThan(.6)
    expect(plate.blur, text).toContain('blur')
    expect(plate.spare - plate.text, text).toBeLessThan(40)
  }
  await phone.close()
})
