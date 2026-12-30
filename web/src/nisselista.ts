import type { GameView } from '@tomteland/shared'

type Spelad = { seat: number, id: string, face?: 'smile', photo?: string }

// Alla nissar i byn går att misstänka (#1217). Den som spelas visas med spelarens foto och det som framkommit.
export function misstankbaraNissar(nissar: NonNullable<GameView['nissar']>, profiles: Spelad[], framkommet?: GameView['framkommet'], omNissen?: GameView['nisseFramkommet']) {
  return nissar.map(({ id, name }) => {
    const spelare = profiles.find(p => p.id === id)
    return {
      id, namn: name,
      ...spelare?.face && { face: spelare.face },
      ...spelare?.photo && { photo: spelare.photo },
      framkommet: framkommet && [...(spelare && framkommet[spelare.seat]) || [], ...omNissen?.[id] ?? []]
    }
  })
}
