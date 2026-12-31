export type Tone = 'family' | 'traditional' | 'playful'
/** `round-N` är minispel N. Minispel 1 är Would you rather, som spelas i fasen `intro`. */
export type Phase = 'lobby' | 'intro' | `round-${2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}` | 'final'
/** Finalens två steg (#367): öppen diskussion, sedan betänketid. */
export type FinalStep = 'discussion' | 'thinking'
/** Steget TV:n visade när den hoppade över. Snart minispel heter 'preparation' (#731). */
export type HostStep = FinalStep | 'preparation'

export interface MinigameView {
  actor: number
  countdown: number
  reading: number
  remaining: number
  finished: boolean
  /** Gissarens bildkort (#906). Bilden ligger i /charader/<id>.webp när den finns. */
  cards?: { id: string, text: string, symbol: string, clip: string }[]
  /** Fel tryck: så länge är den egna mobilen låst. `id` är nytt för varje fel. */
  lock?: { id: number, ms: number }
  /** Rätt fras, när omgången är slut. */
  answer?: string
  /** Julcharader (#978): svarets bildkort, när omgången är slut. */
  answerCard?: { id: string, symbol: string }
  /** Julcharader, när charaden är slut: felvalda kort och platserna som valde dem. */
  wrong?: { id: string, text: string, symbol: string, seats: number[] }[]
  /** Julcharader (#974): platserna som har gissat rätt, i den ordning de tryckte. */
  correct?: number[]
  /** Poängen för var och en i `correct` (#1201): den som gissat rätt först får mest. */
  won?: number[]
  /** Sant på den egna mobilen när man har gissat rätt. */
  solved?: boolean
  balance?: number
  spectator?: boolean
  seat?: number
  guessers?: number[]
  /** Omgångens nummer (1-baserat) och antalet omgångar. */
  turn?: number
  turns?: number
  /** Poäng per plats, summerade över charaderna. */
  points?: number[]
  /** Utdelade tomtepengar per plats, när minispelet är slut. */
  payouts?: number[]
  prompt?: string
  speech?: string[]
  /** Över tio spelare: det egna lagets nummer (1-baserat). */
  team?: number
  /** Över tio spelare, bara i TV:ns vy: lagens charader, som visas samtidigt. */
  acts?: { team: number, actor: number, correct: number[], won?: number[], answer?: string, answerCard?: { id: string, symbol: string }, wrong?: MinigameView['wrong'] }[]
}

/** En köpt fördel. `price` är vad köparen betalade. */
export interface Advantage {
  id: string
  kind: 'reveal' | 'peek' | 'pass' | 'hacker' | 'point'
  price: number
}

/** Ett köpt uppdrag. Texten och klippet finns bara när uppdraget har startats, och bara i ägarens vy (#496). */
export interface Mission {
  id: string
  text?: string
  clip?: string
}

/** Något som framkommit om en nisse. `private`: bara den här spelaren har fått veta det. */
export type Framkommet = { text: string, private?: true }

export type SkateMove = 'sprint' | 'push' | 'jump' | 'duck' | 'left' | 'right'
/** `drift`: snödrivan går bara att åka runt. */
export type Lean = 'left' | 'right' | 'mid'
/** `x`: -1 (snödrivan till vänster) till 1. `driftIn`: så länge tills nissen börjar dra åt `side`. */
export type RaceRacer = { seat: number, pos: number, v: number, x: number, side: Lean, driftIn?: number, ms?: number, out?: { ms: number } }
export type SkateKind = 'line' | 'branch' | 'hole' | 'drift'
/** `lane`: spåret, 0–3. `stop`: nästa rad hinder eller målet. `ms`: tiden i mål. `out`: kraschen. */
export type SkateRacer = { seat: number, pos: number, lane: number, stop: number, act?: { move: SkateMove, at: number }, ms?: number, out?: { kind: SkateKind, ms: number } }

export type DrawingTurnView = {
  stage: 'waiting' | 'reading' | 'drawing' | 'finished', remaining?: number
  strokes: { points: [number, number][], color: string, width: number }[]
  /** Numret på ordet i turen, från 1. */
  nr: number
  /** Ritaren är frånkopplad och klockan står still (#733). */
  away?: boolean
  word?: string
  /** Ordets id, och om det finns en bild web/public/rita/<id>.webp. */
  id?: string, picture?: boolean
}

