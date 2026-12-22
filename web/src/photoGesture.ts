export type Point = { x: number, y: number }
export type Transform = { zoom: number, turn: number, shift: Point }

export const start: Transform = { zoom: 1, turn: 0, shift: { x: 0, y: 0 } }

export const zoomed = (zoom: number) => Math.min(3, Math.max(1, zoom))

const middle = ([a, b = a]: Point[]) => ({ x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 })
const length = ([a, b]: Point[]) => Math.hypot(b!.x - a!.x, b!.y - a!.y)
const angle = ([a, b]: Point[]) => Math.atan2(b!.y - a!.y, b!.x - a!.x) * 180 / Math.PI

// Ett finger flyttar. Två fingrar flyttar, zoomar och vrider. k räknar om skärmpixlar till bildpixlar.
export function gesture(now: Transform, before: Point[], after: Point[], k: number): Transform {
  const from = middle(before)
  const to = middle(after)
  const shift = { x: now.shift.x + (to.x - from.x) * k, y: now.shift.y + (to.y - from.y) * k }
  if (before.length < 2 || !length(before)) return { ...now, shift }
  const turned = ((angle(after) - angle(before)) % 360 + 540) % 360 - 180
  return { zoom: zoomed(now.zoom * length(after) / length(before)), turn: now.turn + turned, shift }
}

// Mus och styrplatta: rulla zoomar, Skift + rulla vrider. Nypning kommer som Ctrl + rull, med små steg.
export function wheel(now: Transform, event: { deltaX: number, deltaY: number, shiftKey: boolean, ctrlKey: boolean }): Transform {
  // Med Skift byter vissa webbläsare axel.
  if (event.shiftKey) return { ...now, turn: now.turn + (event.deltaY || event.deltaX) / 20 }
  return { ...now, zoom: zoomed(now.zoom - event.deltaY / (event.ctrlKey ? 100 : 1000)) }
}
