import { useStorText } from './useStorText'
import { HostBar, HostControls, SoundButton } from './HostControls'
import { TvKontroll } from './TvKontroll'
import { MenyMobil, MenyTv } from './Meny'
import { Icon } from './Icon'
import { Preparation } from './Preparation'
import { Wait } from './Wait'
import { GissaTidenMobil, GissaTidenTv } from './GissaTiden'
import { SorteringskampenMobil, SorteringskampenTv } from './Sorteringskampen'
import { ReaktionMobil, ReaktionTv } from './Reaktionsfoto'
import { ReadyButton } from './ReadyCall'
import { Resultat } from './Resultat'
import { SakerPaDetMobil, SakerPaDetTv } from './SakerPaDet'
import { BokstavsgrotenMobil, BokstavsgrotenTv } from './Bokstavsgroten'
import { SkridskoMobil, SkridskoProva, SkridskoTv } from './skridsko/Skridsko'
import { Julmusik } from './JulmusikTv'
import { LoppMobil, LoppProva, LoppTv } from './lopp/Lopp'
import { Narrator, NarrationCaption, SLUTORD, TittaPaTv } from './Narrator'
import { Skamtrad } from './Skamtrad'
import { ParcelMobile, ParcelTv } from './Parcel'
import { Hackar } from './Hackar'
import { berattarlogg } from './berattarlogg'
import { AnonymousCall } from './AnonymousCall'
import { BoughtCall, CallShop } from './BoughtCall'
import { Spelbok } from './Spelbok'
import { GissningarKnapp } from './GissningarKnapp'
import { iMarginalen } from './marginal'
import { InfoKnapp, InfoRuta, stegId } from './Info'
import { gissaLage } from './gissalage'
import { GissningsRegler } from './GissningsRegler'
import { WyrMobile, WyrTv } from './Wyr'
import { DrawingMobile, DrawingTv } from './Drawing'
import { Gissning, GissningsResultat, Lika, Vinnare } from './Gissning'
import { Avslojande } from './Avslojande'
import { FinalClock, Slutgissning, Slutgissningar } from './Slutgissning'
import { keepPhoto, savedPhoto, device, remember, forget, roomKey, sessionKey, sweep, savedSession, hasRoom } from './session'
import { Fordelar, FordelSvar, usable } from './Fordelar'
import { PekaUtMobil, PekaUtTv, Slippa } from './PekaUt'
import { Misstankt } from './Misstankt'
import { Uppdrag } from './Uppdrag'
import { AuktionMobil, AuktionTv } from './Auktion'
import { enableBell } from './sound'
import { Charades } from './Charades'
import { useCallback, useEffect, useState } from 'react'
import { visningsnamn } from './namn'
import { minispelvy } from './minispelvy'
import { placeNames, sceneAt } from './scenes'
import { Plats } from './Resultattabell'
import { alvFor, alvar } from './alvar'
import { createRoot } from 'react-dom/client'
import { QRCodeSVG } from 'qrcode.react'
import { io, type Socket } from 'socket.io-client'
import type { ClientEvents, ElfProfile, GameView, Phase, ServerEvents } from '@tomteland/shared'
import { keepAwake } from './awake'
import './style.css'
import './mobile.css'
import './minispel-ram.css'
import './helskarm.css'
import { Profiles, PlayerBar } from './Profiles'
import { TittaLank, watchLink } from './TittaLank'
import { devBridge } from './devBridge'

const localWeb = `http://127.0.0.1:${import.meta.env.VITE_TEST_WEB_PORT ?? '4173'}`
const localApi = `http://127.0.0.1:${import.meta.env.VITE_TEST_API_PORT ?? '3000'}`
const endpoint = import.meta.env.VITE_SOCKET_URL || (location.origin === localWeb ? localApi : undefined)
const hostId = new URLSearchParams(location.search).get('tv')
// Tittarlänken (#994): TV:ns vy på distans. Den styr ingenting och sparar ingenting.
const viewId = location.pathname.match(/^\/titta\/([0-9a-f-]{36})\/?$/i)?.[1]
const viewer = !!viewId
const viewerAlv = alvar[Number(new URLSearchParams(location.search).get('alv'))] ?? alvar[0]
const tv = viewer || (location.pathname === '/' && !!hostId && /^[a-f0-9]{36}$/.test(hostId))
const home = location.pathname === '/' && !tv
const manual = home || /^\/join\/?$/.test(location.pathname)
const currentRoom = () => location.pathname.match(/^\/join\/([^/]+)\/?$/)?.[1]
const host = tv && !viewer ? hostId : null

// Klockan är ett felsökningsverktyg för anslutningen och visas bara med ?klocka i adressen.
if (new URLSearchParams(location.search).has('klocka')) sessionStorage.setItem('klocka', '1')
const bell = sessionStorage.getItem('klocka') === '1'

function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
}

const expiredOnLoad = sweep().has(sessionKey(host, currentRoom())) && !viewer

function latestGame() {
  try {
    const id = localStorage.getItem('tomteland:latest')
    if (id && JSON.parse(localStorage.getItem('tomteland:tv:' + id) ?? 'null')?.until > Date.now()) return id
  } catch {
    // Storage is optional.
  }
}

function Catalogue({ room }: { room?: string }) {
  const latest = latestGame()
  const start = () => {
    // #1001: en mobil som är med i ett rum ska inte bli TV av ett enda tryck.
    if ((!room && !hasRoom()) || confirm('Göra den här enheten till TV för ett nytt spel?')) location.assign('/?tv=' + randomId())
  }
  const [how, setHow] = useState(false)
  return (
    <article className="game-card">
      <h1>Tomteland</h1>
      <div className="start-actions">
        {room && <a className="nasta tillbaka" href={'/join/' + room}>Tillbaka till spelet</a>}
        <button className={room ? undefined : 'nasta'} onClick={start}>Starta spel</button>
        <button className="how" aria-expanded={how} onClick={() => setHow(!how)}>Så spelar ni</button>
      </div>
      {how
        ? <ul className="how-steps"><li>Titta tillsammans</li><li>Spela hemligt</li><li>Lös mysteriet</li></ul>
        : <p>2–30 spelare · en TV · en mobil var</p>}
      {latest && <a href={'/?tv=' + latest}>Fortsätt spelet</a>}
    </article>
  )
}