export interface GameView {
  /** TV-kontrollen (#1213): platsen för den som har fått styra. TV:n ser den alltid, en mobil bara när det är hens egen. */
  remote?: number
  /** Den aktuella rundans plats (#1116), samma för alla. Aldrig kommande platser eller lösningens. */
  place?: string
  /** Resultat och poäng när en runda eller ett minispel är slut (#760). Samma på TV och mobil. */
  result?: {
    rows: { seat: number, earned: number, total: number }[]
    /** Vem som har använt vilken fördel på platsen (#495). Aldrig mot vem eller vad den gav för hemlighet. */
    advantages?: { seat: number, kind: Advantage['kind'], gave?: boolean }[]
    /** Platser för dem som har köpt nissesamtal på platsen. Aldrig vem de ringde eller ledtråden. */
    calls?: number[]
    /** Antalet köpta uppdrag på platsen (#219), aldrig vem. */
    missions?: number
  }
  /** Det som framkommit hittills, per nissens platsnummer (#685). Bara i spelarens egen vy, aldrig i TV:ns. */
  framkommet?: Record<number, Framkommet[]>
  /** Samma sak per nisse (N01–N30), också för nissar utan spelare (#1221). Fylls i av servern, bara i den egna vyn. */
  nisseFramkommet?: Record<string, Framkommet[]>
  /** Vad som har hänt, för spelboken: texten och det förinspelade klippet (#1126). */
  alarm?: { text: string, clip: string, event: 'murder' | 'disappearance' | 'theft' | 'kidnapping', story?: string }
  /** Spelarens egna uppdrag. Finns bara i den egna vyn, aldrig i TV:ns eller någon annans. */
  missions?: Mission[]
  /** Auktionen efter ett minispel (#491). `acted` är platser som har bjudit eller avstått, aldrig vad. `results` bara på TV:n, efter avslutad auktion. `me` bara för den egna spelaren. */
  auction?: {
    items: Advantage['kind'][]
    /** Kort text om vad varje sak är (#1074). */
    about?: Partial<Record<Advantage['kind'], string>>
    /** Sant när buden har visats och vinnarna betalat. Mobilen får bara veta det, inte buden. */
    resolved: boolean
    /** Den första auktionen: rundan har bytts, men man har inte kommit till nästa plats än. */
    opening?: boolean
    acted: number[]
    results?: { seat: number, kind: Advantage['kind'], amount: number, won: boolean }[]
    /** Den öppna budgivningen (#492), bara på TV:n: högsta budet per sak. `remaining` är millisekunder kvar och saknas när saken är såld. */
    war?: { kind: Advantage['kind'], seat: number, amount: number, remaining?: number }[]
    me?: { balance: number, passed: boolean, bid?: { kind: Advantage['kind'], amount: number }, war?: { high: number, leading: boolean, remaining?: number } }
  }
  /** Spelarens egna fördelar. Finns bara i den egna vyn, aldrig i TV:ns eller någon annans. Saknas när spelaren inte har någon. */
  /** Hur man kan slippa (#494, #557): med Friköp (fördelens id) eller genom att betala. Tom `choices`: en ny lottas. */
  escape?: { pass?: string, price?: number, choices: number[] }
  /** Vad en använd fördel visade (#497, #498). Bara till den som använde den. */
  answer?: { kind: 'peek' | 'reveal', nr: number, seat: number, found: boolean, text?: string, clip?: string }
  advantages?: Advantage[]
  /** Hacker (#362): platsen för den som den egna spelaren hackar på det här minispelet. */
  hack?: { seat: number }
  /** Platser för de andra som är kvar, att välja bland när en fördel används (#632). Följer med `advantages`. */
  targets?: number[]
  /** Anonymt tips som ringer just nu (#212). Bara i den egna vyn, aldrig i TV:ns eller någon annans. Säger inte vem som ringer. */
  tip?: { id: string, message: string, clip: string }
  /** Ledtrådarna spelaren själv har hört (#904), med vad de utesluter. Aldrig till TV:n. */
  clues?: { id: string, text: string, clip: string, out: Partial<Record<'culprit' | 'item' | 'place' | 'motive', string[]>> }[]
  /** Efter ett minispel, en skärm i taget (#760): först utfallet, sedan resultatlistan. */
  summary?: 'round' | 'outcome' | 'scores'
  /** Platserna som har tryckt Klar på en sådan skärm. */
  doneSeats?: number[]
  /** Läget efter portalen (#816). I lobbyn det låsta valet, under spelet bara i läge B. */
  mode?: 'full' | 'mini'
  /** Läge B: menyn med en ruta per byggt minispel. `open` är false när det är för få spelare. */
  menu?: { id: string, players: number, open: boolean }[]
  /** Vad som har hänt visas på en egen skärm efter Would you rather, före auktionen (#946). */
  news?: boolean
  /** Sorten på det som har hänt, medan larmet visas (#1122). Väljer bilden. */
  handelse?: 'murder' | 'disappearance' | 'theft' | 'kidnapping'
  /** Klipp-id för berättarrösten. Bara TV:n får det. */
  narration?: string
  /** Samma text som berättaren säger. TV:n skriver ut den medan klippet spelas, och mobilerna sparar den i spelboken (#346). */
  narrationText?: string
  /** Skämtet eller tipset som sägs just nu, och till vem (#1108, #1115). TV:n skriver det som en liten rad. */
  skamt?: { text: string, seat?: number }
  /** Berättaren pratar just nu. Mobilerna säger ”Titta på TV:n” (#583). */
  narrating?: boolean
  names?: string[]
  /** Alla 30 nissar i byn med bild-id och namn, i ordningen N01–N30 (#1217). Alla går att misstänka. */
  nissar?: { id: string, name: string }[]
  /** Introt på TV:n: alla nissar med sin bybo och alla byns bybor. */
  story?: { alarm: string }
  tone?: Tone
  /** Vilken skridskobana TV:n ska ha i bakgrunden, från förberedelsen till resultatet (#1140). */
  bana?: 'skridskor' | 'skridskolopp'
  preparation?: {
    /** Bara mellan rundor (#1075). */
    round?: number
    rounds?: number
    /** Skridskobanornas gemensamma uppställning (#1159): platserna som är klara. */
    klara?: number[]
    /** Kortare spel går att välja (#1288), och om det är valt. Bara för den som styr TV:n. */
    short?: boolean
    /** Vilka som får rita eller visa (#1288): alla tills någon väljs bort. */
    actors?: { seat: number, on: boolean }[]
    /** Vad det kommande minispelet går ut på. */
    about: string
    /** Varför den egna Peka ut inte går att använda nu (#493): någon annan hann före. */
    noPoint?: 'taken'
    /** Hacker går inte att använda: redan använd, utpekad eller för få andra. */
    noHack?: 'done' | 'pointed' | 'few'
    missing: number[], ready: boolean, votes: number, voted: boolean }
  minigame?: MinigameView
  /** Utanför förberedelsen (#1369): varför Tjuvknep eller Peka ut inte kan vänta på nästa tillfälle. Bara för ägaren. */
  later?: { noPoint?: 'taken' | 'last', noHack?: 'done' | 'last' }
  /** Peka ut (#493). `choices` bara för den som väljer, `you` bara för den utpekade. */
  pointing?: { by: number, target?: number, cancelled?: boolean, you?: boolean, choices?: number[] }
  /** Köpta samtal (#217). Bara i den egna vyn: i fönstren kring minispelet och så länge ett samtal pågår. */
  call?: {
    price: number
    coins: number
    /** Man kan köpa ett samtal nu: ett fönster är öppet och det finns en ny ledtråd att få (#1325). */
    open: boolean
    /** `false` när ett samtal går att köpa men inte ett uppdrag, efter ett samtal på platsen. */
    mission?: false
    /** Köp är öppna, men det finns ingen ny ledtråd att sälja (#1349). Uppdrag går ändå att köpa. */
    none?: true
    /** Alla 30 bybor att välja bland. Fylls i av servern. */
    villagers?: { id: string, name: string }[]
    /** Det egna samtalet som pågår. */
    /** `hello` och `clip` är röstklippen för hälsningen och ledtråden (#1224). */
    /** `allergy`: det nissen säger om sin allergi, och klippet för det (#1148). Saknas för den som inte har någon. */
    active?: { villager: string, name: string, clue: string, hello: string, clip: string, allergy?: { text: string, clip: string } }
    /** Köpt samtal som väntar och ringer i detektivstugan (#1117). */
    queued?: true
  }
  /** Gissa tiden (#514). Ingen tid finns med när klockan går. Platser räknas från 1. */
  timing?: {
    /** `ready`: omspelet väntar på Redo från de delade ettorna (#633). */
    stage: 'countdown' | 'running' | 'done' | 'ready'
    /** Bara under nedräkningen: tid kvar till start i millisekunder. */
    countdown?: number
    /** I den ordning de stoppade. */
    stopped: number[]
    /** Bara för deltagare. `late`: stoppades automatiskt efter sex minuter. */
    me?: { stopped: boolean, late?: boolean, redo?: true, start?: true }
    /** Bara medan omspelet väntar på Redo: vilka av de delade ettorna som ännu inte har tryckt. `open` är när Redo går att trycka. */
    redo?: { missing: number[], open: boolean }
    /** Omspelet för de delade ettorna (#633). Bara medan det pågår. */
    replay?: true
    /** När alla har stoppat: tiderna i stoppordning. Steg 1 visar vinnaren, steg 2 platserna och tomtepengarna. */
    /** Utslaget i finalen (#852): målet är 30 sekunder, och inga tomtepengar delas. */
    utslag?: true
    reveal?: {
      step: 0 | 1 | 2
      /** Tid kvar till nästa steg i millisekunder. Saknas på sista steget. */
      next?: number
      results: { seat: number, time: number, late?: true, winner?: true, shared?: true, place: number, amount: number }[]
    }
  }
  /** Sorteringskampen (#518). Platser räknas från 1. Tiderna syns bara på TV:n och på deltagarens egen mobil. */
  sorting?: {
    /** Ballongtävlingen (#525) använder samma tidtagning. Saknas i Sorteringskampen. */
    kind?: 'balloons'
    stage: 'preparation' | 'countdown' | 'running' | 'done'
    /** Bara under förberedelsen och nedräkningen: tid kvar i millisekunder. */
    remaining?: number
    /** Bara TV:n: tid sedan start i millisekunder, medan klockan går. */
    clock?: number
    /** Bara TV:n. `stopped` har sin tid i `ms`, snabbast först. `missed` räknas som ”Inte klar” och står sist. Efter omgången: tomtepengar i `amount`. */
    times?: { seat: number, round?: number, stopped?: true, ms?: number, missed?: true, amount?: number }[]
    /** Hur många som tävlar samtidigt (#521). Synligt på alla skärmar. */
    size?: number
    /** Omgång och antal omgångar. Saknas när alla tävlar samtidigt. */
    round?: number
    rounds?: number
    /** Förberedelse och nedräkning: materiallistan för dem som tävlar nu (två skålar per person). */
    materials?: { bowls: number }
    /** Bara TV:n före start: startordningen som platsnummer. Den som tävlar nu står först. */
    order?: number[]
    /** Bara TV:n medan klockan går: hur många som står i startkön bakom gruppen (#522). */
    queue?: number
    /** Bara deltagare. `ms` är tid sedan start, när klockan går eller när man stoppade. */
    me?: { stopped: boolean, ms?: number, missed?: true, amount?: number, start?: true }
  }
  /** Reaktionsfoto (#529). Vem som har skickat ett foto står aldrig här, utom för en själv. */
  reaction?: {
    stage: 'countdown' | 'photos' | 'showing' | 'voting' | 'done'
    phrase: string
    clip?: string
    /** Frasens nummer, av `rounds`. */
    round: number
    rounds: number
    /** Millisekunder kvar av nedräkningen, av tiden att ta bilder eller av röstningen. */
    remaining?: number
    /** Bara för deltagare. `candidates` är de andra platserna med bild, bara under röstningen. */
    me?: { sent: boolean, voted?: boolean, candidates?: number[] }
    /** Placeringarna, när alla fraser är klara. Platser räknas från 1. */
    results?: { seat: number, votes: number, place: number, amount: number }[]
  }
  /** Säker på det? (#534). `challenge` finns bara för TV:n och den som är på tur. Platser räknas från 1. */
  bet?: {
    /** `betting`: satsningen på Ja eller Nej är öppen (#535), innan klockan startar. */
    /** `vote`: de som tittade röstar om utmaningen klarades (#1095). */
    stage: 'betting' | 'ready' | 'running' | 'vote' | 'result' | 'done'
    actor?: number
    /** I en enda version, vuxen eller barn. `seconds` är null för sånger. `hold`: klarad när tiden är slut. */
    challenge?: { text: string, seconds: number | null, hold: boolean, clip?: string }
    /** Före klockan (#1262): millisekunder tills en vuxens klocka går igång av sig själv. Ett barn har `start` och trycker själv. */
    startsIn?: number
    start?: true
    /** Millisekunder kvar. Saknas för sånger. Under satsningen: kvar tills den stänger. */
    remaining?: number
    cleared?: boolean
    reward?: number
    /** Under omröstningen, bara på TV:n: hur många röster som saknas. */
    votesLeft?: number
    /** Bara på mobilen: om det är den egna turen. */
    mine?: boolean
    /** Under satsningen, bara till TV:n: anslutna platser som inte har satsat eller avstått än. */
    missing?: number[]
    /** Under satsningen: platserna som har satsat eller avstått. Inte vad de valde. */
    acted?: number[]
    /** Efter utfallet, på TV:n: alla satsningar. Utan avstådda. */
    wagers?: { seat: number, pick: 'yes' | 'no', amount: number, won: boolean }[]
    /** Bara för deltagaren själv: saldo, den egna satsningen och om den vanns. */
    me?: { balance: number, may: boolean, stake?: { pick: 'yes' | 'no', amount: number }, /** Det man kan lägga på innan klockan startar (#1326). */ raise?: number[], passed?: true, won?: boolean, vote?: true, voted?: true }
    /** Från sju spelare (#537): vilket lag som gör utmaningen på TV:n, och vilket lag man själv är med i. Platser räknas från 1. */
    team?: number
    /** Från sju spelare (#537), bara på TV:n: lagen med sina platser. */
    teams?: number[][]
  }
  /** Bokstavsgröten (#547). TV:n får klockan och antal lösta ord, aldrig ord eller bokstäver. Platser räknas från 1. */
  /** Paketet som sprängs (#1014). När det smäller lämnar aldrig servern. */
  parcel?: {
    round: number
    rounds: number
    stage: 'playing' | 'boom' | 'done'
    /** Platsnummer på den som håller, eller som det smällde för. */
    holder: number
    mine?: boolean
    /** Millisekunder som den som håller har haft paketet i omgången. */
    ms?: number
    players: { seat: number, points: number, total: number, soot: boolean }[]
  }
  letters?: {
    /** Millisekunder kvar. */
    remaining: number
    finished: boolean
    /** Efter slutet i placeringsordning, med plats och tomtepengar. */
    scores: { seat: number, solved: number, place?: number, amount?: number }[]
    /** Bara för deltagaren själv: det aktuella ordets (eller meningens) blandade bokstäver, antal bokstäver i varje ord,
     * vilken bokstav (plats i `tiles`) som ligger i varje ruta, och de egna lösta orden. */
    me?: {
      tiles: string[], groups: number[], placed: (number | null)[], solved: string[]
      /** Rutorna som hjälpen har fyllt åt ett barn (#550). De bokstäverna sitter fast. */
      locked?: number[]
      /** Rutan med gul ram: rätt bokstav efter en minut utan rätt (#793). */
      hint?: number
    }
  }
  /** Skridskoloppet (#1107). Kameran lämnar aldrig mobilen. `tau` är glidets tidskonstant i ms, `drift` avdriften per ms. */
  race?: {
    stage: 'countdown' | 'racing' | 'done'
    /** Bara på mobilen: avåkningen, när man inte längre är med i heatet (#1159). */
    fallen?: { ms: number }
    round: number
    rounds: number
    length: number
    tau: number
    drift: number
    /** Spelarens heat, bara på mobilen. Saknas när man har åkt klart. */
    turn?: number
    /** Millisekunder till start, eller kvar av heatet. */
    remaining: number
    /** Alla i heatet, bara på TV:n. */
    racers: RaceRacer[]
    /** Efter sista heatet, bara på TV:n. `ms` saknas för den som inte kom i mål. */
    results?: { seat: number, place: number, ms?: number, amount: number }[]
    /** Den egna nissen, bara för åkaren själv. */
    me?: RaceRacer
  }
  /** Skridskoåkningen (#1016). Kameran lämnar aldrig mobilen. Platser räknas från 1, banan mäts i tag. */
  skating?: {
    stage: 'countdown' | 'racing' | 'done'
    /** Bara på mobilen: kraschen från en tidigare omgång, tills man själv åker igen (#1159). */
    fallen?: { kind: SkateKind, ms: number }
    round: number
    rounds: number
    length: number
    /** Millisekunder per tag när nissen glider av sig själv (#1077). */
    glide: number
    /** Spelarens nästa omgång (#1052), bara på mobilen. Saknas när man har åkt klart. */
    turn?: number
    /** Millisekunder till start, eller kvar av omgången. */
    remaining: number
    /** Banan och alla åkare, bara på TV:n. */
    track: { at: number, lane: number, kind: SkateKind, side?: 'left' | 'right' }[]
    racers: SkateRacer[]
    /** Efter sista omgången, bara på TV:n: sammanlagd tid och tomtepengar. */
    results?: { seat: number, place: number, ms: number, amount: number }[]
    /** Den egna nissen, bara för åkaren själv. */
    me?: SkateRacer & { ahead?: { kind: SkateKind, side?: 'left' | 'right', in: number } }
  }
  /** Misstänkt (#324), bara i spelarens egen vy under de tre minuterna. `target`: platsen man redan har pekat ut här. */
  accuse?: { price: number, coins: number, open: boolean, target?: number, gone?: number[] }
  /** Tre minuter före (`after: false`) eller efter minispelet. `remaining` i millisekunder. */
  wait?: { after: boolean, remaining: number }
  /** Rita-gissa (#503). Ordet finns bara hos ritaren efter Jag är redo, och hos alla när turen är slut. Punkterna är tal mellan 0 och 1. */
  drawing?: DrawingTurnView & {
    /** Finns bara hos ritaren. */
    drawer?: boolean
    /** Mottagarens plats, från 1. */
    seat?: number
    /** Ljudklippet för ordet (#509). Finns bara hos ritaren, medan turen pågår. */
    clip?: string
    /** Bara hos ritaren: ordbytet är använt, och punkter i teckningar som redan tömts. */
    skipped?: boolean
    spent?: number
    /** Gissarens bildkort, medan klockan går. Aldrig vilket som är rätt. */
    cards?: { id: string, text: string, clip: string, picture?: boolean }[]
    /** Låset efter ett fel tryck. */
    lock?: { id: number, ms: number }
    /** Mottagaren har tryckt på rätt bild. */
    solved?: boolean
    /** Omgångarna. Spelare anges med plats från 1 och lag med nummer från 0. */
    match?: {
      turn: number, turns: number, drawer: number
      correct: number[]
      won: number[]
      /** Poäng per plats. */
      points: number[]
      /** Bara när man är fler än tio och lagen ritar samtidigt. */
      teams?: number[][], team?: number
      /** Utdelade tomtepengar per plats, när spelet är slut. */
      payouts?: number[]
    }
    /** Bara på TV:n när lagen ritar samtidigt: varje lags teckning. */
    boards?: (DrawingTurnView & { team: number, drawer: number, correct: number[], won: number[] })[]
  }
  /** Would you rather (första minispelet). Val och gissningar syns först vid avslöjandet. Platser räknas från 1. */
  wyr?: {
    question: number, total: number, text: string, options: string[], stage: 'placing' | 'reveal'
    /** Frågans id i banken (till exempel 1A). Saknas i äldre spel. Används för uppläsningsklippen. */
    questionId?: string
    /** Platser som redan har svarat (före avslöjandet) eller är klara för nästa fråga (efter). Aldrig vad någon valde. */
    answered: number[]
    me?: { buddy: number, answered: boolean }
    /** Först vid avslöjandet: plats till vald svarsruta (0–3). */
    positions?: Record<number, number>
    hits?: { guesser: number, buddy: number }[]
  }
  /** Alla föremål, platser och motiv till spelbokens misstankar, från att spelet börjar. Bara för spelarna. Säger aldrig vilket som är rätt. */
  choices?: { item: string[], place: string[], motive: string[] }
  /** Alltid med: om tidig gissning är öppen (efter sjätte minispelet). Styr gissningsikonen i marginalen, grå och låst före, gul och öppen efter. */
  guessOpen: boolean
  /** Finns bara när tidig gissning är öppen (efter sjätte minispelet), för den egna spelaren. Innehåller aldrig lösningen. */
  guess?: {
    canGuess: boolean, attemptsLeft: number
    /** Alla nissars bild-id (#1217) och paketets föremål, platser och motiv att välja bland. */
    options: { culprit: string[], item: string[], place: string[], motive: string[] }
  }
  /** Finalens förseglade slutgissning. Aldrig svar eller vem som hade rätt. Platser räknas från 1. */
  final?: {
    /** Efter en final utan rätt svar: vad en ny gissning kostar (#312). */
    price?: number
    closed: boolean, sealed: number[], waiting: number[]
    /** Efter bedömningen (#126): rätta lösare med lika högsta saldo, som ett utslag måste skilja åt. */
    tiebreak?: number[]
    /** Nedräkningen i finalen (#367): först öppen diskussion, sedan betänketid. */
    clock?: { stage: FinalStep, remaining: number }
    me?: { attemptsLeft: number, sealed: boolean, options?: NonNullable<GameView['guess']>['options'] }
  }
  /** Offentligt för alla: vem som gissat fel och hur många delar som var rätt, aldrig vilka. */
  guessResults?: { seat: number, correct: number }[]
  /** Platsnumret för vinnaren: en helt rätt tidig gissning, eller finalens bedömning. */
  winner?: number
  /** Lösningen (#128): bara i TV:ns vy, och först när en vinnare är utsedd. `culprit` är nissens bild-id. */
  reveal?: { culprit: string, item: string, place: string, motive: string, event: 'murder' | 'disappearance' | 'theft' | 'kidnapping', story?: string, clip?: string }
  phase: Phase
  /** Ingen löste mysteriet i finalen: extra minispel och köpta gissningar pågår (#312). */
  extra?: boolean
  paused: boolean
  players: number
  done: number
  /** Anslutna nissar som spelet väntar på. Frånkopplade räknas inte. */
  present?: number
  starters: number
  needed: number
  me?: { done: boolean, started: boolean, left: boolean }
  /** Ny mitt i spelet (#1317): väljer nisse, eller väntar på nästa steg. Vyn har då inget annat ur spelet. */
  joining?: 'choose' | 'queued'
}

