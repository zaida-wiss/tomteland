import { Preparation } from './Preparation'
import { Narrator, Transcript } from './Narrator'
import { Spelbok } from './Spelbok'
import { WyrMobile, WyrTv } from './Wyr'
import { Gissning, GissningsResultat, Vinnare } from './Gissning'
import { device, remember, forget, roomKey, sessionKey, sweep, savedSession } from './session'
import { Cast } from './Cast'
import { enableBell, isMuted, setMuted } from './sound'
import { Charades } from './Charades'
import { useCallback, useEffect, useState } from 'react'
import { sceneFor } from './scenes'
import { alvFor } from './alvar'
import { Overgang } from './Overgang'
import { createRoot } from 'react-dom/client'
import { QRCodeSVG } from 'qrcode.react'
import { io, type Socket } from 'socket.io-client'
import type { ClientEvents, ElfProfile, GameView, Phase, ServerEvents } from '@tomteland/shared'
import { keepAwake } from './awake'
import './style.css'
import './mobile.css'
import { Profiles, PlayerBar } from './Profiles'

const endpoint = import.meta.env.VITE_SOCKET_URL ||
  (location.origin === 'http://127.0.0.1:4173' ? 'http://127.0.0.1:3000' : undefined)
const hostId = new URLSearchParams(location.search).get('tv')
const tv = location.pathname === '/' && !!hostId && /^[a-f0-9]{36}$/.test(hostId)
const home = location.pathname === '/' && !tv
const manual = home || /^\/join\/?$/.test(location.pathname)
const currentRoom = () => location.pathname.match(/^\/join\/([^/]+)\/?$/)?.[1]
const host = tv ? hostId : null

function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
}

const expiredOnLoad = sweep().has(sessionKey(host, currentRoom()))

function latestGame() {
  try {
    const id = localStorage.getItem('tomteland:latest')
    if (id && JSON.parse(localStorage.getItem('tomteland:tv:' + id) ?? 'null')?.until > Date.now()) return id
  } catch {
    // Storage is optional.
  }
}

function Catalogue() {
  const latest = latestGame()
  return (
    <article className="game-card">
      <h2>Tomteland</h2>
      <p>Julmysterium · 2–4 spelare</p>
      <button onClick={() => location.assign('/?tv=' + randomId())}>Starta spel</button>
      {latest && <a href={'/?tv=' + latest}>Fortsätt spelet</a>}
    </article>
  )
}

const PHASES: Record<Phase, string> = {
  lobby: 'Väntar på spelare', intro: 'Introduktion', 'round-1': 'Runda 1', 'round-2': 'Runda 2',
  'round-3': 'Runda 3', 'round-4': 'Runda 4', 'round-5': 'Runda 5', final: 'Final'
}

function HostControls({ players }: { players: number }) {
  return (
    <div className="game">
      <button disabled={players < 2 || players > 4}
        onClick={() => { if (socket.connected) socket.emit('start') }}>Starta spelet</button>
    </div>
  )
}

