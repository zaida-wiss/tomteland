export interface ServerEvents {
  lifetime: (remaining: number) => void
  room: (id: string) => void
  private: (value: string) => void
  state: (state: { players: number, rings: number }) => void
  rejected: () => void
}

export interface ClientEvents {
  create: () => void
  join: (id: string) => void
  ring: () => void
}
