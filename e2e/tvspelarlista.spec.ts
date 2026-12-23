import { test, expect } from '@playwright/test'

// Beslut 2026-12-23 (#435): spelarlistan är en container med fast bredd. Korten krymper efter antalet
// spelare, och listan får inte gå över hörnsymbolerna (rundmärke, TV:ns val).
test('TV:n: åtta spelare ryms på en rad och täcker inte hörnen', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (let count = 1; count <= 8; count++) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  const cards = tv.locator('.player-bar > li')
  await expect(cards).toHaveCount(8)
  // Vänta tills korten har slutat röra sig, så att mätningen inte görs mitt i en övergång (#473).
  const measure = () => cards.evaluateAll(items => items.map(item => {
    const r = item.getBoundingClientRect()
    return { x: r.x, y: r.y, right: r.right, bottom: r.bottom }
  }))
  let boxes = await measure()
  await expect.poll(async () => {
    const next = await measure()
    const same = JSON.stringify(next) === JSON.stringify(boxes)
    boxes = next
    return same
  }, { timeout: 5000, intervals: [300] }).toBe(true)
  expect(new Set(boxes.map(box => Math.round(box.y))).size, 'alla spelarkort på en rad').toBe(1)
  const corners = [tv.getByRole('group', { name: 'Var i spelet' }), tv.getByRole('group', { name: 'TV:ns val' })]
  for (const corner of corners) {
    const c = await corner.boundingBox()
    const name = await corner.getAttribute('aria-label')
    for (const [index, box] of boxes.entries()) {
      const overlaps = box.x < c!.x + c!.width && box.right > c!.x && box.y < c!.y + c!.height && box.bottom > c!.y
      // Diagnos (#473): vid fel visas kortets och hörnets koordinater i fel-texten.
      const info = `kort ${index + 1} ${JSON.stringify(box)} mot ${name} ${JSON.stringify(c)} vy ${JSON.stringify(await tv.evaluate(() => ({ w: innerWidth, h: innerHeight })))}`
      expect(overlaps, `spelarkort täcker ett hörn: ${info}`).toBe(false)
    }
  }
  for (const phone of phones) await phone.close()
})