// TV:ns val. Få ord, tydliga symboler och bekräftelse för det som inte går att ångra.
function HostBar({ game }: { game: GameView }) {
  const host = (action: Parameters<ClientEvents['host']>[0]) => { if (socket.connected) socket.emit('host', action) }
  const sure = (question: string, then: () => void) => { if (confirm(question)) then() }
  const [sound, setSound] = useState(!isMuted())
  // Webbläsare släpper bara fram ljud efter första tryck. Det räcker med vilket tryck som helst på TV:n.
  useEffect(() => {
    const unlock = () => enableBell()
    document.addEventListener('pointerdown', unlock, { once: true })
    document.addEventListener('keydown', unlock, { once: true })
    return () => { document.removeEventListener('pointerdown', unlock); document.removeEventListener('keydown', unlock) }
  }, [])
  return (
    <div className="host-bar" role="group" aria-label="TV:ns val">
      <button aria-pressed={sound} aria-label={sound ? 'Ljud på. Tryck för att stänga av' : 'Ljud av. Tryck för att slå på'}
        title={sound ? 'Ljud på. Tryck för att stänga av' : 'Ljud av. Tryck för att slå på'}
        onClick={() => { setMuted(sound); setSound(!sound); enableBell() }}>
        {sound ? '🔊' : '🔇'}
      </button>
      {game.phase !== 'lobby' && (game.paused
        ? <button onClick={() => host('resume')} aria-label="Fortsätt spelet" title="Fortsätt spelet">▶</button>
        : <button onClick={() => host('pause')} aria-label="Pausa spelet" title="Pausa spelet">⏸</button>)}
      {game.phase === 'intro' && !game.paused && !game.wyr && (
        <button onClick={() => host('introdone')} aria-label="Hoppa över introt" title="Hoppa över introt">⏭</button>
      )}
      {game.wyr && !game.paused && (
        <button onClick={() => sure('Hoppa över Would you rather?', () => host('skip'))} aria-label="Hoppa över Would you rather" title="Hoppa över Would you rather">⏭</button>
      )}
      {game.phase !== 'lobby' && game.minigame && !game.minigame.finished && (
        <button onClick={() => sure('Hoppa över minispelet?', () => host('skip'))} aria-label="Hoppa över minispelet" title="Hoppa över minispelet">⏭</button>
      )}
      {game.phase !== 'lobby' && <button onClick={() => sure('Börja om spelet? Poängen nollställs.', () => host('restart'))} aria-label="Börja om spelet" title="Börja om spelet">↻</button>}
      <button className="end" onClick={() => sure('Avsluta hela spelet? Det går inte att ångra.', () => { if (socket.connected) socket.emit('end') })} aria-label="Avsluta spelet" title="Avsluta spelet">⏹</button>
    </div>
  )
}

function send(event: 'done' | 'next' | 'pause' | 'resume' | 'leave') {
  if (event === 'done') enableBell()
  if (socket.connected) socket.emit(event)
}

const ROUND_TOTAL = 5

// Rundmärket i TV:ns ram. Sitter alltid uppe till vänster, även i lobbyn och finalen.
function RoundBadge({ game }: { game: GameView | undefined }) {
  const round = game?.phase.startsWith('round-') ? Number(game.phase.slice(6)) : 0
  const text = !game || game.phase === 'lobby' ? 'Väntar på spelare'
    : round ? `Runda ${round} av ${ROUND_TOTAL}` : PHASES[game.phase]
  return <div className="frame-badge" role="group" aria-label="Var i spelet">{text}</div>
}

