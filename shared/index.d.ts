export type Phase = 'lobby' | 'intro' | 'round-1' | 'round-2' | 'round-3' | 'round-4' | 'round-5' | 'final'

export interface GameView {
  phase: Phase
  paused: boolean
  players: number
  done: number
  starters: number
  needed: number
  me?: { done: boolean, started: boolean, left: boolean }
}

export interface ElfProfile {
  id: string
  seat: number
  face?: 'smile'
  status: 'online' | 'offline' | 'left'
  coins: number
}

export interface ServerEvents {
  roster: (profiles: ElfProfile[]) => void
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
  portrait: (value: 'smile' | 'standard') => void
  create: () => void
  join: (id: string) => void
  joinCode: (code: string) => void
  ring: () => void
  start: () => void
  done: () => void
  next: () => void
  pause: () => void
  resume: () => void
  leave: () => void
}
