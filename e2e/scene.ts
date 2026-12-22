import type { Locator } from '@playwright/test'

// Lobbybilden visas hel, nederst och mitt på. Ger en ruta i bildens egna punkter (1344 × 756).
export async function inPicture(locator: Locator) {
  const view = locator.page().viewportSize()!
  const scale = Math.min(view.width / 1344, view.height / 756)
  const box = (await locator.boundingBox())!
  const left = (box.x - (view.width - 1344 * scale) / 2) / scale
  const top = (box.y - (view.height - 756 * scale)) / scale
  return { left, top, right: left + box.width / scale, bottom: top + box.height / scale }
}
