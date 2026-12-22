import { test, expect, type Locator } from '@playwright/test'
import { skipJoinSteps, typeNisseName } from './intro.js'

// WCAG: bakgrundsbilden kan vara vad som helst, så plattan måste räcka både över svart och över vitt.
async function contrast(locator: Locator) {
  return locator.first().evaluate(node => {
    const rgba = (value: string) => value.match(/[\d.]+/g)!.map(Number)
    let plate: Element | null = node
    while (plate && plate.id !== 'root' && (rgba(getComputedStyle(plate).backgroundColor)[3] ?? 1) === 0) plate = plate.parentElement
    const [r, g, b, a = 1] = plate && plate.id !== 'root' ? rgba(getComputedStyle(plate).backgroundColor) : [0, 0, 0, 0]
    const light = (c: number[]) => c.slice(0, 3).reduce((sum, v, i) => {
      const s = v / 255
      return sum + [.2126, .7152, .0722][i]! * (s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4)
    }, 0)
    const text = light(rgba(getComputedStyle(node).color))
    return Math.min(...[0, 255].map(under => {
      const back = light([r!, g!, b!].map(c => c * a + under * (1 - a)))
      return (Math.max(text, back) + .05) / (Math.min(text, back) + .05)
    }))
  })
}

test('lobbyns texter står på ljust frostat glas med mörk text', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 375, height: 720 } })
  await phone.goto(url!)
  await skipJoinSteps(phone)
  await expect(tv.getByTestId('players')).toHaveText('1')
  // Det längsta slumpnamnet varje gång (#305), så att slumpen inte avgör om plattan prövas.
  await typeNisseName(phone, 'Mjölkmustasch-Nisse')
  const name = tv.locator('.roster .elf-info strong')
  await expect(name).toHaveText('Mjölkmustasch-Nisse')
  expect(await name.locator('.nisse-name').evaluate(node => { const range = document.createRange(); range.selectNodeContents(node); return range.getClientRects().length }), 'namnet på en rad').toBe(1)
  for (const text of ['.roster .elf-info strong', '.player-bar .mini-name', '.portal h3', '.portal figcaption', '.panel dt']) {
    expect(await contrast(tv.locator(text)), 'TV ' + text).toBeGreaterThanOrEqual(4.5)
  }
  for (const text of ['header h1', 'header p', '.own .elf-info strong', '.panel dt', '.panel [data-testid=phase-hint], .panel p']) {
    expect(await contrast(phone.locator(text)), 'mobil ' + text).toBeGreaterThanOrEqual(4.5)
  }
  // Genomskinligt frostat glas, inte vita plattor, och inte bredare än texten behöver.
  for (const text of ['.roster .elf-info strong', '.portal h3', '.portal figcaption']) {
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
