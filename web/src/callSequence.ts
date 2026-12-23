// Tidsförloppet för det anonyma samtalet (#323). Ren logik, så att tiderna kan testas utan timers.
export type CallPhase = 'ringing' | 'answered' | 'waiting' | 'message'
export type CallState = { phase: CallPhase; elapsed: number; cued: boolean }
export type CallEvent =
  | { type: 'answer' }
  | { type: 'decline' }
  | { type: 'tick'; ms: number }
  | { type: 'ready' }

const PAUSE_MS = 2000
const CUE_AT_MS = PAUSE_MS
const SPEAK_AT_MS = PAUSE_MS + 1000

export function start(): CallState {
  return { phase: 'ringing', elapsed: 0, cued: false }
}

export function step(state: CallState, event: CallEvent): CallState {
  switch (event.type) {
    case 'decline':
      return state
    case 'answer':
      return state.phase === 'ringing' ? { phase: 'answered', elapsed: 0, cued: false } : state
    case 'ready':
      return state.phase === 'waiting' ? { ...state, phase: 'message' } : state
    case 'tick': {
      if (state.phase === 'ringing' || state.phase === 'message') return state
      const elapsed = state.elapsed + event.ms
      const cued = state.cued || elapsed >= CUE_AT_MS
      const phase = elapsed >= SPEAK_AT_MS ? 'waiting' : 'answered'
      return { phase: state.phase === 'waiting' ? 'waiting' : phase, elapsed, cued }
    }
  }
}