const PHASES: Record<Phase, string> = {
  lobby: 'Väntar på spelare', intro: 'Introduktion', 'round-2': 'Runda 2', 'round-3': 'Runda 3',
  'round-4': 'Runda 4', 'round-5': 'Runda 5', 'round-6': 'Runda 6', 'round-7': 'Runda 7', 'round-8': 'Runda 8',
  'round-9': 'Runda 9', 'round-10': 'Runda 10', final: 'Final'
}

function send(event: 'done' | 'next' | 'pause' | 'resume' | 'leave') {
  if (event === 'done') enableBell()
  if (socket.connected) socket.emit(event)
}

const ROUND_TOTAL = 10

// Rundmärket i TV:ns ram. Sitter alltid uppe till vänster, även i lobbyn och finalen.
// Under spelet: tio prickar, en per plats, och en stjärna för finalen. Ingen synlig text (#563).
function RoundBadge({ game }: { game: GameView | undefined }) {
  // Would you rather är minispel 1.
  const round = game?.wyr ? 1 : game?.phase.startsWith('round-') ? Number(game.phase.slice(6)) : 0
  // Bara minispel (#816) har inga platser att räkna.
  const mini = !!game && game.phase !== 'lobby' && game.mode === 'mini'
  if (!game || mini || game.phase === 'lobby' || (!round && game.phase !== 'final')) {
    const text = !game || game.phase === 'lobby' ? 'Väntar på spelare' : mini ? 'Bara minispel' : PHASES[game.phase]
    return <div className="frame-badge" role="group" aria-label="Var i spelet">{text}</div>
  }
  const final = game.phase === 'final'
  const name = final ? 'Final' : `Plats ${round} av ${ROUND_TOTAL}`
  return (
    <div className="frame-badge frame-prickar" role="group" aria-label={name}>
      {Array.from({ length: ROUND_TOTAL }, (_, i) => {
        const plats = i + 1
        const state = final || plats < round ? 'besokt' : plats === round ? 'nu' : 'kommande'
        return <span key={plats} className="prick" data-state={state} aria-hidden="true" />
      })}
      <svg className="stjarna" data-state={final ? 'final' : 'kommande'} viewBox="0 0 24 24" aria-hidden="true">
        <polygon points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6" />
      </svg>
    </div>
  )
}

// Vad skärmen har just nu: ett pågående minispel, eller ett steg där alla trycker Klar.
function lage(game: GameView) {
  const timing = (!!game.timing && game.timing.stage !== 'done') || (!!game.sorting && game.sorting.stage !== 'done')
  const reaction = !!game.reaction && game.reaction.stage !== 'done'
  const betting = !!game.bet && game.bet.stage !== 'done'
  const letters = !!game.letters && !game.letters.finished
  const parcel = !!game.parcel && game.parcel.stage !== 'done'
  // Rita-gissa är ett pågående spel, så det får samma layout som andra minispel. Med resultatet är matchen slut.
  const drawing = !!game.drawing && !game.drawing.match?.payouts
  const skating = !!game.skating && game.skating.stage !== 'done'
  const race = !!game.race && game.race.stage !== 'done'
  const playing = timing || reaction || betting || letters || skating || race || parcel || (game.minigame && !game.minigame.finished) || drawing
  // Under budgivningen finns inga Klar- eller Nästa-knappar. Buden avgörs av alla som bjuder eller avstår (#491).
  const bidding = !!game.auction && !game.auction.resolved
  // Finalen är bedömd utan rätt svar: alla trycker Klar och Nästa, och ett minispel till spelas (#312).
  const again = !!game.final?.closed && !game.winner && !game.final.tiebreak
  const klar = game.phase !== 'lobby' && game.phase !== 'intro' && !playing && !game.menu && !game.preparation && !game.wait && !game.wyr && !drawing && (!game.final || again) && !game.winner && !bidding
  return { playing, drawing, skating, race, betting, letters, parcel, reaction, timing, bidding, again, klar }
}

