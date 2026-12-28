import { useState, useSyncExternalStore } from 'react'

// Gemensamt för båda skridskoloppens mobiler (#1139).
const KEY = 'tomteland.skridsko.knappar'
const listeners = new Set<() => void>()
let fallback = false
function read() {
  try { return localStorage.getItem(KEY) === '1' } catch { return fallback }
}
function write(on: boolean) {
  fallback = on
  try { localStorage.setItem(KEY, on ? '1' : '0') } catch { /* privat läge: valet gäller tills sidan laddas om */ }
  listeners.forEach(run => run())
}
const subscribe = (run: () => void) => { listeners.add(run); return () => { listeners.delete(run) } }

/** Om spelaren själv har valt knappar. Valet ligger kvar i mobilen mellan heaten. */
export function useStyrning() {
  const on = useSyncExternalStore(subscribe, read, () => false)
  return [on, () => write(!on)] as const
}

/** Den diskreta symbolen. Under ett åk går den inte att trycka på, så att valet inte försvinner av misstag. */
export function Rullstol({ on, toggle, racing }: { on: boolean, toggle: () => void, racing?: boolean }) {
  const [failed, setFailed] = useState(false)
  // Knapparna slås bara på med ett avsiktligt val, så att ingen hamnar där av misstag.
  const [asking, setAsking] = useState(false)
  // Går kameran inte att använda ska knapparna gå att slå på även mitt i ett åk.
  const watch = (node: HTMLParagraphElement | null) => {
    if (!node) return
    const look = () => setFailed(!!node.parentElement?.querySelector('[data-kamerafel]'))
    look()
    const seen = new MutationObserver(look)
    seen.observe(node.parentElement!, { subtree: true, childList: true, attributes: true })
    return () => seen.disconnect()
  }
  return (
    <p className="skridsko-rullstol" ref={watch}>
      {(!racing || (failed && !on)) && (asking ? (
        <span role="group" aria-label="Styra med knappar?">
          <span>Styra med knappar?</span>
          <button type="button" aria-label="Ja, styr med knappar" onClick={() => { setAsking(false); toggle() }}>✓</button>
          <button type="button" aria-label="Nej, styr med kroppen" onClick={() => setAsking(false)}>✕</button>
        </span>
      ) : <button type="button" aria-label="Styr med knappar" aria-pressed={on} onClick={() => on ? toggle() : setAsking(true)}>♿</button>)}
    </p>
  )
}

/** Ljuset i rummet. Mätt i mobilen, ur samma lilla bild. */
export function Ljus({ light, redo }: { light?: 'dark', redo: boolean }) {
  if (!light && redo) return null
  return (
    <p className="skridsko-ljus" data-light={light}>
      <span aria-hidden="true">💡</span> {light ? 'För mörkt. Tänd fler lampor.' : 'Ha ljust i rummet, så att du syns.'}
    </p>
  )
}
