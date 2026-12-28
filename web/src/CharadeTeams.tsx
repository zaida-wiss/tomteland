import type { MinigameView } from '@tomteland/shared'
import { CharadeChoices } from './CharadeChoices'
import { CharadeResult } from './CharadeResult'
import { teamName } from './teamName'

type Props = Pick<Parameters<typeof CharadeResult>[0], 'nisse' | 'profiles'> & { round: MinigameView }

/** Över tio spelare visar lagen samtidigt, och TV:n har en spalt för varje (julcharader.md). */
export function CharadeTeams({ round, nisse, profiles }: Props) {
  return (
    <>
      <div className="charad-lag">
        {round.acts!.map(act => (
          <section key={act.team} aria-label={teamName(act.team - 1)}>
            <p><strong>{teamName(act.team - 1)}</strong> · {nisse(act.actor)} visar</p>
            {round.finished ? <>
              <CharadeChoices round={{ ...act, points: round.points }} nisse={nisse} profiles={profiles} tight />
              {!act.correct.length && <p>Ingen gissade rätt.</p>}
            </> : !!act.correct.length && <CharadeResult seats={act.correct} nisse={nisse} profiles={profiles} detail={() => '✓'} />}
          </section>
        ))}
      </div>
      {round.payouts && <p><strong>Julcharaderna är slut.</strong> Den som har visat får lika mycket som den som gissat bäst.</p>}
    </>
  )
}
