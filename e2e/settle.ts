import type { Page } from '@playwright/test'

// Väntar tills layouten har lagt sig innan något mäts: typsnittet (Kalam, font-display: swap) är inläst
// och tillfälliga animationer är klara. Oändliga animationer (berättarens tal) räknas inte.
// Utan detta mäts ibland fallbacken och texten blir för bred (#429, #472).
export async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.load('400 1em Kalam')
    await Promise.all(document.getAnimations()
      .filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity)
      .map(animation => animation.finished.catch(() => undefined)))
  })
}
