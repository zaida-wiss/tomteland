import type { ElfProfile, MinigameView } from '@tomteland/shared'
import { CardPicture } from './CharadeCards'
import { ElfPortrait } from './ElfPortrait'

type Who = { nisse: (seat: number) => string, profiles?: Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo' | 'playerName'>[] }
type Outcome = Pick<MinigameView, 'answer' | 'answerCard' | 'correct' | 'won' | 'wrong'>

/** Varje val med bild och text, och nissarna som valde det under (ägaren 2026-12-27). Rätt svar först. */
export function CharadeChoices({ round, nisse, profiles, tight }: Who & { round: Outcome, tight?: boolean }) {
  const choices = [
    ...round.answer ? [{ id: round.answerCard?.id, symbol: round.answerCard?.symbol, text: round.answer, right: true, seats: round.correct ?? [] }] : [],
    ...(round.wrong ?? []).map(choice => ({ ...choice, right: false }))
  ]
  return (
    <ul className="charad-val" data-antal={tight || choices.length > 8 ? 'manga' : choices.length > 3 ? 'flera' : 'fa'}>
      {choices.map(choice => (
        <li key={choice.id ?? choice.text} className={choice.right ? 'charad-val-kort charad-svar' : 'charad-val-kort'}>
          {choice.id && <CardPicture id={choice.id} symbol={choice.symbol!} />}
          {choice.right ? <p role="status">Det var: <strong>{choice.text}</strong></p> : <p>{choice.text}</p>}
          <Choosers seats={choice.seats} label={choice.right ? 'Rätt gissat' : 'Valde ' + choice.text} nisse={nisse} profiles={profiles} faces={tight}
            won={choice.right ? round.won : undefined} />
        </li>
      ))}
    </ul>
  )
}

// Upp till tre på samma val syns som hela nissar med namn. Fler blir ansikten, så att alla får plats.
// `won` är poängen för var och en av de rätta, i samma ordning. Bland ansiktena står bara siffran (#1201).
function Choosers({ seats, label, nisse, profiles = [], won, faces: always }: Who & {
  seats: number[], label: string, won?: number[], faces?: boolean
}) {
  if (!seats.length) return null
  const faces = always || seats.length > 3
  return (
    <ul className={faces ? 'charad-ansikten' : 'charad-nissar'} aria-label={label}>
      {seats.map((seat, i) => {
        const elf = profiles.find(profile => profile.seat === seat)
        return (
          <li key={seat} className={faces ? undefined : 'charad-nisse'}>
            <span className="charad-figur" aria-hidden="true">{elf && <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view={faces ? 'head' : 'full'} />}</span>
            <span className={faces ? 'bara-upplast' : 'charad-namn'}>
              {elf?.playerName && <span className="namn-eget">{elf.playerName} </span>}
              <b>{nisse(seat)}</b>{!faces && won && <> <span>+{won[i]} poäng</span></>}
            </span>
            {faces && won && <small>+{won[i]}</small>}
          </li>
        )
      })}
    </ul>
  )
}
