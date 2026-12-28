import type { Page } from '@playwright/test'

// Lägger in fält i spelvyn på vägen från servern, så att en vy kan testas utan att spelet når dit.
export async function giveView(page: Page, fields: Record<string, unknown>) {
  const extra = JSON.stringify(fields).slice(1, -1)
  // Spelet har aldrig en auktion och Would you rather samtidigt. En inlagd auktion döljer därför den Would you rather
  // som spelet under hinner börja, annars visas dess knappar ihop med auktionens (#1144).
  const under = 'auction' in fields
  await page.routeWebSocket(/socket\.io/, socket => { void socket.close() })
  await page.route(/socket\.io/, async route => {
    try {
      const response = await route.fetch()
      const text = await response.text()
      const body = (under ? text.replaceAll('"wyr":{', '"wyrUnder":{') : text).replaceAll('42["game",{', `42["game",{${extra},`)
      await route.fulfill({ response, body })
    } catch {
      // Sidan stängdes medan servern höll frågan öppen.
    }
  })
}
