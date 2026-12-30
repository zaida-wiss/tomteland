import type { GameView } from '@tomteland/shared'

const ROUND_TOTAL = 10

// Rundmärket i TV:ns ram. Sitter alltid uppe till vänster, även i lobbyn och finalen.
// Under spelet: tio prickar, en per plats, och en stjärna för finalen. Ingen synlig text (#563).
export function Rundmarke({ game, fas }: { game: GameView | undefined, fas?: string }) {
  // Would you rather är minispel 1.
  const round = game?.wyr ? 1 : game?.phase.startsWith('round-') ? Number(game.phase.slice(6)) : 0
  // Bara minispel (#816) har inga platser att räkna.
  const mini = !!game && game.phase !== 'lobby' && game.mode === 'mini'
  if (!game || mini || game.phase === 'lobby' || (!round && game.phase !== 'final')) {
    const text = !game || game.phase === 'lobby' ? 'Väntar på spelare' : mini ? 'Bara minispel' : fas
    return <div className="frame-badge" role="group" aria-label="Var i spelet">{text}</div>
  }
  const final = game.phase === 'final'
  // Detektivstugan och auktionssalen ligger mellan två platser (#1231): den lämnade platsen är besökt och ingen är ”nu”.
  // Vid den första auktionen har rundan bytts innan man kommit fram.
  const mellan = !final && (game.auction ? 'Auktionssalen' : game.wait?.after ? 'Detektivstugan' : undefined)
  const besokta = game.auction?.opening ? round - 1 : mellan ? round : round - 1
  const name = final ? 'Final' : mellan ? `${mellan}, efter plats ${besokta} av ${ROUND_TOTAL}` : `Plats ${round} av ${ROUND_TOTAL}`
  return (
    <div className="frame-badge frame-prickar" role="group" aria-label={name}>
      {Array.from({ length: ROUND_TOTAL }, (_, i) => {
        const plats = i + 1
        const state = final || plats <= besokta ? 'besokt' : !mellan && plats === round ? 'nu' : 'kommande'
        return <span key={plats} className="prick" data-state={state} aria-hidden="true" />
      })}
      <svg className="stjarna" data-state={final ? 'final' : 'kommande'} viewBox="0 0 24 24" aria-hidden="true">
        <polygon points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6" />
      </svg>
    </div>
  )
}
