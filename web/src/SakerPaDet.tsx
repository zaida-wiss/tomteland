import { KlockKnapp } from './KlockKnapp'
import { Countdown } from './GissaTiden'
import { useEffect, useState } from 'react'
import { Vantevy } from './Vantevy'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import { ReadAloud } from './ReadAloud'
import { Avstar, Mynt, Tumme } from './Symboler'
import './saker.css'
import { Resultattabell, type Resultatprofiler } from './Resultattabell'

type Bet = NonNullable<GameView['bet']>
type Challenge = NonNullable<Bet['challenge']>
type Choice = 'yes' | 'no'
type Stake = { pick: Choice, amount: number }
const STAKES = [5, 10, 20]

// Servern avgör tiden. Här visas bara det som är kvar.
function Clock({ remaining }: { remaining: number }) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000))
  useEffect(() => {
    const end = Date.now() + remaining
    const update = () => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
    update()
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [remaining])
  return <strong role="timer" className="countdown" aria-label="Tid kvar">{seconds}</strong>
}

const duration = ({ seconds, hold }: Challenge) => seconds === null ? undefined
  : `${seconds} sekunder${hold ? ', hela vägen' : ''}`

// Utmaningen och uppläsningen (#929).
function ChallengeText({ challenge, listen, auto }: { challenge: Challenge, listen: boolean, auto?: boolean }) {
  return (
    <>
      <p className="saker-text">{challenge.text}</p>
      {listen && challenge.clip && <ReadAloud key={challenge.clip} clip={challenge.clip} auto={auto} shared />}
    </>
  )
}

const pickText = (pick: Choice) => pick === 'yes' ? 'Ja' : 'Nej'

function Result({ bet }: { bet: Bet }) {
  return (
    <p className="saker-resultat" role="status" data-cleared={bet.cleared}>
      <span aria-hidden="true">{bet.cleared ? '✓' : '✗'}</span> {bet.cleared ? `Klarad! ${bet.reward} tomtepengar` : 'Inte klarad'}
    </p>
  )
}

// Satsningen syns för alla när den är avgjord. Varje rad säger vad som hände, inte bara med färg.
function Wagers({ bet, names, profiles }: { bet: Bet, names?: string[], profiles?: Resultatprofiler }) {
  if (!bet.wagers?.length) return null
  return (
    <Resultattabell names={names} profiles={profiles} rows={bet.wagers.map(w => ({
      seat: w.seat, points: w.won ? w.amount : 0,
      detail: <><Tumme upp={w.pick === 'yes'} /> <Mynt /> satsade {w.amount} på {pickText(w.pick)}: {w.won ? 'rätt' : 'fel'}</>
    }))} />
  )
}

// Det TV:n säger av sig själv i varje läge (#1407). Utmaningen har sitt eget klipp.
const SAGT: Partial<Record<Bet['stage'], string>> = { betting: 'saker-tv-satsa', vote: 'saker-tv-rosta', result: 'saker-tv-klarad' }

type Profile = Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>