export type Level = 'adult' | 'child'

export interface ElfProfile {
  id: string
  seat: number
  name: string
  /** Spelarens riktiga namn. Tas bort när spelet är slut. */
  playerName?: string
  /** Vuxen eller barn (#544). Styr hur svåra minispelens uppgifter är. Saknas tills spelaren har valt och när spelet är slut. */
  level?: Level
  face?: 'smile'
  /** Egen bild. Kommer i händelsen `photos` och läggs på i klienten (#683). */
  photo?: string
  status: 'online' | 'offline' | 'left'
  coins: number
}

export interface ServerEvents {
  /** Bara till TV:n: det pågående strecket i Rita-gissa (#732). */
  strokeLive: (stroke: { points: [number, number][], color: string, width: number }, team: number) => void
  roster: (profiles: ElfProfile[]) => void
  /** Föregående och nästa lediga figur. Bara till spelarens egen mobil i lobbyn. */
  near: (ids: [string, string]) => void
  peers: (profiles: Pick<ElfProfile, 'seat' | 'id' | 'name' | 'face' | 'playerName'>[]) => void
  /** Egna bilder som ändrats sedan sist, per platsnummer. `null` tar bort bilden. */
  photos: (changes: Record<number, string | null>) => void
  lifetime: (remaining: number, room: string) => void
  room: (id: string) => void
  code: (value: string) => void
  joined: (id: string) => void
  private: (value: string) => void
  state: (state: { players: number, rings: number }) => void
  game: (game: GameView) => void
  missingRoom: (id: string) => void
  /** Rummet som mobilen är med i, när startsidan frågar (#1001). */
  myRoom: (id: string) => void
  rejected: () => void
  ended: () => void
}

