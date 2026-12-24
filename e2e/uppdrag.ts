import type { Page } from '@playwright/test'
import type { Mission } from '@tomteland/shared'

// Att köpa uppdrag byggs i egna ärenden (#219). Här läggs de köpta uppdragen in i spelarens egen vy på vägen från servern (#496).
export async function giveMissions(phone: Page, missions: Mission[]) {
  await phone.routeWebSocket(/socket\.io/, socket => { void socket.close() })
  await phone.route(/socket\.io/, async route => {
    try {
      const response = await route.fetch()
      const body = (await response.text()).replaceAll('42["game",{', `42["game",{"missions":${JSON.stringify(missions)},`)
      await route.fulfill({ response, body })
    } catch {
      // Mobilen stängdes medan servern höll frågan öppen.
    }
  })
}