export function SakerPaDetTv({ bet, names, profiles = [] }: { bet: Bet, names?: string[], profiles?: Profile[] }) {
  const { challenge, stage, actor, acted, team, teams } = bet
  const who = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  const label = team !== undefined && teams ? `Lag ${team}: ${teams[team - 1]!.map(who).join(', ')}` : actor === undefined ? undefined : who(actor)
  const turn = team !== undefined && teams ? teams[team - 1]! : actor === undefined ? [] : [actor]
  // TV:n visar utmaningen först när alla har satsat, så att den på tur inte ser den innan dess (#1013).
  const missing = bet.missing ?? []
  // Vid satsningarnas tabell får porträttet och uppdraget inte plats med alla 30 (#1101).
  const table = stage === 'result' && !!bet.wagers?.length
  return (
    <div className={table ? 'saker saker-tabell' : 'saker'}>
      <h2 className={table ? 'bara-upplast' : undefined}>Säker på det?</h2>
      {stage === 'done' ? <p className="saker-text">Klart!</p> : (
        <>
          {teams && <ol className="saker-lag" aria-label="Lagen">{teams.map((members, i) => <li key={i}>Lag {i + 1}: {members.map(who).join(', ')}</li>)}</ol>}
          {/* Vems tur det är, med stor bild (#799). I lag visas var och en. */}
          {!table && <div className="saker-bilder" data-antal={turn.length}>
            {turn.map(seat => {
              const elf = profiles.find(p => p.seat === seat)
              return elf && <span key={seat} className="saker-portratt" role="img" aria-label={who(seat)}><ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view="head" /></span>
            })}
          </div>}
          <p className="saker-vem">{label}</p>
          {!table && challenge && <ChallengeText challenge={challenge} listen={stage !== 'running'} auto={stage === 'ready'} />}
          {SAGT[stage] && <ReadAloud key={stage} clip={stage === 'result' && !bet.cleared ? 'saker-tv-inte-klarad' : SAGT[stage]} auto dold />}
          {stage === 'betting' && <p>Satsa på Ja eller Nej i mobilen. Uppdraget står där. {acted?.length ?? 0} har satsat eller avstått.</p>}
          {stage === 'betting' && missing.length > 0 && <p role="status">Väntar på {missing.length > 6 ? `${missing.length} nissar` : missing.map(who).join(', ')}</p>}
          {stage === 'ready' && challenge && duration(challenge) && <p>{duration(challenge)}</p>}
          {stage === 'ready' && bet.startsIn !== undefined && <StartsItself remaining={bet.startsIn} />}
          {stage === 'running' && bet.remaining !== undefined && <Clock remaining={bet.remaining} />}
          {stage === 'vote' && <p role="status">Klarade {team !== undefined ? 'lag ' + team : label} uppdraget? Rösta i mobilen. {bet.votesLeft === 1 ? '1 röst saknas' : `${bet.votesLeft ?? 0} röster saknas`}.</p>}
          {stage === 'result' && <Result bet={bet} />}
          {stage === 'result' && <Wagers bet={bet} names={names} profiles={profiles} />}
        </>
      )}
    </div>
  )
}

// Knappen går att trycka på en sekund in, så att ett dubbeltryck på Start inte räknas. Servern gör samma sak.
function EndButton({ label, onClick }: { label: string, onClick: () => void }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setArmed(true), 1000)
    return () => window.clearTimeout(timer)
  }, [])
  return <KlockKnapp kind="stopp" label={label} waiting={!armed} onClick={onClick} />
}

// En vuxens klocka går igång av sig själv (#1262). Under tiden hinner man läsa uppdraget.
function StartsItself({ remaining }: { remaining: number }) {
  return <p>Klockan startar av sig själv om <Countdown remaining={remaining} /></p>
}

// Satsningen (#535): Ja eller Nej och en insats, eller avstå. Det som ska väljas härnäst är det enda som syns tydligt.
function Wager({ balance, send }: { balance: number, send: (pick: Choice | 'abstain', amount: number) => void }) {
  const [pick, setPick] = useState<Choice>()
  const [amount, setAmount] = useState<number>()
  return (
    <div className="saker-satsa">
      <p>Klarar hen det? Du har {balance} tomtepengar.</p>
      <ReadAloud clip="saker-satsa" shared />
      <div role="group" aria-label="Ja eller Nej" className="saker-val-rad">
        {(['yes', 'no'] as const).map(value => (
          <button key={value} className="saker-val" aria-pressed={pick === value} onClick={() => setPick(value)}><Tumme upp={value === 'yes'} />{pickText(value)}</button>
        ))}
      </div>
      <div role="group" aria-label="Insats" className="saker-val-rad">
        {STAKES.map(value => (
          <button key={value} className="saker-val saker-mynt" aria-pressed={amount === value} disabled={value > balance} onClick={() => setAmount(value)}>{value}</button>
        ))}
      </div>
      <button className="saker-satsa-knapp nasta" disabled={!pick || !amount} onClick={() => send(pick!, amount!)}>Satsa</button>
      <button className="saker-val" onClick={() => send('abstain', 0)}><Avstar />Avstå</button>
    </div>
  )
}

// Lägg på mer på samma svar (#1326). Bara de mynt man har råd med visas.
function Raise({ choices, send }: { choices: number[], send: (amount: number) => void }) {
  return (
    <>
      <p>Lägg på mer</p>
      <div role="group" aria-label="Lägg på mer" className="saker-val-rad">
        {choices.map(value => <button key={value} className="saker-val saker-mynt" onClick={() => send(value)}>+{value}</button>)}
      </div>
    </>
  )
}

