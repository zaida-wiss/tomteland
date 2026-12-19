export type Tone = 'family' | 'traditional' | 'playful'
export type Phase = 'lobby' | 'intro' | 'round-1' | 'round-2' | 'round-3' | 'round-4' | 'round-5' | 'final'

export interface GameView {
  story?: { relations: string[] } | { alarm: string }
  tone?: Tone
  phase: Phase
  paused: boolean
  players: number
  done: number
  starters: number
  needed: number
  me?: { done: boolean, started: boolean, left: boolean }
}

export interface ServerEvents {
  lifetime: (remaining: number) => void
  room: (id: string) => void
  code: (value: string) => void
  joined: (id: string) => void
  private: (value: string) => void
  state: (state: { players: number, rings: number }) => void
  game: (game: GameView) => void
  rejected: () => void
}

export interface ClientEvents {
  create: () => void
  join: (id: string) => void
  joinCode: (code: string) => void
  ring: () => void
  start: (tone?: Tone) => void
  done: () => void
  next: () => void
  pause: () => void
  resume: () => void
  leave: () => void
}
