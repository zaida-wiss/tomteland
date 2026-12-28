import { useLayoutEffect, useRef } from 'react'

// Ägaren 2026-12-27: minispelens instruktioner och resultat ska synas stort och fylla TV-skärmen.
// Vyn förstoras i små steg så länge allt ryms: ingen skroll, inget utanför rutan och inget delat ord.
// Med många spelare krymps den i stället något, hellre än att något kapas.
const MIN = 0.7
const MAX = 3
const STEP = 0.05

function fits(game: HTMLElement) {
  if (document.documentElement.scrollHeight > innerHeight) return false
  const caption = document.querySelector('.narration-caption')?.getBoundingClientRect()
  const floor = Math.min(innerHeight, caption?.height ? caption.top : innerHeight) - 4
  const frame = game.getBoundingClientRect()
  // Berättaren står fast nere till vänster och får aldrig skymma text.
  const elf = document.querySelector('.narrator-elf')?.getBoundingClientRect()
  const hidden = (r: DOMRect) => !!elf && r.left < elf.right - 4 && r.right > elf.left + 4 && r.top < elf.bottom - 4 && r.bottom > elf.top + 4
  const range = document.createRange()
  for (const element of game.querySelectorAll<HTMLElement>('*')) {
    if (element.closest('svg') && element.tagName.toLowerCase() !== 'svg') continue
    // Text bara för skärmläsare ligger i en ruta på en punkt. Måtten utan förstoring avgör.
    if (element.offsetWidth <= 1 || element.offsetHeight <= 1) continue
    const box = element.getBoundingClientRect()
    // Glasrutor får gå längre ner än golvet, men inte det man ska se: bilder, knappar och text.
    if (box.right > frame.right + 1 || box.left < frame.left - 1) return false
    // Tabellrader hålls inom TV:ns säkra yta, inte i de nedersta fem procenten.
    if (element.tagName === 'TR' && box.bottom > innerHeight * .95) return false
    if (box.bottom > floor && element.matches('img, svg, button, select')) return false
    const overflow = getComputedStyle(element).overflow
    if (overflow !== 'visible' && (element.scrollHeight > element.clientHeight + 4 || element.scrollWidth > element.clientWidth + 1)) return false
    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE) continue
      for (const word of node.textContent!.matchAll(/[\p{L}\p{N}]+/gu)) {
        range.setStart(node, word.index)
        range.setEnd(node, word.index + word[0].length)
        const rects = [...range.getClientRects()].filter(r => r.width > 1)
        if (new Set(rects.map(r => Math.round(r.top))).size > 1 || rects.some(r => hidden(r) || r.bottom > floor)) return false
      }
    }
  }
  return true
}

/** Förstorar spelvyn på TV:n. Mobilen rörs inte. */
export function useStorText(active: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const game = ref.current
    if (!game) return
    if (!active) {
      game.style.zoom = ''
      return
    }
    function size(zoom: number) {
      game!.style.zoom = String(zoom)
      // Den dolda fasrubriken (bara för skärmläsare) förstoras inte.
      const heading = game!.querySelector<HTMLElement>(':scope > h2')
      if (heading) heading.style.zoom = String(1 / zoom)
    }
    function fit() {
      let low = 0, high = Math.round((MAX - MIN) / STEP)
      while (low < high) {
        const middle = Math.ceil((low + high) / 2)
        size(MIN + middle * STEP)
        if (fits(game!)) low = middle
        else high = middle - 1
      }
      size(MIN + low * STEP)
      // Ryms det inte ens minst behålls den vanliga layouten.
      if (!low && !fits(game!)) size(1)
    }
    fit()
    let frame = 0
    const later = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    }
    // Klockor, nya namn och bilder ändrar måtten utan att spelet ritas om.
    // Direkt, före nästa ritning, så att inget hinner synas bakom berättarens ruta.
    const changes = new MutationObserver(fit)
    changes.observe(game.closest('main')!, { subtree: true, childList: true, characterData: true })
    // Spelbrädets och textrutans höjd läggs som mått på sidans rot.
    changes.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
    game.addEventListener('load', later, true)
    addEventListener('resize', later)
    // Spelbrädet och berättarens textruta flyttar ytan när de ändrar höjd.
    const sizes = new ResizeObserver(fit)
    sizes.observe(game.closest('main')!)
    document.fonts?.ready.then(later)
    return () => {
      cancelAnimationFrame(frame)
      changes.disconnect()
      sizes.disconnect()
      game.removeEventListener('load', later, true)
      removeEventListener('resize', later)
    }
  })
  return { ref, active }
}
