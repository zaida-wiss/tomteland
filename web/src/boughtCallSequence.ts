// Tidsförloppet för ett köpt samtal (#217). Ren logik, så att tiderna kan testas utan timers.
export type BoughtPhase = 'declined' | 'ringing' | 'talking' | 'clue'
export type BoughtState = { phase: BoughtPhase, left: number }
export type BoughtEvent = { type: 'tick', ms: number } | { type: 'answer' }

const CLUE_AFTER_MS = 3000

/** Nissen ringer upp efter 1–10 slumpade sekunder. */
export const callDelay = (random = Math.random) => 1000 + Math.round(random() * 9000)

export function startBought(delay: number): BoughtState {
  return { phase: 'declined', left: delay }
}

export function stepBought(state: BoughtState, event: BoughtEvent): BoughtState {
  if (event.type === 'answer') return state.phase === 'ringing' ? { phase: 'talking', left: CLUE_AFTER_MS } : state
  if (state.phase !== 'declined' && state.phase !== 'talking') return state
  const left = state.left - event.ms
  if (left > 0) return { ...state, left }
  return { phase: state.phase === 'declined' ? 'ringing' : 'clue', left: 0 }
}
