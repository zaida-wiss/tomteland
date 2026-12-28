// Ägaren 2026-12-28 (#1134): i spelet syns spelarens eget namn, förnamnet när bara ett namn visas. Den som inte har
// skrivit något visas med sitt nissenamn. Namnen räknas bara fram för visning; inget sparas eller skickas.
type Namngiven = { seat: number, playerName?: string }

const fornamn = (profile?: Namngiven) => profile?.playerName?.trim().split(/\s+/)[0]

/** Samma ordning som game.names (plats 1 först). Två med samma förnamn får nissenamnet efter sig. */
export function visningsnamn(names: string[] | undefined, profiles: Namngiven[]): string[] | undefined {
  if (!names) return names
  const first = names.map((_, i) => fornamn(profiles.find(p => p.seat === i + 1)))
  const delat = (name: string) => first.filter(other => other?.toLocaleLowerCase('sv') === name.toLocaleLowerCase('sv')).length > 1
  return names.map((nisse, i) => {
    const name = first[i]
    return !name ? nisse : delat(name) ? `${name} (${nisse})` : name
  })
}
