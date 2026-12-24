import type { Page } from '@playwright/test'
import type { Advantage } from '@tomteland/shared'
import { giveView } from './spelvy.js'

// Att köpa fördelar byggs i egna ärenden (#341). Här läggs de in i spelarens egen vy på vägen från servern.
export async function giveAdvantages(phone: Page, advantages: Advantage[], targets: number[] = []) {
  await giveView(phone, { advantages, targets })
}
