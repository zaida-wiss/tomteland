import type { GameView } from '@tomteland/shared'
import { Icon } from './Icon'
import './forval.css'

type Props = {
  game: GameView
  host: (action: 'short' | 'actor', seat?: number) => void
}

// Valen före ett spel (#1288): en symbol i marginalen. Aldrig ett steg man måste ta, för förvalt får alla köra.
export function Forval({ game, host }: Props) {
  const { short, actors } = game.preparation ?? {}
  if (game.paused || (short === undefined && !actors)) return null
  const mark = (on: boolean) => on ? '✓ ' : ''
  return (
    <details className="forval">
      <summary aria-label="Val före spelet" title="Val före spelet"><Icon name="people" /></summary>
      <div>
        {short !== undefined && <button aria-pressed={short} onClick={() => host('short')}>{mark(short)}Kortare spel</button>}
        {actors && <>
          <p>Vilka ritar eller visar? De andra gissar bara.</p>
          {actors.map(({ seat, on }) => <button key={seat} aria-pressed={on} onClick={() => host('actor', seat)}>{mark(on)}{game.names?.[seat - 1] ?? 'Nisse ' + seat}</button>)}
        </>}
      </div>
    </details>
  )
}
