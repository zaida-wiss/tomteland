import { expect, type Page } from '@playwright/test'
import { settle } from './settle.js'

// #256: ingen synlig text får kapas, varken av skärmkanten eller av en ruta som inte släpper ut den.
export async function cutText(page: Page) {
  await settle(page)
  return page.evaluate(() => {
    const cut = new Set<string>()
    const width = document.documentElement.clientWidth
    const height = document.documentElement.clientHeight
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement!
      if (!node.textContent!.trim() || parent.closest('svg, option, script, style')) continue
      if (!parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const rects = [...range.getClientRects()].filter(r => r.width > 1 && r.height > 1)
      // Text bara för skärmläsare ligger i en ruta på en punkt.
      let hidden = false
      const clips: DOMRect[] = []
      for (let el: HTMLElement | null = parent; el && el !== document.body; el = el.parentElement) {
        const style = getComputedStyle(el)
        if (style.overflow === 'visible' && style.clipPath === 'none') continue
        const box = el.getBoundingClientRect()
        if (box.width <= 1 || box.height <= 1) hidden = true
        else if (style.overflow !== 'auto' && style.overflow !== 'scroll') clips.push(box)
      }
      if (hidden) continue
      const text = node.textContent!.trim().slice(0, 40)
      // Ett ord får aldrig delas på två rader (#305: nissenamnet bryts aldrig).
      for (const word of node.textContent!.matchAll(/[\p{L}\p{N}]+/gu)) {
        const part = document.createRange()
        part.setStart(node, word.index)
        part.setEnd(node, word.index + word[0].length)
        if (new Set([...part.getClientRects()].filter(r => r.width > 1).map(r => Math.round(r.top))).size > 1) cut.add('delat ord: ' + word[0])
      }
      const elf = document.querySelector('.tv .narrator-elf, .narrator img, .narrator svg')?.getBoundingClientRect()
      for (const r of rects) {
        if (elf && r.left < elf.right - 4 && r.right > elf.left + 4 && r.top < elf.bottom - 4 && r.bottom > elf.top + 4) cut.add('skymd av berättaren: ' + text)
        if (r.left < -1 || r.right > width + 1 || r.top < -2 || r.bottom > height + 2) cut.add('utanför skärmen: ' + text)
        // Radens höjd får sticka ut några punkter utan att bokstäverna kapas.
        if (clips.some(c => r.left < c.left - 1 || r.right > c.right + 1 || r.top < c.top - 4 || r.bottom > c.bottom + 4)) cut.add('avklippt: ' + text)
      }
    }
    return [...cut]
  })
}

export async function expectNothingCut(page: Page, where: string) {
  await expect.poll(() => cutText(page), { message: where, timeout: 2000 }).toEqual([])
}