function Game({ game, players, mySeat, profiles, introProgress, castStage, introDone }: { game: GameView, players: number, mySeat?: number, profiles: Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>[], introProgress: number, castStage: boolean, introDone: () => void }) {
  const me = game.me
  if (game.phase === 'lobby') {
    return tv ? (
      <HostControls players={players} />
    ) : (
      <>
        <p>Vänta på spelstart på TV:n.</p>
        <p>Se till att bara du ser skärmen när du öppnar ett hemligt uppdrag.</p>
      </>
    )
  }
  const playing = game.minigame && !game.minigame.finished
  const waiting = game.present ?? game.players
  const everyone = game.done >= waiting
  return (
    <div className="game">
      <h2 data-testid="phase">{PHASES[game.phase]}</h2>
      {game.phase === 'intro' && game.narrationText && !game.paused && !castStage && !game.wyr && (
        <div className="story"><Transcript text={game.narrationText} progress={introProgress} /></div>
      )}
      {game.phase === 'intro' && game.cast && !game.paused && castStage && !game.wyr && (
        <div className="story"><Cast cast={game.cast} names={game.names} profiles={profiles} onDone={introDone} /></div>
      )}
      {game.story && game.phase !== 'intro' && !game.paused && !playing && (
        <div className="story">
          {'alarm' in game.story ? <strong>{game.story.alarm}</strong> : game.story.relations.map(line => <p key={line}>{line}</p>)}
        </div>
      )}
      {me && game.phase === 'intro' && !game.paused && !game.wyr && <p>Titta på TV:n. Alven berättar.</p>}
      {game.wyr && !game.paused && (tv
        ? <WyrTv wyr={game.wyr} names={game.names} profiles={profiles} />
        : <WyrMobile key={game.wyr.question} mySeat={mySeat} wyr={game.wyr} names={game.names} profiles={profiles}
            send={(pick, guess) => { if (socket.connected) socket.emit('wyr', pick, guess) }}
            next={() => { if (socket.connected) socket.emit('wyrnext') }} />)}
      {game.paused ? (
        <div role="status">
          <p>Pausat</p>
          <p data-testid="starters">{game.starters} av {game.needed} har valt Starta</p>
          {me && <button disabled={me.started} onClick={() => send('resume')}>Starta</button>}
        </div>
      ) : (
        <>
          {game.preparation && <Preparation game={game} choose={action => {
            if (socket.connected) socket.emit(action, game.phase)
          }} />}
          {game.minigame && <Charades key={game.phase} round={game.minigame} names={game.names} profiles={profiles}
            award={winner => { if (socket.connected) socket.emit('award', game.phase, winner) }}
            protest={() => { if (socket.connected) socket.emit('protest', game.phase) }}
            vote={agree => { if (socket.connected) socket.emit('vote', game.phase, agree) }} />}
          {!playing && !game.preparation && !game.wyr && game.phase !== 'intro' && <p data-testid="ready" aria-live="polite">{game.done} av {waiting} klara</p>}
          {!playing && !game.preparation && me && game.phase !== 'final' && game.phase !== 'intro' && (
            <div className="actions">
              <button disabled={me.done} onClick={() => send('done')}>Klar</button>
              <button disabled={!everyone} onClick={() => send('next')}>Nästa</button>
            </div>
          )}
          {game.winner && <Vinnare winner={game.winner} names={game.names} />}
          {game.guessResults && <GissningsResultat results={game.guessResults} names={game.names} />}
          {me && !playing && !game.preparation && game.guess && (
            <Gissning profiles={profiles} guess={game.guess} names={game.names}
              send={(seat, item, place, motive) => { if (socket.connected) socket.emit('guess', seat, item, place, motive) }} />
          )}
          {me && !playing && game.phase !== 'intro' && currentRoom() && <Spelbok rum={roomKey(currentRoom()!)} names={game.names} profiles={profiles} />}
          {me && !game.wyr && <button onClick={() => send('pause')}>Pausa</button>}
        </>
      )}
      {me && (
        <button className="leave" onClick={() => {
          if (confirm('Vill du lämna spelet för gott? Det går inte att ångra.')) {
            send('leave')
          }
        }}>Lämna spelet</button>
      )}
    </div>
  )
}

let token = device(host) ?? randomId()
const socket: Socket<ServerEvents, ClientEvents> = io(endpoint, { autoConnect: false, auth: { token } })