function Game({ game, players, mySeat, child, profiles, liveStrokes }: { child?: boolean, liveStrokes?: Record<number, NonNullable<GameView['drawing']>['strokes'][number]>, game: GameView, players: number, mySeat?: number, profiles: Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo' | 'playerName'>[] }) {
  const me = game.me
  // Spelarnas förnamn i stället för nissenamnen (#1134). Mysteriets vyer behåller nissenamnen (game.names),
  // eftersom ledtrådar och berättartexter nämner dem.
  const namn = visningsnamn(game.names, profiles)
  // Minispelens instruktioner och resultat förstoras på TV:n så att de fyller skärmen (#993).
  const stor = useStorText(tv && !!(game.preparation || game.wyr || game.drawing || game.timing || game.sorting || game.reaction || game.bet || game.letters || game.race?.stage === 'done' || game.parcel?.stage === 'done' || game.skating?.stage === 'done' || game.minigame || game.result))
  // Would you rather går vidare så fort alla är klara, så där kommer poängen tidigare.
  const [vy, setVy] = useState<'spelbok' | 'gissning' | 'info'>()
  // Svaret från en fördel (#497) visas ensamt tills man stänger det. `nr` är nytt för varje användning.
  const [seen, setSeen] = useState<number>()
  const answer = !tv && game.answer?.nr !== seen ? game.answer : undefined
  // Hur man kan slippa (#494). ”Jag gör uppgiften” stänger rutan, tills valet ändras.
  const escapeKey = game.phase + JSON.stringify(game.escape)
  const [stayed, setStayed] = useState<string>()
  const escape = !tv && !game.paused && stayed !== escapeKey ? game.escape : undefined
  const slippa = escape && <Slippa key={escapeKey} escape={escape} choices={escape.choices.map(seat => {
      const elf = profiles.find(p => p.seat === seat)
      return { seat, name: namn?.[seat - 1] ?? 'Nisse ' + seat, id: elf?.id, face: elf?.face, photo: elf?.photo }
    })}
    pass={target => { if (!socket.connected || !escape.pass) return; if (target === undefined) socket.emit('use', escape.pass); else socket.emit('use', escape.pass, target) }}
    pay={() => { if (socket.connected) socket.emit('payfree') }} stay={() => setStayed(escapeKey)} />
  const vaxla = (ny: 'spelbok' | 'gissning' | 'info') => setVy(vy === ny ? undefined : ny)
  // Den gröna kanten släcks när spelaren har öppnat gissningen, också efter omladdning.
  const room = currentRoom()
  const seddNyckel = room && 'tomteland:gissa-sedd:' + roomKey(room)
  const [oppnad, setOppnad] = useState(false)
  const sedd = oppnad || !!(seddNyckel && localStorage.getItem(seddNyckel))
  // Informationssymbolen finns på mobilen i alla faser, uppe till vänster (#445).
  const info = <InfoKnapp expanded={vy === 'info'} onClick={() => vaxla('info')} />
  const infoRuta = vy === 'info' && iMarginalen(<InfoRuta steg={stegId(game)} close={() => setVy(undefined)}
    berattat={room ? berattarlogg(localStorage, roomKey(room)).las().at(-1) : undefined} />)
  if (game.phase === 'lobby') {
    if (viewer) return null
    return tv ? (
      <HostControls players={players} mode={game.mode}
        start={(mode, story) => { if (socket.connected) socket.emit('start', undefined, mode === 'mini' ? mode : undefined, story) }} />
    ) : (
      <>
        <TittaPaTv />
        {iMarginalen(<div className="egna-saker">{info}</div>)}
        {infoRuta}
      </>
    )
  }
  const { playing, drawing, skating, race, betting, letters, parcel, reaction, timing, bidding, again } = lage(game)
  const waiting = game.present ?? game.players
  const everyone = game.done >= waiting
  // Utfallet, resultatlistan och vad som har hänt är en skärm i taget: alla trycker Klar (#760, #946).
  const steg = !!game.summary || !!game.news
  const mini = game.mode === 'mini'
  return (
    // #834: alla minispel ligger i samma ram, som fyller ytan mellan navbarna.
    <Plats.Provider value={mini ? undefined : placeNames[sceneAt(game.phase, !!game.auction, false, game.place)]}>
    <div ref={stor.ref} data-stor={stor.active || undefined} className={playing ? 'game minispel-ram' : 'game'}>
      {/* TV-kontrollen (#1213): mobilen som har fått den styr skärmen härifrån. */}
      {!tv && game.remote && <HostBar remote game={game} end={() => {}}
        host={(action, step) => { if (socket.connected) socket.emit('host', action, step) }} />}
      <h2 data-testid="phase">{mini ? 'Minispel' : game.extra && game.phase !== 'final' ? 'Extra minispel' : PHASES[game.phase]}</h2>
      {/* Den som visar charaden och den som väljer bildkort behöver sin mobil, och under paus ska man trycka på Starta. Där står inget. */}
      {me && !tv && game.narrating && !game.paused && !game.hack && !skating && !race && !letters && !parcel && game.phase !== 'intro' && !game.bet?.mine && !(game.minigame && !game.minigame.finished && (game.minigame.actor === mySeat || game.minigame.cards)) && <TittaPaTv />}
      {game.story && !game.paused && !playing && !game.drawing && (
        <div className="story">
          <strong>{game.story.alarm}</strong>
        </div>
      )}
      {me && game.phase === 'intro' && !game.paused && !game.wyr && !game.preparation && <p role="status">Titta på TV:n. Alven berättar.</p>}
      {game.wyr && !game.paused && (tv
        ? <WyrTv wyr={game.wyr} names={namn} profiles={profiles} />
        : <WyrMobile key={game.wyr.question} mySeat={mySeat} wyr={game.wyr} names={namn} profiles={profiles}
            send={(pick, guess) => { if (socket.connected) socket.emit('wyr', pick, guess) }}
            next={() => { if (socket.connected) socket.emit('wyrnext') }} />)}
      {game.drawing && (tv
        ? <DrawingTv drawing={game.drawing} names={namn} profiles={profiles} paused={game.paused} lives={liveStrokes} />
        : <DrawingMobile paused={game.paused} drawing={game.drawing} child={child}
            ready={() => { if (socket.connected) socket.emit('drawready') }}
            send={stroke => { if (socket.connected) socket.emit('stroke', stroke) }}
            guess={card => { if (socket.connected) socket.emit('drawguess', card) }}
            skip={nr => { if (socket.connected) socket.emit('drawskip', nr) }}
            sendLive={stroke => { if (socket.connected) socket.volatile.emit('strokeLive', stroke) }}
            undo={nr => { if (socket.connected) socket.emit('drawundo', nr) }}
            clear={nr => { if (socket.connected) socket.emit('drawclear', nr) }} />)}
      {game.paused ? (
        <div role="status">
          <p>Pausat</p>
          <p data-testid="starters">{game.starters} av {game.needed} har valt Starta</p>
          {me && <button className="nasta" disabled={me.started} onClick={() => send('resume')}>Starta</button>}
        </div>
      ) : (
        <>
          {game.pointing && (tv
            ? <PekaUtTv pointing={game.pointing} names={namn ?? []} />
            : <PekaUtMobil pointing={game.pointing} choose={seat => { if (socket.connected) socket.emit('point', seat) }}
                choices={(game.pointing.choices ?? []).map(seat => {
                  const elf = profiles.find(p => p.seat === seat)
                  return { seat, name: namn?.[seat - 1] ?? 'Nisse ' + seat, id: elf?.id, face: elf?.face, photo: elf?.photo }
                })} />)}
          {!!escape?.choices.length && slippa}
          {answer && <FordelSvar answer={answer} names={namn} close={() => setSeen(answer.nr)} />}
          {/* Den som väljer vem som pekas ut har bara det att göra. */}
          {game.preparation && !answer && !escape?.choices.length && !drawing && !game.pointing?.choices && <Preparation game={{ ...game, names: namn }} choose={action => {
            if (socket.connected) socket.emit(action, game.phase)
          }} host={viewer ? undefined : (action, seat) => { if (socket.connected) socket.emit('host', action, seat) }} />}
          {game.menu && (tv
            ? <MenyTv games={game.menu} pick={viewer ? undefined : id => { if (socket.connected) socket.emit('pick', id) }} />
            : <MenyMobil />)}
          {game.hack && !game.summary && <Hackar name={namn?.[game.hack.seat - 1] ?? 'Nisse ' + game.hack.seat} />}
          {game.wait && !drawing && <Wait wait={game.wait} />}
          {game.auction && (tv
            ? <AuktionTv auction={game.auction} names={namn ?? []} />
            : !game.auction.resolved && <AuktionMobil key={'auktion-' + game.phase} auction={game.auction} heard={!game.narrating}
                send={(kind, amount) => { if (socket.connected) socket.emit('bid', kind, amount) }}
                pass={() => { if (socket.connected) socket.emit('pass') }}
                raise={amount => { if (socket.connected) socket.emit('raise', amount) }} />)}
          {!drawing && game.call && <CallShop call={game.call} profiles={profiles} auktion={bidding}
            buy={villager => { if (socket.connected) socket.emit('call', villager) }}
            buyMission={() => { if (socket.connected) socket.emit('buyMission') }} />}
          {!drawing && game.call?.active && <BoughtCall key={game.call.active.villager} call={game.call.active}
            portrait={profiles.find(p => p.id === game.call!.active!.villager)}
            onHangUp={() => { if (socket.connected) socket.emit('hangup') }} />}
          {me && !playing && !steg && game.phase === 'round-5' && game.wait && <GissningsRegler />}
          {game.timing && (tv
            ? <GissaTidenTv timing={game.timing} names={namn} profiles={profiles} />
            : <GissaTidenMobil timing={game.timing} begin={() => { if (socket.connected) socket.emit('begin') }} stop={() => { if (socket.connected) socket.emit('stop') }} redo={() => { if (socket.connected) socket.emit('redo') }} />)}
          {game.sorting && (tv
            ? <SorteringskampenTv sorting={game.sorting} names={namn} profiles={profiles}
                stop={viewer ? undefined : seat => { if (confirm('Stoppa tiden för ' + (namn?.[seat - 1] ?? 'Nisse ' + seat) + '?') && socket.connected) socket.emit('host', 'stop', seat) }}
                arrange={viewer ? undefined : { size: count => { if (socket.connected) socket.emit('host', 'sortsize', count) }, move: (seat, to) => { if (socket.connected) socket.emit('host', 'sortmove', seat, to) } }}
                redo={viewer ? undefined : (seat, to) => { if (socket.connected) socket.emit('host', 'sortredo', seat, to) }} />
            : <SorteringskampenMobil sorting={game.sorting} begin={() => { if (socket.connected) socket.emit('begin') }} stop={() => { if (socket.connected) socket.emit('stop') }} />)}
          {game.reaction && (tv || reaction) && (tv
            ? <ReaktionTv reaction={game.reaction} names={namn} profiles={profiles}
                fetchPhotos={() => socket.connected ? socket.timeout(3000).emitWithAck('reactionPhotos') : Promise.resolve([])} />
            : <ReaktionMobil key={game.reaction.phrase} reaction={game.reaction} names={namn}
                vote={seat => { if (socket.connected) socket.emit('reactionvote', seat) }}
                send={photo => socket.connected ? socket.timeout(5000).emitWithAck('reactionPhoto', photo).catch(() => false) : Promise.resolve(false)} />)}
          {game.bet && (tv || betting) && (tv
            ? <SakerPaDetTv bet={game.bet} names={namn} profiles={profiles} />
            : <SakerPaDetMobil key={`${game.phase}-${game.bet.actor}`} bet={game.bet} names={namn}
                begin={() => { enableBell(); if (socket.connected) socket.emit('begin') }}
                stop={() => { if (socket.connected) socket.emit('stop') }}
                missed={() => { if (socket.connected) socket.emit('missed') }}
                wager={(pick, amount) => { if (socket.connected) socket.emit('wager', pick, amount) }}
                vote={cleared => { if (socket.connected) socket.emit('vote', game.phase, cleared) }} />)}
          {game.parcel && (tv
            ? <ParcelTv parcel={game.parcel} names={namn} profiles={profiles} paused={game.paused} />
            : !game.paused && <ParcelMobile parcel={game.parcel} pass={() => { if (socket.connected) socket.emit('parcelPass') }} />)}
          {game.letters && (tv
            ? <BokstavsgrotenTv letters={game.letters} names={namn} profiles={profiles} />
            : <BokstavsgrotenMobil child={child} letters={game.letters}
                move={(from, to) => { if (socket.connected) socket.emit('lettersMove', from, to, game.letters!.me!.tiles.join('')) }}
                skip={() => { if (socket.connected) socket.emit('lettersSkip') }} />)}
          {game.skating && (tv
            // Under den gemensamma uppställningen (#1159) visar TV:n vilka som är klara.
            ? !game.preparation && <SkridskoTv skating={game.skating} names={namn} profiles={profiles} />
            : (skating && <SkridskoMobil skating={game.skating} paused={!!game.paused}
                send={move => { if (socket.connected) socket.volatile.emit('skate', move) }}
                waiting={game.preparation && game.me && game.preparation.ready
                  ? { votes: game.preparation.votes, needed: game.needed, voted: game.preparation.voted, start: () => { if (socket.connected) socket.emit('override', game.phase) } } : undefined}
                ready={game.preparation && game.me && !game.preparation.ready
                  ? () => { if (socket.connected) socket.emit('ready', game.phase) } : undefined} />))}
          {game.race && (tv
            ? !game.preparation && <LoppTv race={game.race} names={namn} profiles={profiles} />
            : (race && <LoppMobil race={game.race} paused={!!game.paused}
                send={(side, trouble, full) => { if (socket.connected) socket.emit('lean', side, trouble, full) }}
                // Gröna steg i kameran räcker som Redo (#1143).
                waiting={game.preparation && game.me && game.preparation.ready
                  ? { votes: game.preparation.votes, needed: game.needed, voted: game.preparation.voted, start: () => { if (socket.connected) socket.emit('override', game.phase) } } : undefined}
                ready={game.preparation && game.me && !game.preparation.ready
                  ? () => { if (socket.connected) socket.emit('ready', game.phase) } : undefined} />))}
          {game.minigame && <Charades key={`${game.phase}-${game.minigame.turn ?? 0}`} round={game.minigame} tv={tv} names={game.names} profiles={profiles} child={child}
            guess={card => { if (socket.connected) socket.emit('charadeguess', game.phase, card) }} />}
          {escape && !escape.choices.length && slippa}
              {game.result && <Resultat tv={tv} seat={mySeat} result={game.result} names={namn} profiles={profiles} />}
          {!playing && !(game.hack && !game.summary) && !game.menu && !game.preparation && !game.wait && !drawing && !bidding && me && (game.phase !== 'final' || again) && game.phase !== 'intro' && (
            // Efter Klar hänvisar mobilen till TV:n, där det syns vilka som är klara (#1020).
            me.done && (steg || !everyone) ? (
              // Utfallet och resultatet hänvisar redan till TV:n; där räcker en bock.
              game.result || game.summary ? <p role="status">✓ Klar</p> : <TittaPaTv />
            ) :
            <div className="actions">
              {steg ? <ReadyButton text="Klar" disabled={me.done} onClick={() => send('done')} />
                : <button className="nasta" disabled={me.done} onClick={() => send('done')}>Klar</button>}
              {/* Därifrån går spelet vidare av sig självt när alla har tryckt Klar. */}
              {!steg && <button className="nasta" disabled={!everyone} onClick={() => send('next')}>Nästa</button>}
            </div>
          )}
          {game.final && !game.final.closed && tv && game.final.clock && <FinalClock clock={game.final.clock} paused={game.paused} />}
          {game.final && !game.final.closed && tv && <Slutgissningar final={game.final} names={game.names} />}
          {game.final?.closed && <p role="status">Gissningarna är bedömda</p>}
          {again && <p role="status">Ingen löste mysteriet. Nu spelar vi ett minispel till.</p>}
          {game.final?.price && !game.final.closed && tv && <p role="status">En ny gissning kostar {game.final.price} tomtepengar.</p>}
          {game.final?.me && !game.final.closed && <Slutgissning profiles={profiles} me={game.final.me} nissar={game.nissar}
            price={game.final.price}
            discussion={game.final.clock?.stage === 'discussion'}
            send={guesses => { if (socket.connected) socket.emit('seal', guesses) }} />}
          {tv && game.winner && game.reveal
            ? <Avslojande winner={game.winner} reveal={game.reveal} names={game.names} nissar={game.nissar} profiles={profiles} />
            : game.winner && <Vinnare winner={game.winner} names={namn} />}
          {game.final?.tiebreak && <Lika tied={game.final.tiebreak} names={namn} />}
          {game.guessResults && <GissningsResultat results={game.guessResults} names={game.names} />}
          {me && game.guess && (
            <Gissning profiles={profiles} guess={game.guess} nissar={game.nissar}
              open={vy === 'gissning'} close={() => setVy(undefined)}
              send={(seat, item, place, motive) => { if (socket.connected) socket.emit('guess', seat, item, place, motive) }} />
          )}
        </>
      )}
      {/* Marginalen är densamma hela spelet, även under minispel och paus (#441). */}
      {/* Bara minispel har inget mysterium att anteckna eller gissa i (#816). */}
      {me && !mini && currentRoom() && <Spelbok rum={roomKey(currentRoom()!)} nissar={game.nissar} profiles={profiles} choices={game.choices} framkommet={game.framkommet} nisseFramkommet={game.nisseFramkommet} alarm={game.alarm} clues={game.clues} barn={child}
        oppen={vy === 'spelbok'} vaxla={() => vaxla('spelbok')} />}
      {/* Spelarens egna saker ligger uppe till vänster (ägaren 2026-12-24, #441). */}
      {me && iMarginalen(
        <div className="egna-saker">
          {!mini && <GissningarKnapp {...gissaLage(game, sedd)} expanded={vy === 'gissning'} onOpen={() => {
            // I finalen finns slutgissningen redan på skärmen.
            if (game.final) return document.querySelector<HTMLButtonElement>('.gissning-knapp')?.focus()
            if (seddNyckel) localStorage.setItem(seddNyckel, '1')
            setOppnad(true)
            vaxla('gissning')
          }} />}
          {info}
          {game.accuse && <Misstankt key={'misstankt-' + game.phase} accuse={game.accuse}
            choices={profiles.filter(p => p.seat !== mySeat).sort((a, b) => a.seat - b.seat).map(p => {
              const nisse = game.names?.[p.seat - 1] ?? 'Nisse ' + p.seat
              return { seat: p.seat, name: p.playerName ? p.playerName + ' · ' + nisse : nisse, id: p.id, face: p.face, photo: p.photo }
            })}
            send={seat => { if (socket.connected) socket.emit('accuse', seat) }} />}
        </div>
      )}
      {me && infoRuta}
      {/* Det som rör hela spelet: små symboler uppe till höger (#289). */}
      {me && iMarginalen(
        <div className="game-tools">
          {!game.paused && !game.wyr && !(game.hack && !game.preparation) && !timing && !reaction && !letters && !skating && !race && !parcel && (
            <button onClick={() => send('pause')} aria-label="Pausa" title="Pausa"><Icon name="pause" /></button>
          )}
          <button className="leave" aria-label="Lämna spelet" title="Lämna spelet" onClick={() => {
            if (confirm('Vill du lämna spelet för gott? Det går inte att ångra.')) send('leave')
          }}><Icon name="leave" /></button>
        </div>
      )}
    </div>
    </Plats.Provider>
  )
}

let token = device(host) ?? randomId()
const socket: Socket<ServerEvents, ClientEvents> = io(endpoint, { autoConnect: false,
  // Webbläsartesterna ber om julcharader på alla minispelsplatser, så att de går likadant varje gång.
  auth: { token, ...document.cookie.includes('tomteland-bara-charader=1') && { baraCharader: true } } })

function App() {
  const [entering, setEntering] = useState(manual)
  const [number, setNumber] = useState('')
  const [invite, setInvite] = useState('')
  const [profiles, setProfiles] = useState<Parameters<ServerEvents['roster']>[0]>([])
  const [peers, setPeers] = useState<Parameters<ServerEvents['peers']>[0]>([])
  const [photo, setPhoto] = useState(() => !tv && currentRoom() ? savedPhoto(currentRoom()!) : undefined)
  const changePhoto = useCallback((value: string | null) => {
    if (currentRoom()) keepPhoto(currentRoom()!, value)
    setPhoto(value ?? undefined)
    if (socket.connected) socket.emit('photo', value)
  }, [])
  // Allas bilder från servern. Den egna på den egna telefonen syns direkt, utan att vänta på servern.
  const [photos, setPhotos] = useState<Record<number, string>>({})
  const ownSeat = tv ? undefined : profiles[0]?.seat
  const withPhoto = <T extends { seat: number }>(list: T[]): (T & { photo?: string })[] => list.map(p => {
    const picture = p.seat === ownSeat && photo || photos[p.seat]
    return picture ? { ...p, photo: picture } : p
  })
  const [personal, setPersonal] = useState('')
  const [state, setState] = useState<Parameters<ServerEvents['state']>[0]>()
  const [game, setGame] = useState<GameView>()
  // Det pågående strecket i Rita-gissa, bara på TV:n. Nästa vy av spelet ersätter det.
  const [liveStrokes, setLiveStrokes] = useState<Record<number, NonNullable<GameView['drawing']>['strokes'][number]>>({})
  const [rejected, setRejected] = useState(false)
  const [replaced, setReplaced] = useState(false)
  const [ended, setEnded] = useState<'left' | 'ended'>()
  const [narrationProgress, setNarrationProgress] = useState(0)
  // Skämtet som hoppades över, för att något annat talade.
  const [skipped, setSkipped] = useState<string>()
  const [near, setNear] = useState<[string, string]>()
  // Mobilerna sparar varje replik i detektivboken. TV:n skriver ut den och har ingen egen logg.
  useEffect(() => {
    const rum = currentRoom()
    if (!tv && game?.narrationText && rum) berattarlogg(localStorage, roomKey(rum)).lagg(game.narrationText)
  }, [game?.narrationText])
  useEffect(() => {
    const rum = currentRoom()
    if (!tv && game?.skamt && rum) berattarlogg(localStorage, roomKey(rum)).lagg(game.skamt.text)
  }, [game?.skamt?.text])
  const playing = !!game && game.phase !== 'lobby' && !game.me?.left

  const [sleepy, setSleepy] = useState(false)
  const [myRoom, setMyRoom] = useState<string>()

  // Mobilen håller skärmen tänd redan från QR-skanningen, även i lobbyn och vid en tillfällig frånkoppling (#1001).
  const inRoom = !tv && !!currentRoom() && !ended && !rejected
  useEffect(() => keepAwake(playing || inRoom, setSleepy), [playing, inRoom])

  // Bakgrunden byter miljö med spelets fas (web/src/scenes.ts).
  // Bara minispel har inga platser att resa mellan (#816).
  const place = game?.mode === 'mini' && game.phase !== 'lobby' ? 'mini' : game?.phase
  const scene = sceneAt(place, !!game?.auction, !!game?.wait?.after, game?.place)
  // Medan larmet visas är händelsens bild bakgrunden (#1122).
  const lost = tv && game?.winner ? game.reveal?.event : undefined
  // Löst mysterium visar slutbilden (#1136).
  const bild = lost ? 'lost-' + lost : game?.handelse && !game.paused ? 'handelse-' + game.handelse : scene
  useEffect(() => { document.documentElement.dataset.scene = bild }, [bild])

  useEffect(() => {
    let closed = false
    const activeKey = () => sessionKey(host, currentRoom())
    let until = savedSession(activeKey())?.until
    let timeout: number | undefined
    const finish = (reason: 'left' | 'ended' = 'ended') => {
      if (closed) return
      closed = true
      window.clearTimeout(timeout)
      if (!viewer) forget(sessionKey(host, currentRoom()))
      socket.disconnect()
      setEnded(reason)
      setState(undefined)
      setGame(undefined)
      setProfiles([])
      setPeers([])
      setPhotos({})
      setInvite('')
      setNumber('')
      setPersonal('')
    }
    function check() {
      if (closed) return
      window.clearTimeout(timeout)
      const expired = sweep()
      const key = activeKey()
      const active = !viewer && (tv || currentRoom())
      if (active) until = savedSession(key)?.until ?? until
      if (active && (expired.has(key) || (until !== undefined && until <= Date.now()))) return finish()
      timeout = window.setTimeout(check, Math.min(60000, active && until ? until - Date.now() : 60000))
    }
    const sync = (event: StorageEvent) => {
      if (!viewer && event.newValue === null && (tv || currentRoom()) && event.key === sessionKey(host, currentRoom())) finish()
    }
    window.addEventListener('storage', sync)
    const reportVisibility = () => {
      if (socket.connected) socket.emit('visibility', document.hidden)
    }
    document.addEventListener('visibilitychange', reportVisibility)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    // Servern håller bilderna bara i minnet, så telefonen skickar sin igen varje gång.
    const sendPhoto = (room: string) => {
      const saved = savedPhoto(room)
      if (saved) socket.emit('photo', saved)
    }
    socket.on('connect', () => {
      check()
      if (closed) return
      reportVisibility()
      setRejected(false)
      setReplaced(false)
      const roomId = currentRoom()
      if (viewId) socket.emit('watch', viewId)
      else if (tv) socket.emit('create')
      else if (roomId) {
        socket.emit('join', roomId)
        sendPhoto(roomId)
      }
      else if (home) socket.emit('myRoom')
      else if (!manual) setRejected(true)
    })
    if (import.meta.env.DEV && tv && !viewer) socket.on('room', id => devBridge(id, socket))
    socket.on('room', id => setInvite(new URL('/join/' + id, location.origin).href))
    socket.on('code', setNumber)
    socket.on('joined', id => {
      history.replaceState(null, '', '/join/' + id)
      if (!tv) {
        setPhoto(savedPhoto(id))
        sendPhoto(id)
      }
      setRejected(false)
      setEntering(false)
    })
    socket.on('roster', setProfiles)
    socket.on('near', setNear)
    socket.on('myRoom', setMyRoom)
    socket.on('peers', setPeers)
    socket.on('photos', changes => setPhotos(now => {
      const next = { ...now }
      for (const [seat, value] of Object.entries(changes)) {
        if (value === null) delete next[Number(seat)]
        else next[Number(seat)] = value
      }
      return next
    }))
    socket.on('private', setPersonal)
    socket.on('lifetime', (remaining, room) => {
      if (closed) return
      until = Date.now() + remaining
      if (!viewer) remember(host, token, until, room)
      check()
    })
    socket.on('state', setState)
    socket.on('strokeLive', (stroke, team) => setLiveStrokes(now => ({ ...now, [team]: stroke })))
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
      setLiveStrokes({})
      setGame(view)
    })
    socket.on('missingRoom', id => { if (id === viewId || (id === currentRoom() && savedSession(activeKey()))) finish() })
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
      setPhotos({})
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

  // Vem som är klar syns bara här, i spelbrädet, aldrig som ett antal (#1122).
  const klarPlatser = game && (game.news || game.summary || (!game.paused && lage(game).klar)) ? game.doneSeats ?? [] : undefined
  return (
    <main className={tv ? 'tv' : undefined} data-playing={playing} data-minispel={tv ? minispelvy(game) : undefined}>
      {tv && !ended && state && <RoundBadge game={game} />}
      {tv && !ended && state && <PlayerBar profiles={withPhoto(profiles)}
        // Ingen totalsumma bredvid ett resultat (#1101).
        hideCoins={!!(game?.result || game?.summary || game?.bet?.stage === 'result')} answered={game?.wyr?.answered ?? klarPlatser} labels={game?.wyr?.stage === 'reveal' ? ['Klar för nästa fråga', 'Väntar på att bli klar'] : klarPlatser ? ['Klar', 'Väntar på att bli klar'] : undefined}/>}
      {tv && !ended && state && game && <HostBar game={game} viewer={viewer}
        host={(action, step) => { if (socket.connected) socket.emit('host', action, step) }}
        end={() => { if (socket.connected) socket.emit('end') }} />}
      {tv && !viewer && !ended && state && game && game.phase !== 'lobby' && <TvKontroll holder={game.remote}
        players={profiles.filter(p => p.status !== 'left').map(p => ({ seat: p.seat, name: p.playerName ? p.playerName + ' · ' + p.name : p.name }))}
        hand={seat => { if (socket.connected) socket.emit('handover', seat) }} />}
      {tv && !viewer && !ended && state && game && <Julmusik />}
      {tv && !ended && state && game && <Narrator clip={game.phase === 'lobby' ? undefined : game.narration} alv={viewer ? viewerAlv : alvFor(hostId ?? undefined)}
        fallbackMs={((game.skamt?.text ?? game.narrationText)?.length ?? 80) * 65}
        aside={!!game.skamt} onSkip={() => setSkipped(game.narration)}
        // Skämtet rör inte den vanliga textrutan.
        onProgress={game.skamt ? undefined : setNarrationProgress}
        onEnd={() => {
          if (game.narration && socket.connected) socket.emit('narrated', game.narration)
          // Alven har pratat klart: alla går vidare utan att trycka Klar.
          if (game.phase === 'intro' && game.narration === 'berattare-intro' && socket.connected) socket.emit('host', 'introdone')
        }} />}
      {tv && (ended ? <NarrationCaption text={SLUTORD} progress={narrationProgress} />
        // På skärmen med vad som har hänt står texten redan stort (#946).
        : state && game?.narrationText && !(game.news && !game.paused) && <NarrationCaption key={game.narrationText} text={game.narrationText} progress={narrationProgress} />)}
      {tv && !ended && state && game && <Skamtrad text={game.skamt?.text} who={narrationWho(game, profiles)} hidden={!!skipped && skipped === game.narration} />}
      {home && entering && !ended && <img className="home-alv" src="/alvar/berattare.webp" alt="Berättaren, en alv" />}
      {home && entering && !ended && <div className="home-tools"><SoundButton /></div>}
      {!(home && entering) && <header>
        <h1>Tomteland</h1>
        <p>{tv ? 'Gemensam skärm' : 'Mobil • Din privata vy'}</p>
      </header>}
      <section>
        {home && entering && <Catalogue room={myRoom} />}
        {ended ? (
          <div role="status">
            <p>{ended === 'left' ? 'Du har lämnat spelet. Din nisse finns kvar i berättelsen.' : 'Spelet är slut. Tack för att ni spelade!'}</p>
            {tv && <Narrator clip="berattare-slut" alv={alvFor(hostId ?? undefined)} fallbackMs={SLUTORD.length * 65} onProgress={setNarrationProgress} />}
            {tv && <small className="rosten">Berättarens röst: Alma av Daniel Nylander, CC BY 4.0</small>}
            {tv ? <button className="nasta" onClick={() => location.assign('/')}>Nytt spel</button>
              : <p>Skanna koden på TV:n för att spela igen.</p>}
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
              {game && <Profiles room={currentRoom()} shared={tv} profiles={withPhoto(profiles)} game={game}
                reroll={() => { if (socket.connected) socket.emit('outfit') }}
                browse={(what, step) => { if (socket.connected) socket.emit('browse', what, step) }}
                near={near}
                choose={level => { if (socket.connected) socket.emit('level', level) }}
                introduce={name => { if (socket.connected) socket.emit('playerName', name) }}
                rename={(name, acknowledge) => { if (socket.connected) socket.emit('nickname', name, acknowledge) }}
                setPhoto={changePhoto}
                remove={tv && !viewer && game.phase !== 'lobby' ? seat => { if (confirm('Ta bort nissen från spelet?') && socket.connected) socket.emit('host', 'remove', seat) } : undefined} />}
              {!playing && <>
              {/* TV:n visar spelarnas bilder i stället för antalet mobiler (#688). */}
              {(!tv || bell) && <dl aria-live="polite" className={tv ? undefined : 'hidden-code'}>
                {!tv && <div><dt>Mobiler</dt><dd data-testid="players">{state.players}</dd></div>}
                {bell && <div><dt>Klockslag</dt><dd data-testid="rings">{state.rings}</dd></div>}
              </dl>}
              {tv ? (
                bell && <button onClick={() => { if (socket.connected) socket.emit('ring') }}>
                  Ring i klockan
                </button>
              ) : (
                <>
                  {/* Koden är bara till för anslutningen och visas inte för spelaren. */}
                  <h2 className="hidden-code">Din privata kod</h2>
                  <code className="hidden-code" data-testid="private">{personal}</code>
                </>
              )}
              </>}
              {game && <Game game={game} mySeat={profiles[0]?.seat} child={profiles[0]?.level === 'child'} players={state.players} profiles={withPhoto(tv ? profiles : peers)} liveStrokes={liveStrokes} />}
              {sleepy && (playing || inRoom) && (
                <p className="hint">Skärmen kan släckas på den här enheten. Stäng av automatiskt skärmlås i inställningarna medan ni spelar.</p>
              )}
            </div>
          </>
        )}
      </section>
      {/* Anonymt tips (#212): ringer över hela mobilen tills spelaren har hört det och lagt på. */}
      {!tv && playing && game.tip && <AnonymousCall key={game.tip.id} message={game.tip.message} clip={game.tip.clip}
        onHangup={() => { if (game.tip && socket.connected) socket.emit('tipheard', game.tip.id) }} />}
      {!tv && playing && game.me && <Fordelar advantages={game.advantages} usable={kind => usable(game, kind)} noPoint={game.preparation?.noPoint} noHack={game.preparation?.noHack} escape={game.escape}
        choices={(game.targets ?? []).map(seat => {
          const elf = withPhoto(peers).find(p => p.seat === seat)
          return { seat, name: visningsnamn(game.names, peers)?.[seat - 1] ?? 'Nisse ' + seat, id: elf?.id, face: elf?.face, photo: elf?.photo }
        })}
        use={(id, target) => {
          if (!socket.connected) return
          if (target === undefined) socket.emit('use', id)
          else socket.emit('use', id, target)
        }} />}
      {!tv && playing && game.me && <Uppdrag missions={game.missions} start={id => { if (socket.connected) socket.emit('mission', id) }} />}
      {home && entering && !ended && <p className="greeting">Välkomna till Tomteland. Slå er ner, så börjar mysteriet snart.</p>}
    {tv && invite && state && !ended && !replaced && !entering && !rejected && (
      // Efter start blir skylten en miniatyr uppe till vänster (#564).
      <div className={game && game.phase !== 'lobby' ? 'invite-mini' : 'invite'}>
        <h2>Skanna med mobilen</h2>
        <QRCodeSVG value={invite} size={256} marginSize={4}
          fgColor="#142c50" title="QR-kod för att gå med" />
        <p>Spelnummer</p>
        <strong className="number" data-testid="number">{number}</strong>
        <p>{location.host}</p>
        {/* Länken öppnar en mobilvy. Ett enda klick får inte ta någon från TV:n. */}
        <a href={invite} target="_blank" rel="noopener noreferrer"
          onClick={event => { if (!confirm('Öppna mobilvyn i en ny flik?')) event.preventDefault() }}>Gå med</a>
        <TittaLank href={viewer ? location.href : watchLink(location.origin, invite, hostId!)} />
      </div>
    )}
    </main>
  )
}

// Utvecklingsvyn för samtalsskärmen (#323). Finns bara i utvecklingsbygget, aldrig i det som driftsätts.
const samtalVisning = import.meta.env.DEV && new URLSearchParams(location.search).has('samtal')
// Vem berättarens skämt eller tips gäller: spelarens förnamn, annars nissenamnet.
function narrationWho(game: GameView, profiles: { seat: number, playerName?: string }[]) {
  const seat = game.skamt?.seat
  if (!seat) return
  return profiles.find(p => p.seat === seat)?.playerName?.split(' ')[0] || game.names?.[seat - 1] || 'Nisse ' + seat
}

// Provläget för skridskoåkningens kamera (#1016): ingen anslutning och inget rum.
const provaSkridskor = new URLSearchParams(location.search).get('prova') === 'skridskor'
createRoot(document.getElementById('root')!).render(new URLSearchParams(location.search).get('prova') === 'skridskolopp' ? <LoppProva /> : provaSkridskor ? <SkridskoProva /> : samtalVisning
  ? <main><AnonymousCall message="Titta under bordet i bageriet." /></main>
  : <App />)