// Den egna satsningen efter utfallet, med text och tecken.
function OwnStake({ stake, won }: { stake: Stake, won?: boolean }) {
  return <p role="status"><Tumme upp={stake.pick === 'yes'} /> <Mynt /> Du satsade {stake.amount} på {pickText(stake.pick)}: {won ? `rätt, +${stake.amount} tomtepengar` : `fel, −${stake.amount} tomtepengar`}</p>
}

// Mobilen: den egna utmaningen och en enda knapp. De andra tittar på TV:n, eller satsar på Ja eller Nej.
export function SakerPaDetMobil({ bet, names, begin, stop, missed, wager, vote }: {
  bet: Bet, names?: string[], begin: () => void, stop: () => void, missed: () => void, wager?: (pick: Choice | 'abstain' | 'raise', amount: number) => void
  vote?: (cleared: boolean) => void
}) {
  const { challenge, stage, actor, mine, me, team } = bet
  const who = actor && (names?.[actor - 1] ?? 'Nisse ' + actor)
  const teamLine = team !== undefined && <p>Du är i lag {team}.</p>
  if (!mine && (stage === 'betting' || (stage === 'ready' && me?.stake))) {
    return (
      <div className="saker">
        {teamLine}
        {me?.may && wager && !me.stake && !me.passed && <>
          {challenge && <><p>{who} ska:</p><ChallengeText challenge={challenge} listen /></>}
          <Wager balance={me.balance} send={wager} />
        </>}
        {me?.stake && <Vantevy detalj={`Du har satsat ${me.stake.amount} tomtepengar`} />}
        {me?.raise && wager && <Raise choices={me.raise} send={amount => wager('raise', amount)} />}
        {me?.passed && <Vantevy skickat="Du avstod" />}
        {!me?.may && !me?.stake && !me?.passed && <p role="status">Titta på TV:n. {who && `${who} är på tur.`}</p>}
      </div>
    )
  }
  // Omröstningen (#1095). Den som gjorde utmaningen, i lag hela laget, röstar inte.
  if (stage === 'vote') {
    return (
      <div className="saker">
        {teamLine}
        {challenge && <ChallengeText challenge={challenge} listen />}
        {me?.vote
          ? <>
              <p>Klarade {team !== undefined ? 'laget' : who} uppdraget?</p>
              <div role="group" aria-label="Klarad eller inte" className="saker-val-rad">
                <button className="saker-val" onClick={() => vote?.(true)}><Tumme upp />Klarad</button>
                <button className="saker-val" onClick={() => vote?.(false)}><Tumme upp={false} />Inte klarad</button>
              </div>
            </>
          : me?.voted
            ? <Vantevy skickat="Din röst är inskickad" />
            : <p role="status">{mine ? 'De andra röstar om du klarade det.' : 'De andra röstar.'} Titta på TV:n.</p>}
      </div>
    )
  }
  return (
    <div className="saker">
      {teamLine}
      {mine && stage === 'betting' ? <><p>Din tur</p><p role="status">Väntar på satsningarna. Titta på TV:n.</p></>
        : !mine || !challenge
        ? <p role="status">Titta på TV:n.{who && ` ${who} är på tur.`}</p>
        : (
          <>
            <p>Din tur</p>
            <ChallengeText challenge={challenge} listen />
            {stage === 'ready' && duration(challenge) && <p>{duration(challenge)}</p>}
            {stage === 'ready' && bet.startsIn !== undefined && <StartsItself remaining={bet.startsIn} />}
            {stage === 'ready' && bet.start && <KlockKnapp kind="start" onClick={begin} />}
            {stage === 'running' && (challenge.hold
              ? <EndButton key="missed" label="Jag missade" onClick={missed} />
              : <EndButton key="stop" label="Stopp" onClick={stop} />)}
            {stage === 'result' && <Result bet={bet} />}
          </>
        )}
      {stage === 'result' && me?.stake && <OwnStake stake={me.stake} won={me.won} />}
          </div>
  )
}