function App() {
  const [entering, setEntering] = useState(manual)
  const [number, setNumber] = useState('')
  const [invite, setInvite] = useState('')
  const [profiles, setProfiles] = useState<Parameters<ServerEvents['roster']>[0]>([])
  const [peers, setPeers] = useState<Parameters<ServerEvents['peers']>[0]>([])
  const [personal, setPersonal] = useState('')
  const [state, setState] = useState<Parameters<ServerEvents['state']>[0]>()
  const [game, setGame] = useState<GameView>()
  const [rejected, setRejected] = useState(false)
  const [replaced, setReplaced] = useState(false)
  const [ended, setEnded] = useState<'left' | 'ended'>()
  const [introProgress, setIntroProgress] = useState(0)
  const [castStage, setCastStage] = useState(false)
  const introDone = useCallback(() => { if (socket.connected) socket.emit('host', 'introdone') }, [])
  // Efter alvens ord presenteras alla nissar och bybor. Först därefter går spelet vidare i mobilerna.
  useEffect(() => { if (game?.phase !== 'intro') setCastStage(false) }, [game?.phase])
  const playing = !!game && game.phase !== 'lobby' && !game.me?.left

  const [sleepy, setSleepy] = useState(false)

  useEffect(() => keepAwake(playing, setSleepy), [playing])

  // Bakgrunden byter miljö med spelets fas (web/src/scenes.ts).
  const scene = sceneFor(game?.phase)
  useEffect(() => { document.documentElement.dataset.scene = scene }, [scene])

  useEffect(() => {
    let closed = false
    const activeKey = () => sessionKey(host, currentRoom())
    let until = savedSession(activeKey())?.until
    let timeout: number | undefined
    const finish = (reason: 'left' | 'ended' = 'ended') => {
      if (closed) return
      closed = true
      window.clearTimeout(timeout)
      forget(sessionKey(host, currentRoom()))
      socket.disconnect()
      setEnded(reason)
      setState(undefined)
      setGame(undefined)
      setProfiles([])
      setPeers([])
      setInvite('')
      setNumber('')
      setPersonal('')
    }
    function check() {
      if (closed) return
      window.clearTimeout(timeout)
      const expired = sweep()
      const key = activeKey()
      const active = tv || currentRoom()
      if (active) until = savedSession(key)?.until ?? until
      if (active && (expired.has(key) || (until !== undefined && until <= Date.now()))) return finish()
      timeout = window.setTimeout(check, Math.min(60000, active && until ? until - Date.now() : 60000))
    }
    const sync = (event: StorageEvent) => {
      if (event.newValue === null && (tv || currentRoom()) && event.key === sessionKey(host, currentRoom())) finish()
    }
    window.addEventListener('storage', sync)
    const reportVisibility = () => {
      if (socket.connected) socket.emit('visibility', document.hidden)
    }
    document.addEventListener('visibilitychange', reportVisibility)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    socket.on('connect', () => {
      check()
      if (closed) return
      reportVisibility()
      setRejected(false)
      setReplaced(false)
      const roomId = currentRoom()
      if (tv) socket.emit('create')
      else if (roomId) socket.emit('join', roomId)
      else if (!manual) setRejected(true)
    })
    socket.on('room', id => setInvite(new URL('/join/' + id, location.origin).href))
    socket.on('code', setNumber)
    socket.on('joined', id => {
      history.replaceState(null, '', '/join/' + id)
      setRejected(false)
      setEntering(false)
    })
    socket.on('roster', setProfiles)
    socket.on('peers', setPeers)
    socket.on('private', setPersonal)
    socket.on('lifetime', (remaining, room) => {
      if (closed) return
      until = Date.now() + remaining
      remember(host, token, until, room)
      check()
    })
    socket.on('state', setState)
    let previous: GameView | undefined
    socket.on('game', view => {
      if (closed) return
      if (view.me?.left) return finish('left')
      // Bara gemensamma övergångar. Första synken efter anslutning är tyst.
      if (!tv && previous && !document.hidden && !view.paused && (
        (view.preparation && !previous.preparation) ||
        (view.wyr?.stage === 'placing' && view.wyr.question !== previous.wyr?.question)
      )) navigator.vibrate?.(120)
      previous = view
      setGame(view)
    })
    socket.on('missingRoom', id => { if (id === currentRoom() && savedSession(activeKey())) finish() })
    socket.on('rejected', () => setRejected(true))
    socket.on('ended', finish)
    socket.on('disconnect', reason => {
      previous = undefined
      setReplaced(reason === 'io server disconnect')
      setState(undefined)
      setGame(undefined)
      setInvite('')
      setProfiles([])
      setPeers([])
      setPersonal('')
    })
    if (expiredOnLoad && (tv || currentRoom())) finish()
    else socket.connect()
    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('pageshow', check)
      window.removeEventListener('storage', sync)
      document.removeEventListener('visibilitychange', reportVisibility)
      socket.removeAllListeners()
      socket.disconnect()
    }
  }, [])

  return (
    <main className={tv ? 'tv' : undefined} data-playing={playing}>
      {tv && !ended && <div className="frame" aria-hidden="true"><i /><i /><i /><i /></div>}
      {tv && !ended && state && <RoundBadge game={game} />}
      {tv && !ended && state && <PlayerBar profiles={profiles} answered={game?.wyr?.answered} labels={game?.wyr?.stage === 'reveal' ? ['Klar för nästa fråga', 'Väntar på att bli klar'] : undefined} />}
      {tv && !ended && state && game && <HostBar game={game} />}
      {tv && !ended && <Overgang fas={game?.phase} />}
      {tv && !ended && state && game && <Narrator clip={game.phase === 'lobby' ? undefined : game.narration} alv={alvFor(hostId ?? undefined)}
        fallbackMs={(game.narrationText?.length ?? 80) * 65}
        onProgress={game.phase === 'intro' ? setIntroProgress : undefined}
        onEnd={game.phase === 'intro' && game.narration === 'berattare-intro' ? () => game.cast ? setCastStage(true) : introDone() : undefined} />}
      <header>
        <h1>{home && entering ? 'Välj spel' : 'Tomteland'}</h1>
        <p>{home && entering ? 'Starta ett spel eller gå med i ett rum' : tv ? 'Gemensam skärm' : 'Mobil • Din privata vy'}</p>
      </header>
      <section>
        {home && entering && <Catalogue />}
        {ended ? (
          <div role="status">
            <p>{ended === 'left' ? 'Du har lämnat spelet. Din nisse finns kvar i berättelsen.' : 'Spelet är slut. Tack för att ni spelade!'}</p>
            {tv && <Narrator clip="berattare-slut" alv={alvFor(hostId ?? undefined)} />}
            <button onClick={() => location.assign('/')}>Nytt spel</button>
          </div>
        ) : replaced ? (
          <p role="status">En annan flik har tagit över. Ladda om för att återansluta här.</p>
        ) : entering ? (
          <form onSubmit={event => {
            event.preventDefault()
            const existing = device(null)
            if (existing && existing !== token) {
              token = existing
              socket.disconnect()
              socket.auth = { token }
              socket.connect()
            }
            remember(null, token, Date.now() + 60000)
            setRejected(false)
            socket.emit('joinCode', number.trim().toUpperCase())
          }}>
            <h2>Har du ett rum?</h2>
            <label htmlFor="number">Spelnummer</label>
            <input id="number" value={number} autoComplete="off" autoCapitalize="characters"
              maxLength={16} required onChange={event => setNumber(event.target.value)} />
            <button>Gå med</button>
            {rejected && <p role="alert">Det gick inte att ansluta. Kontrollera numret eller vänta en minut och försök igen.</p>}
          </form>
        ) : rejected ? (
          <p role="alert">Det gick inte att ansluta. Kontrollera att det finns plats och skanna koden på TV:n igen.</p>
        ) : !state ? (
          <p role="status">Ansluter till Tomteland …</p>
        ) : (
          <>
            <div className="panel">
              {game && <Profiles shared={tv} profiles={profiles} game={game}
                choose={face => { if (socket.connected) socket.emit('portrait', face) }}
                rename={(name, acknowledge) => { if (socket.connected) socket.emit('nickname', name, acknowledge) }}
                setPhoto={photo => { if (socket.connected) socket.emit('photo', photo) }}
                remove={tv && game.phase !== 'lobby' ? seat => { if (confirm('Ta bort nissen från spelet?') && socket.connected) socket.emit('host', 'remove', seat) } : undefined} />}
              {!playing && <>
              <dl aria-live="polite">
                <div><dt>Mobiler</dt><dd data-testid="players">{state.players}</dd></div>
                <div><dt>Klockslag</dt><dd data-testid="rings">{state.rings}</dd></div>
              </dl>
              {tv ? (
                <button onClick={() => { if (socket.connected) socket.emit('ring') }}>
                  Ring i klockan
                </button>
              ) : (
                <>
                  <h2>Din privata kod</h2>
                  <code data-testid="private">{personal}</code>
                </>
              )}
              </>}
              {game && <Game game={game} mySeat={profiles[0]?.seat} players={state.players} profiles={tv ? profiles : peers} introProgress={introProgress} castStage={castStage} introDone={introDone} />}
              {sleepy && playing && (
                <p className="hint">Skärmen kan släckas på den här enheten. Stäng av automatiskt skärmlås i inställningarna medan ni spelar.</p>
              )}
            </div>
          </>
        )}
      </section>
    {tv && invite && state && !ended && !replaced && !entering && !rejected && (!game || game.phase === 'lobby') && (
      <div className="invite">
        <h2>Skanna med mobilen</h2>
        <QRCodeSVG value={invite} size={256} marginSize={4}
          fgColor="#142c50" title="QR-kod för att gå med" />
        <p>Spelnummer</p>
        <strong className="number" data-testid="number">{number}</strong>
        <p>{location.host}</p>
        <a href={invite} target="_blank" rel="noopener noreferrer">Gå med</a>
      </div>
    )}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
