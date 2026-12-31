import { useRef, useState } from 'react'
import type { Advantage, GameView } from '@tomteland/shared'
import { Icon } from './Icon'
import { Bild } from './Bild'
import { ElfPicker, type Choice } from './ElfPicker'
import { Lada } from './Lada'
import { ReadAloud } from './ReadAloud'
import './fordelar.css'

// `picks`: man väljer en spelare före Använd. Vid Peka ut väljer man efter (#493).
const KINDS: Record<Advantage['kind'], { name: string, text: string, picks?: boolean }> = {
  reveal: { name: 'Avslöja uppdrag', text: 'Välj en spelare. Du får veta om hen har ett uppdrag, och då misslyckas det.', picks: true },
  peek: { name: 'Tjuvkika', text: 'Välj en spelare. Du får hens nyaste ledtråd som du inte redan har.', picks: true },
  pass: { name: 'Friköp', text: 'Skicka uppgiften vidare när du blir utpekad.' },
  hacker: { name: 'Tjuvknep', text: 'Välj en spelare. Du står över minispelet och får dubbelt så många tomtepengar som hen tjänar.', picks: true },
  point: { name: 'Peka ut', text: 'Bestäm vem som får göra en uppgift.' }
}
/** Fördelar går att använda när som helst, utom medan spelet är pausat (#1369). Friköp styrs av `escape`. */
export function usable(game: GameView) {
  return !game.paused && !game.winner
}

export const NAMES = Object.fromEntries(Object.entries(KINDS).map(([kind, { name }]) => [kind, name])) as Record<Advantage['kind'], string>

// Samma text som klippet `ledtrad-inga-nya` (#1364).
const NO_NEW = 'Här fanns det inga nya ledtrådar att hämta tyvärr.'

// Vad den använda fördelen visade (#497, #498). Bara på den egna mobilen.
export function FordelSvar({ answer: { kind, seat, found, text, clip }, names = [], close }: { answer: NonNullable<GameView['answer']>, names?: string[], close: () => void }) {
  const who = names[seat - 1] ?? 'Nisse ' + seat
  return (
    <div className="fordel-svar" role="status">
      <h2><Bild name={kind} />{KINDS[kind].name}: {who}</h2>
      <p>{kind === 'reveal' ? found ? `${who} hade ett uppdrag. Nu har det misslyckats.` : `${who} har inget aktiverat uppdrag.`
        : found ? text : `${NO_NEW} Din ${KINDS[kind].name} är kvar.`}</p>
      {found && clip && <ReadAloud clip={clip} />}
      {kind === 'peek' && !found && <ReadAloud clip="ledtrad-inga-nya" />}
      <button type="button" className="nasta" onClick={close}>Stäng</button>
    </div>
  )
}

type ValProps = {
  advantage: Advantage, choices: Choice[], usable: boolean, target?: number
  pick: (seat: number) => void, back: () => void, use: (id: string, target?: number) => void, noPoint?: NoPoint, noHack?: NoHack
  /** Friköp går bara att använda när man kan slippa (#494, #557). */
  escape?: GameView['escape']
  /** Utanför förberedelsen: Tjuvknep väntar på nästa minispel (#1369). */
  next?: boolean
}
type NoHack = NonNullable<GameView['preparation']>['noHack'] | NonNullable<GameView['later']>['noHack']
const NO_HACK = { done: 'Du använder redan ett tjuvknep. Den här finns kvar.', pointed: 'Du är utpekad och kan inte stå över.', few: 'Minst två måste spela minispelet.', last: 'Det finns inget minispel kvar.' }
type NoPoint = NonNullable<GameView['later']>['noPoint']
const NO_POINT = { taken: 'Någon annan har redan använt Peka ut. Din finns kvar.', last: 'Det finns inget minispel kvar.' }

// En vald fördel: vad den gör, vem den gäller och Använd. Först Använd förbrukar den (#632).
export function FordelVal({ advantage: { id, kind }, choices: all, usable: ready, target, pick, back, use, noPoint, noHack, escape, next }: ValProps) {
  const { name, text } = KINDS[kind]
  const friend = kind === 'pass'
  const way = friend && escape?.pass ? escape : undefined
  const picks = friend ? !!way?.choices.length : KINDS[kind].picks
  const choices = way ? all.filter(choice => way.choices.includes(choice.seat)) : all
  const allowed = friend ? !!way : ready
  const chosen = picks && choices.some(choice => choice.seat === target)
  const blocked = kind === 'point' ? noPoint && NO_POINT[noPoint] : kind === 'hacker' ? noHack && NO_HACK[noHack] : undefined
  return (
    <div className="fordelar-val">
      <button type="button" className="fordelar-tillbaka" aria-label="Tillbaka" title="Tillbaka" autoFocus onClick={back}><Icon name="back" /></button>
      <h3><Bild name={kind} />{name}</h3>
      <p>{text}</p>
      {kind === 'hacker' && next && <p>Gäller nästa minispel.</p>}
      {kind === 'point' && <p>Gäller nästa julcharad.</p>}
      {picks && <ElfPicker label="Välj en spelare" choices={choices} selected={target} onPick={pick} />}
      {!allowed && <p>{friend ? 'Går att använda när du blir utpekad eller lottad att visa.' : 'Går inte att använda just nu.'}</p>}
      {blocked && <p>{blocked}</p>}
      <button type="button" className="fordelar-anvand" disabled={!allowed || !!blocked || (picks && !chosen)}
        onClick={() => use(id, picks ? target : undefined)}><Icon name="use" />Använd</button>
    </div>
  )
}

// Spelarens egna fördelar i en låda längst ner till vänster (#449).
export function Fordelar({ advantages = [], choices = [], usable: allowed = () => false, noPoint, noHack, escape, next, use }: {
  advantages?: Advantage[], choices?: Choice[], usable?: (kind: Advantage['kind']) => boolean, noPoint?: NoPoint, noHack?: NoHack, escape?: GameView['escape'], next?: boolean, use: (id: string, target?: number) => void
}) {
  const [chosen, setChosen] = useState<string>()
  const [target, setTarget] = useState<number>()
  const flik = useRef<HTMLButtonElement>(null)
  const advantage = advantages.find(a => a.id === chosen)
  function choose(id?: string) {
    setChosen(id)
    setTarget(undefined)
  }
  return (
    // Fälls lådan in har ingenting hänt, och nästa gång börjar man om från listan.
    <Lada name="fordelar" side="left" label="Dina fördelar" empty="Inga fördelar" flik={flik} onClose={() => choose()}>
      {advantage
        ? <FordelVal advantage={advantage} next={next} escape={escape} choices={choices} usable={allowed(advantage.kind)} noPoint={noPoint} noHack={noHack} target={target} pick={setTarget} back={() => { flik.current?.focus(); choose() }}
          use={(id, seat) => { flik.current?.focus(); use(id, seat) }} />
        : advantages.length > 0
          ? <ul>{advantages.map(({ id, kind }) => <li key={id}>
            <button type="button" onClick={() => choose(id)}><Bild name={kind} /><span>{KINDS[kind].name}</span></button>
          </li>)}</ul>
          : undefined}
    </Lada>
  )
}
