import { test, expect, type Browser, type Page } from '@playwright/test'
import { skipJoinSteps, typeNisseName } from './intro.js'

async function lobby(browser: Browser, tv: Page, names: string[]) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const [index, name] of names.entries()) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(index + 1))
    await skipJoinSteps(phone)
    await typeNisseName(phone, name)
    await expect(tv.getByRole('region', { name: 'Spelpanel' }).getByText(name, { exact: true })).toBeVisible()
    phones.push(phone)
  }
  return phones
}

for (const width of [1280, 700]) {
  test(`namn kapas aldrig, går över högst två rader och följs åt i storlek (${width} px bred TV)`, async ({ browser, page: tv }) => {
    await tv.setViewportSize({ width, height: 800 })
    const phones = await lobby(browser, tv, ['Mjölkmustaschmannen', 'Kaos-Nisse', 'Tomtebloss-Nisse', 'Bus-Nisse'])
    const names = tv.locator('.elf-info strong')
    await expect(names).toHaveCount(4)
    const metrics = await names.evaluateAll(nodes => nodes.map(node => {
      const style = getComputedStyle(node)
      const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
      return {
        text: node.textContent, size: style.fontSize,
        cut: node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1,
        lines: Math.round(node.getBoundingClientRect().height / line)
      }
    }))
    for (const metric of metrics) {
      expect(metric.cut, metric.text ?? '').toBe(false)
      expect(metric.lines, metric.text ?? '').toBeLessThanOrEqual(2)
    }
    expect(new Set(metrics.map(m => m.size)).size).toBe(1)
    const own = await phones[0].locator('.own .elf-info strong').evaluate(node => ({
      cut: node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1,
      lines: Math.round(node.getBoundingClientRect().height / parseFloat(getComputedStyle(node).fontSize) / 1.2)
    }))
    expect(own.cut).toBe(false)
    expect(own.lines).toBeLessThanOrEqual(2)
    for (const phone of phones) await phone.close()
  })
}

test('knappar blir inte onödigt stora för att skärmen är bred', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1920, height: 1080 })
  const phones = await lobby(browser, tv, ['Kaos-Nisse', 'Bus-Nisse'])
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toBeVisible()
  const boxes = await tv.getByRole('button').evaluateAll(nodes => nodes
    .filter(node => (node as HTMLElement).offsetParent !== null)
    .map(node => ({ name: node.getAttribute('aria-label') ?? node.textContent, w: node.getBoundingClientRect().width, h: node.getBoundingClientRect().height })))
  expect(boxes.length).toBeGreaterThan(0)
  for (const box of boxes) {
    expect(box.w, `${box.name} bredd`).toBeLessThanOrEqual(360)
    expect(box.h, `${box.name} höjd`).toBeLessThanOrEqual(90)
  }
  for (const phone of phones) await phone.close()
})

test('symbolknappar har förklaring vid hovring och tillgängligt namn', async ({ page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  await expect(tv.getByRole('group', { name: 'TV:ns val' })).toBeVisible()
  const symbols = tv.getByRole('group', { name: 'TV:ns val' }).getByRole('button')
  const count = await symbols.count()
  expect(count).toBeGreaterThan(0)
  for (let i = 0; i < count; i++) {
    const button = symbols.nth(i)
    const label = await button.getAttribute('aria-label')
    expect(label, 'aria-label').toBeTruthy()
    await expect(button).toHaveAttribute('title', /.+/)
    expect(await button.innerText()).not.toMatch(/[A-Za-zÅÄÖåäö]{3,}/)
  }
})

test('rundade kanter och frostat glas: ingen vass kant på ram, knappar och paneler', async ({ browser, page: tv }) => {
  const phones = await lobby(browser, tv, ['Kaos-Nisse', 'Bus-Nisse'])
  const radius = (locator: ReturnType<Page['locator']>) =>
    locator.first().evaluate(node => parseFloat(getComputedStyle(node).borderTopLeftRadius))
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toBeVisible()
  // Ingen träram: hela bakgrunden syns (#400).
  await expect(tv.locator('.frame')).toHaveCount(0)
  expect(await radius(tv.locator('.frame-badge'))).toBeGreaterThanOrEqual(8)
  for (const button of await tv.getByRole('button').all()) {
    expect(await button.evaluate(node => parseFloat(getComputedStyle(node).borderTopLeftRadius))).toBeGreaterThanOrEqual(8)
  }
  const glass = await tv.locator('.roster').first().evaluate(node => {
    const style = getComputedStyle(node)
    return { blur: style.backdropFilter || (style as unknown as Record<string, string>).webkitBackdropFilter, radius: parseFloat(style.borderTopLeftRadius) }
  })
  // Ägarens beslut 2026-12-22: inga kort eller ramar, bakgrunden syns bakom texten.
  expect(glass.blur).toBe('none')
  expect(glass.radius).toBeGreaterThanOrEqual(16)
  for (const phone of phones) await phone.close()
})
