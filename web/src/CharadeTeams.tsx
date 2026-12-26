import type { MinigameView } from '@tomteland/shared'

// Lagspel i julcharader (#554). Varje lag har nummer och egen symbol, så att färg aldrig är ensam signal.
const symbols = ['★', '●', '▲']

type Props = { round: MinigameView, nisse: (seat: number) => string }

function TeamName({ team }: { team: number }) {
  return <><span aria-hidden="true">{symbols[team - 1]}</span> Lag {team}</>
}

const points = (score: number) => score === 1 ? '1 poäng' : `${score} poäng`
const teamOf = (round: MinigameView, seat: number) => (round.teams?.findIndex(team => team.includes(seat)) ?? -1) + 1

/** TV:n: alla lag med medlemmar och poäng, och vilket lag som visar. */
export function TeamList({ round, nisse }: Props) {
  const playing = round.finished ? 0 : teamOf(round, round.actor)
  return (
    <ol className="lag-lista" aria-label={round.solo ? 'Poängen' : 'Lagen'}>
      {round.teams!.map((seats, index) => {
        const team = index + 1
        return (
          <li key={team} data-visar={team === playing || undefined}>
            <b>{round.solo ? <><span aria-hidden="true">{symbols[index]}</span> {nisse(seats[0])}</> : <TeamName team={team} />}</b>{' · '}
            <span>{points(round.scores![index])}{team === playing && ' · Visar nu'}</span>
            {round.finished && round.solo && <span> · {round.payouts?.[seats[0] - 1] ?? 0} tomtepengar</span>}
            {!round.solo && <span className="lag-namn">: {seats.map(nisse).join(', ')}</span>}
          </li>
        )
      })}
    </ol>
  )
}

/** Mobilen: vilket lag man är med i och vilka som är med. */
export function OwnTeam({ round, nisse }: Props) {
  if (!round.team) return null
  if (round.solo) return <p className="eget-lag" data-testid="own-team">Du har {points(round.scores![round.team - 1])}</p>
  const others = round.teams![round.team - 1].filter(seat => seat !== round.seat)
  return (
    <p className="eget-lag" data-testid="own-team">
      Du är i lag {round.team} <span aria-hidden="true">{symbols[round.team - 1]}</span>
      {others.length > 0 && <small> med {others.map(nisse).join(', ')}</small>}
    </p>
  )
}

/** Efter sista omgången: vinnarlagen och vad var och en får. På mobilen det egna beloppet. */
export function TeamResult({ round, nisse, tv }: Props & { tv: boolean }) {
  const { winners, payouts } = round
  if (!winners || !payouts) return <strong role="status">Julcharaderna är slut. Ingen fick pris den här gången.</strong>
  const share = (team: number) => payouts[round.teams![team - 1][0] - 1]
  const own = round.seat ? payouts[round.seat - 1] : 0
  const name = (team: number) => round.solo ? nisse(round.teams![team - 1][0]) : <TeamName team={team} />
  return (
    <>
      <div className="lag-resultat" role="status">
        <strong>
          {winners.map((team, index) => <span key={team}>{index > 0 && ' och '}{name(team)}</span>)}
          {winners.length > 1 ? ' delar segern!' : ' vinner!'}
        </strong>
        {tv && !round.solo && winners.map(team => (
          <p key={team}>Lag {team}: var och en får {share(team)} tomtepengar</p>
        ))}
        {!tv && <p>{own ? `Du får ${own} tomtepengar.` : 'Du får inga tomtepengar den här gången.'}</p>}
      </div>
      {tv && round.solo && <TeamList round={round} nisse={nisse} />}
    </>
  )
}
