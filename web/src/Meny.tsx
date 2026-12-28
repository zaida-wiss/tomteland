import type { GameView } from '@tomteland/shared'
import './meny.css'

// Menyn i läge B (#816). Symbolen och namnet säger vilket spel det är, aldrig färgen.
export const SPEL: Record<string, [symbol: string, namn: string]> = {
  'would-you-rather': ['🤔', 'Would you rather'],
  julcharader: ['🎭', 'Julcharader'],
  'gissa-tiden': ['⏱️', 'Gissa tiden'],
  sorteringskampen: ['🧺', 'Sorteringskampen'],
  ballongtavling: ['🎈', 'Ballongtävlingen'],
  reaktionsfoto: ['📸', 'Reaktionsfoto'],
  'saker-pa-det-muntligt': ['🤞', 'Säker på det?'],
  bokstavsgroten: ['🥣', 'Bokstavsgröten'],
  'rita-gissa': ['🎨', 'Rita-gissa'],
  skridskor: ['⛸️', 'Skridskoåkning'],
  skridskolopp: ['🏁', 'Skridskolopp'],
  paketet: ['🎁', 'Paketet som sprängs']
}

export function MenyTv({ games, pick }: { games: NonNullable<GameView['menu']>, pick?: (id: string) => void }) {
  return (
    <div className="meny">
      <h2>Välj ett minispel</h2>
      <ul>
        {games.map(({ id, players, open }) => (
          <li key={id}>
            <button disabled={!open || !pick} onClick={() => pick?.(id)}>
              <span className="meny-bild" aria-hidden="true">{SPEL[id]![0]}</span>
              <span>{SPEL[id]![1]}</span>
              {!open && <small>Minst {players} spelare</small>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export const MenyMobil = () => <p role="status">Nästa minispel väljs på TV:n.</p>
