import { expect, type Page } from '@playwright/test'

// #1207: nissarna står på isen. Fötterna är den understa synliga raden i bilden, inte bildens nederkant.

/** Hur många pixlar, som mest, fötterna på banan ligger från sin punkt på isen. */
function avstand(page: Page) {
  return page.locator('.skridsko-banor li:not([data-out])').evaluateAll(all => Math.max(...all.map(li => {
    const img = li.querySelector<HTMLImageElement>('img.skridsko-bak')!
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const context = canvas.getContext('2d')!
    context.drawImage(img, 0, 0)
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
    let row = canvas.height - 1
    while (row > 0 && !Array.from({ length: canvas.width }, (_, x) => pixels[(row * canvas.width + x) * 4 + 3]!).some(a => a > 40)) row--
    const box = img.getBoundingClientRect()
    const is = li.closest('.skridsko-spel')!.getBoundingClientRect()
    return Math.abs(box.top + box.height * (row + 1) / canvas.height - (is.top + is.height * parseFloat((li as HTMLElement).style.top) / 100))
  })))
}

/** Prövas med mindre rörelse, så att inget gungar medan det mäts. Fönstret får sin storlek tillbaka. */
export async function expectFeetOnIce(tv: Page) {
  const before = tv.viewportSize()!
  for (const size of [{ width: 1920, height: 1080 }, { width: 1024, height: 768 }, before]) {
    await tv.setViewportSize(size)
    await expect.poll(() => avstand(tv), { message: `fötterna på isen vid ${size.width}x${size.height}` }).toBeLessThan(3)
  }
}
