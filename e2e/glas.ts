import type { Page } from '@playwright/test'

const GLAS = 'rgba(13, 32, 62, 0.2)'

/** Synlig text som inte står på det gemensamma glaset (#585). Knappar, fält, rundmärket och bilder har egna färger. */
export function utanGlas(page: Page) {
  return page.evaluate(glas => {
    // Mobilen: nissen, namnet, tomtepengarna och lobbyn ligger fritt på bakgrunden.
    // TV:n: välkomsten står på lobbyskyltens träbräda (ägarens förlaga 2026-12-24, #441).
    // TV:ns minispel står utan panel direkt mot sin bakgrund (ägaren 2026-12-28, #1140). Kontrasten mäts ändå.
    const FRITT = 'main.tv[data-minispel] *, main:not(.tv) .own, main:not(.tv) .panel > :not(.game), main:not(.tv):has(.own) > header'
    const found: string[] = []
    const walker = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      const text = node.textContent!.trim()
      const parent = node.parentElement!
      if (!/[\p{L}\p{N}]/u.test(text) || parent.closest('button, a, input, select, textarea, label.button, svg, title, .overgang, .portal h3, ' + FRITT)) continue
      if (!parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const box = range.getBoundingClientRect()
      let hidden = false
      for (let e: Element | null = parent; e; e = e.parentElement) hidden ||= getComputedStyle(e).clipPath === 'inset(50%)' || e.matches('.wyr-sr')
      if (box.width < 2 || box.height < 2 || box.bottom < 0 || box.top > innerHeight || hidden) continue
      // De misstänktas kort har en egen svag, genomskinlig fyllning (ägaren 2026-12-31, #1394). Kontrasten mäts i svagText.
      let plate: Element | null = parent.closest('.misstankar-rad')?.parentElement ?? parent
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
      if (!/[\p{L}\p{N}]/u.test(text) || parent.closest(':disabled, svg, option, title, .kommande, .overgang')) continue
      if (!parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      let hidden = false
      for (let e: Element | null = parent; e; e = e.parentElement) hidden ||= getComputedStyle(e).clipPath === 'inset(50%)' || e.matches('.wyr-sr')
      if (hidden) continue
      const css = getComputedStyle(parent)
      const [r, g, b, a = 1] = css.color.match(/[\d.]+/g)!.map(Number)
      let opacity = a
      for (let e: Element | null = parent; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity)
      const size = parseFloat(css.fontSize)
      const need = size >= 24 || size >= 18.66 && Number(css.fontWeight) >= 700 ? 3 : 4.5
      const range = document.createRange()
      range.selectNodeContents(node)
      let lowest = Infinity
      // Rader som skrollats ur en lista (30 nissar, #1217) syns inte, så bara det som ligger inom rutan mäts.
      let top = 0, bottom = canvas.height
      for (let e: Element | null = parent; e; e = e.parentElement) {
        if (!/auto|scroll/.test(getComputedStyle(e).overflowY) || e === document.documentElement || e === document.body) continue
        const ruta = e.getBoundingClientRect()
        top = Math.max(top, ruta.top); bottom = Math.min(bottom, ruta.bottom)
      }
      for (const box of range.getClientRects()) {
        const x = Math.max(0, Math.ceil(box.left)), y = Math.max(Math.ceil(top), Math.ceil(box.top + box.height * .15))
        const w = Math.min(canvas.width, Math.floor(box.right)) - x, h = Math.min(Math.floor(bottom), Math.floor(box.bottom - box.height * .15)) - y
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

/** Rutor inuti en annan ruta (#585). Knappar, fält och bilder är undantagna: de går att använda eller är motiv.
 *  De misstänktas kort är egna rutor enligt ägarens skiss och beslut (2026-12-31, #1394). */
export function rutaIRuta(page: Page) {
  return page.evaluate(() => {
    const ruta = (e: Element, pseudo?: string) => {
      const style = getComputedStyle(e, pseudo)
      if (pseudo && (style.position !== 'absolute' || style.display === 'none')) return false
      return style.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(style.borderTopWidth) > 0 && style.borderTopStyle !== 'none'
    }
    const found: string[] = []
    for (const e of document.querySelectorAll('main *')) {
      if (!e.textContent!.trim() || e.closest('button, a, input, select, textarea, label.button, svg, .player-bar, .own .elf-portrait, .overgang') || e.matches('.misstankar-rad')) continue
      if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.getBoundingClientRect().width < 2 || !ruta(e)) continue
      for (let p = e.parentElement; p && p.id !== 'root'; p = p.parentElement) {
        if (ruta(p) || ruta(p, '::before')) { found.push(`${e.className || e.tagName}: ${e.textContent!.trim().slice(0, 30)}`); break }
      }
    }
    return [...new Set(found)]
  })
}

/** Glasplattor som inte har någon synlig text, knapp eller bild i sig. */
export function tomRuta(page: Page) {
  return page.locator('main section').evaluateAll(sections => sections.filter(section => {
    const box = section.getBoundingClientRect()
    // En ruta som inte ritas är ingen ruta.
    const style = getComputedStyle(section)
    if (style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.backdropFilter === 'none') return false
    if (box.width < 2 || !section.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
    return ![...section.querySelectorAll('*')].some(e => {
      const r = e.getBoundingClientRect()
      return r.width > 2 && r.height > 2 && e.checkVisibility() && (e.matches('button, img, svg, input') || !e.children.length && !!e.textContent!.trim())
    })
  }).length)
}

// Samma grön som ramen för en ansluten spelare (#845).
const GRON = 'rgb(62, 207, 110)'

/** Knappar som inte är genomskinligt glas, eller för många med grön kant (#585, #845). Det valda i en grupp får vara ifyllt. */
export function skrikigaKnappar(page: Page) {
  return page.evaluate(gron => {
    const found: string[] = []
    let kantade = 0
    for (const e of document.querySelectorAll('main button, main label.button')) {
      if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.getBoundingClientRect().width < 2) continue
      const style = getComputedStyle(e)
      const name = e.getAttribute('aria-label') ?? e.textContent!.trim()
      const alpha = Number(style.backgroundColor.match(/[\d.]+/g)![3] ?? 1)
      // Tidtagningens gröna Start och röda Stopp är fyllda med avsikt (ägaren 2026-12-30, #1262).
      if (e.matches('.skip, .klockknapp, [aria-pressed=true], [aria-selected=true]')) continue
      if (alpha > .5 || style.backgroundImage !== 'none') found.push(`${name}: inte glas`)
      if (style.borderTopColor === gron && parseFloat(style.borderTopWidth) > 0) kantade++
    }
    if (kantade > 2) found.push(`${kantade} knappar med grön kant`)
    return found
  }, GRON)
}
