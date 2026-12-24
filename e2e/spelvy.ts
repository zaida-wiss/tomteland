import type { Page } from '@playwright/test'

// Lägger in fält i spelvyn på vägen från servern, så att en vy kan testas utan att spelet når dit.
export async function giveView(page: Page, fields: Record<string, unknown>) {
  const extra = JSON.stringify(fields).slice(1, -1)
  await page.routeWebSocket(/socket\.io/, socket => { void socket.close() })
  await page.route(/socket\.io/, async route => {
    try {
      const response = await route.fetch()
      const body = (await response.text()).replaceAll('42["game",{', `42["game",{${extra},`)
      await route.fulfill({ response, body })
    } catch {
      // Sidan stängdes medan servern höll frågan öppen.
    }
  })
}
