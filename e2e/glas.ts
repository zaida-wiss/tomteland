import type { Page } from '@playwright/test'

const GLAS = 'rgba(13, 32, 62, 0.46)'

/** Synlig text som inte står på det gemensamma glaset (#585). Knappar, fält, rundmärket och bilder har egna färger. */
export function utanGlas(page: Page) {
  return page.evaluate(glas => {
    const found: string[] = []
    const walker = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      const text = node.textContent!.trim()
      const parent = node.parentElement!
      if (!/[\p{L}\p{N}]/u.test(text) || parent.closest('button, a, input, select, textarea, svg, title, .frame-badge, .overgang')) continue
      if (!parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const box = range.getBoundingClientRect()
      const hidden = parent.closest('.wyr-sr, .hidden-code, .fordelar-tom, .tv:has(> .invite) .roster h2')
      if (box.width < 2 || box.height < 2 || box.bottom < 0 || box.top > innerHeight || hidden) continue
      let plate: Element | null = parent
      let colour = ''
      while (plate && plate.tagName !== 'BODY' && plate.id !== 'root' && !colour) {
        for (const pseudo of [null, '::before']) {
          const style = getComputedStyle(plate, pseudo)
          if (pseudo && style.position !== 'absolute') continue
          if (style.backgroundColor !== 'rgba(0, 0, 0, 0)' || style.backgroundImage !== 'none') colour ||= style.backgroundColor + (style.backgroundImage !== 'none' ? ' bild' : '')
        }
        plate = plate.parentElement
      }
      if (colour !== glas) found.push(`${text.slice(0, 40)} [${colour || 'ingen platta'}]`)
    }
    return [...new Set(found)]
  }, GLAS)
}

/** Text med för låg kontrast mot de verkliga bildpunkterna bakom den. WCAG: 4,5:1, stor text 3:1. */
export async function svagText(page: Page) {
  // Bilden tas utan text. Pågående rörelser stannar, så att mätningen och bilden gäller samma läge.
  const style = await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; text-shadow: none !important; transition: none !important } .overgang { display: none !important }' })
  const png = (await page.screenshot({ animations: 'disabled', scale: 'css' })).toString('base64')
  await style.evaluate(node => (node as Element).remove())
  return page.evaluate(async data => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + data
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width; canvas.height = image.height
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    context.drawImage(image, 0, 0)
    const light = (c: ArrayLike<number>) => [0, 1, 2].reduce((sum, i) => {
      const s = c[i]! / 255
      return sum + [.2126, .7152, .0722][i]! * (s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4)
    }, 0)
    const found: string[] = []
    const walker = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      const text = node.textContent!.trim()
      const parent = node.parentElement!
      // Emoji har egna färger. Avstängda knappar har inget kontrastkrav.
      if (!/[\p{L}\p{N}]/u.test(text) || parent.closest(':disabled, svg, option, title, .kommande, .wyr-sr, .hidden-code, .fordelar-tom, .tv:has(> .invite) .roster h2, .overgang')) continue
      if (!parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      const css = getComputedStyle(parent)
      const [r, g, b, a = 1] = css.color.match(/[\d.]+/g)!.map(Number)
      let opacity = a
      for (let e: Element | null = parent; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity)
      const size = parseFloat(css.fontSize)
      const need = size >= 24 || size >= 18.66 && Number(css.fontWeight) >= 700 ? 3 : 4.5
      const range = document.createRange()
      range.selectNodeContents(node)
      let lowest = Infinity
      for (const box of range.getClientRects()) {
        const x = Math.max(0, Math.ceil(box.left)), y = Math.max(0, Math.ceil(box.top + box.height * .15))
        const w = Math.min(canvas.width, Math.floor(box.right)) - x, h = Math.min(canvas.height, Math.floor(box.bottom - box.height * .15)) - y
        if (w < 2 || h < 2) continue
        const d = context.getImageData(x, y, w, h).data
        for (let i = 0; i < d.length; i += 4) {
          const back = light([d[i]!, d[i + 1]!, d[i + 2]!])
          const front = light([r!, g!, b!].map((v, n) => v * opacity + d[i + n]! * (1 - opacity)))
          lowest = Math.min(lowest, (Math.max(front, back) + .05) / (Math.min(front, back) + .05))
        }
      }
      if (lowest < need) found.push(`${text.slice(0, 40)} ${lowest.toFixed(2)}`)
    }
    return [...new Set(found)]
  }, png)
}
