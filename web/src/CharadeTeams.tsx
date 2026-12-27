import type { MinigameView } from '@tomteland/shared'
import { CardPicture } from './CharadeCards'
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
            {act.answerCard && <CardPicture {...act.answerCard} />}
            {act.answer && <p role="status">Det var: <strong>{act.answer}</strong></p>}
            {act.correct.length
              ? <CharadeResult seats={act.correct} nisse={nisse} profiles={profiles} detail={() => round.finished ? '+50' : '✓'} />
              : round.finished && <p>Ingen gissade rätt.</p>}
          </section>
        ))}
      </div>
      {round.payouts && <p><strong>Julcharaderna är slut.</strong> Den som har visat får lika mycket som den som gissat bäst.</p>}
    </>
  )
}
