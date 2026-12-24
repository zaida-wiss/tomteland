import type { Page } from '@playwright/test'
import type { Advantage } from '@tomteland/shared'

// Att köpa fördelar byggs i egna ärenden (#341). Här läggs de in i spelarens egen vy på vägen från servern.
export async function giveAdvantages(phone: Page, advantages: Advantage[], targets: number[] = []) {
  await phone.routeWebSocket(/socket\.io/, socket => { void socket.close() })
  await phone.route(/socket\.io/, async route => {
    try {
      const response = await route.fetch()
      const body = (await response.text()).replaceAll('42["game",{', `42["game",{"advantages":${JSON.stringify(advantages)},"targets":${JSON.stringify(targets)},`)
      await route.fulfill({ response, body })
    } catch {
      // Mobilen stängdes medan servern höll frågan öppen.
    }
  })
}
