import { expect, type Page } from '@playwright/test'

// #174: mät den yta spelaren faktiskt kan använda, inklusive inre paneler.
export async function expectMobileFit(phone: Page) {
  await expect.poll(() => phone.evaluate(() => {
    const viewport = window.visualViewport!
    const overflow = []
    for (const element of document.querySelectorAll<HTMLElement>('html, body, main, main *')) {
      const box = element.getBoundingClientRect()
      if (!element.clientWidth || !element.clientHeight || box.width <= 1 || box.height <= 1) continue
      // En lista som scrollas neråt (#684, bildkorten #906) får ha fler rader än rutan: det som ligger inuti den räknas inte som spill.
      const lista = element.matches('.valslista, .misstankar, .kort-rutnat')
      if (!lista && element.closest('.valslista, .misstankar, .kort-rutnat')) continue
      if (box.left < -1 || box.top < -1 || box.right > viewport.width + 1 || box.bottom > viewport.height + 1 ||
        element.scrollWidth > element.clientWidth + 1 || (!lista && element.scrollHeight > element.clientHeight + 1)) {
        overflow.push(element.tagName + '.' + element.className + ' ' + Math.ceil(box.bottom))
      }
    }
    return overflow
  }), { timeout: 2000 }).toEqual([])
}