export interface ClientEvents {
  /** TV:n lämnar kontrollen till en spelares mobil, eller tar tillbaka den med `null` (#1213). */
  handover: (seat: number | null) => void
  visibility: (hidden: boolean, acknowledge?: () => void) => void
  /** Gissarens tryck på ett bildkort i julcharader (#906). */
  charadeguess: (phase: Phase, card: string) => void
  vote: (phase: Phase, cleared: boolean) => void
  /** Tidig gissning: nissens bild-id samt föremål, plats och motiv. */
  guess: (culprit: string, item: string, place: string, motive: string) => void
  /** Finalens förseglade slutgissning: 0–2 gissningar. */
  seal: (guesses: { culprit: string, item: string, place: string, motive: string }[]) => void
  /** Auktionen (#491): ett dolt bud på en sak i utbudet, minst 1 och högst det man har. */
  bid: (kind: Advantage['kind'], amount: number) => void
  /** Auktionen (#491): avstå från att bjuda. */
  pass: () => void
  /** Platsen för den som Peka ut gäller (#493). */
  point: (seat: number) => void
  /** Den utpekade betalar för att slippa (#494). */
  payfree: () => void
  /** Ny summa i den öppna budgivningen, på den sak man bjöd dolt på (#492). */
  raise: (amount: number) => void
  portrait: (value: 'smile' | 'standard') => void
  /** Spelarens egen bild som nedskalad jpeg (data-adress). Sparas bara i serverns minne. */
  photo: (value: string | null) => void
  nickname: (value: string, acknowledge?: (ok: boolean) => void) => void
  playerName: (value: string) => void
  /** Vuxen eller barn. Spelaren räknas och syns först när valet är gjort. `ok` är false om värdet saknas eller är ogiltigt. */
  level: (value: Level, acknowledge?: (ok: boolean) => void) => void
  /** Slumpa ny nissefigur (kläder och kropp) i lobbyn. */
  outfit: () => void
  /** Svep eller pil: nästa (1) eller föregående (-1) lediga figur eller nissenamn. */
  browse: (what: 'figure' | 'name', step: 1 | -1) => void
  create: () => void
  /** Tittarlänken (#994): samma vy som TV:n, utan att kunna göra något. */
  watch: (id: string) => void
  join: (id: string) => void
  joinCode: (code: string) => void
  myRoom: () => void
  ring: () => void
  /** `mode` 'mini' är bara minispel (#816), annars hela spelet. Valet låses för kvällen. */
  start: (tone?: Tone, mode?: 'full' | 'mini', story?: string) => void
  /** Läge B: bara TV:n väljer nästa minispel ur menyn. */
  pick: (minigame: string) => void
  override: (phase: Phase) => void
  ready: (phase: Phase) => void
  /** Would you rather: eget val och gissning om kompisens val (0–3). */
  wyr: (pick: number, guess: number) => void
  wyrnext: () => void
  drawready: () => void
  stroke: (stroke: { points: [number, number][], color: string, width: number }) => void
  /** Det pågående strecket (#732). */
  strokeLive: (stroke: { points: [number, number][], color: string, width: number }) => void
  /** Bokstavsgröten: flytta en bokstav i det egna ordet, eller hoppa över ordet. */
  /** `seen` är ordningen som spelaren såg, så att ett sent drag inte träffar fel bokstav. */
  /** Skridskoåkningen (#1016): en rörelse som kameran eller en knapp har gett. */
  skate: (move: 'sprint' | 'push' | 'jump' | 'duck' | 'left' | 'right') => void
  /** Skridskoloppet (#1107): åt vilken sida spelaren lutar, och varför det inte blir några skär. */
  lean: (side: 'left' | 'right' | 'mid', trouble?: 'small' | 'unseen', full?: boolean) => void
  lettersMove: (from: number, to: number | null, seen: string) => void
  lettersSkip: () => void
  parcelPass: () => void
  /** Laget gissade rätt, eller ritaren hoppar över. `nr` är ordet som trycket gäller. */
  drawskip: (nr: number) => void
  drawundo: (nr: number) => void
  drawclear: (nr: number) => void
  drawguess: (card: string) => void
  /** Köp ett samtal av en bybo (#217), och lägg på när det är klart. */
  call: (villager: string) => void
  hangup: () => void
  /** Gissa tiden: stoppa den egna tiden. */
  stop: () => void
  /** Reaktionsfoto: det valda fotot, förminskat. `ok` är false om det inte togs emot. */
  reactionPhoto: (photo: string, acknowledge: (ok: boolean) => void) => void
  /** Reaktionsfoto (#530): platsen för den man röstar på. */
  reactionvote: (seat: number) => void
  /** Reaktionsfoto: bara TV:n i samma spel får något annat än en tom lista. */
  reactionPhotos: (acknowledge: (photos: { seat: number, photo: string }[]) => void) => void
  /** Säker på det?: den som är på tur startar klockan. */
  begin: () => void
  /** Säker på det?: Jag missade, när man gör något hela tiden. */
  missed: () => void
  /** Gissa tiden (#633): de delade ettorna trycker Redo när mellansteget är slut, och omspelet startar när alla har gjort det. */
  redo: () => void
  /** Säker på det? (#535): satsa på Ja eller Nej med 5, 10 eller 20 tomtepengar, eller avstå (`abstain`). */
  wager: (pick: 'yes' | 'no' | 'abstain' | 'raise', amount: number) => void
  /** Uppdrag: starta ett eget köpt uppdrag (#496). */
  mission: (id: string) => void
  buyMission: () => void
  /** Misstänkt (#324): peka ut en annan spelare, angiven med platsnummer. */
  accuse: (target: number) => void
  /** Köpt fördel (#632): den används en gång, och servern avgör om det är tillåtet nu. */
  /** `target` är platsen för den valda spelaren, när fördelen kräver det. */
  use: (advantage: string, target?: number) => void
  /** Lägg på efter det anonyma tipset. `id` är samtalets. */
  tipheard: (id: string) => void
  done: () => void
  next: () => void
  pause: () => void
  resume: () => void
  leave: () => void
  /** `target`: platsnumret för 'remove', eller steget TV:n visade för 'skip' i finalen (#620). Utan rätt steg gör skippet ingenting där. */
  host: (action: 'pause' | 'resume' | 'restart' | 'skip' | 'remove' | 'introdone' | 'stop' | 'swap' | 'sortsize' | 'sortmove' | 'sortredo' | 'menu' | 'short' | 'actor', target?: number | HostStep, to?: number) => void
  /** TV:n: berättarens klipp är slut. */
  narrated: (clip: string) => void
  end: () => void
  /** Bara lokal utveckling (#245). Servern lyssnar inte annars. */
  /** Bara i utvecklingsläget: minispelen för plats 2–10, till utvecklingsvyns platshållare (#843). */
  devOrder: (reply: (order: string[]) => void) => void
  devJump: (place: 'lobby' | 'intro' | 'wyr' | 'charades-start' | 'charades-play' | 'charades-result' | 'timing' | 'drawing' | 'sorting' | 'balloons' | 'reaction' | 'bet' | 'letters' | 'parcel' | 'auction' | 'guess' | 'call' | 'round-2' | 'round-3' | 'round-4' | 'round-5' | 'round-6' | 'round-7' | 'round-8' | 'round-9' | 'round-10' | 'final' | 'wyr-scores' | 'news' | 'scores' | (string & {}), step?: 'wait' | 'detective') => void
}
