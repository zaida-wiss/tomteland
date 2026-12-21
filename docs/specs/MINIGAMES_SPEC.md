# Minispel
Källa: GAME_SPEC.md och docs/DECISIONS.md. Tio olika minispel spelas på var sin plats. [Would you rather](WYR_SPEC.md) har egna regler för startplats, spelprofil och belöning per träff. Övriga minispel slumpas till platserna och delar ut en pott på 50 tomtepengar per spelare efter hela minispelet. Rita-gissa, julcharader och rörelsestyrt Nisserace på skridskor ingår. Jargong styr urval och svårighet. Rena nöjesmoment tillåts. Diskreta observationsledtrådar får förekomma, inte som vinstpris; nödvändig information får inte permanent förloras. Vinnare belönas med tomtepengar. Före föremålsbud ges antydan om nästa tävling, inte full instruktion.
Sabotage: tomtegröt och snöstorm; välj motspelare, mottagaren vet avsändaren. Påverkar endast minispel, aldrig bevis eller lösning. Varje minispel definierar regler, deltagare, tidsgräns, resultat, belöning, återinträde och tillåtna effekter (föreslaget kontrakt).
## Acceptans
Testa 2–30 spelare, resultat, belöning, sabotageisolering, avbrott och återinträde. Verifiera rörelsesensorer på iOS/Android.
## Öppet
Detaljerade tävlingsregler, styrning, belopp, lika resultat och sensorfallback.

## 2026-12-18 – Kort utslagsomspel
Ett omspel vid lika resultat ska vara en kraftigt förkortad version av utslagsminispelet, aldrig ett helt ordinarie spel eller ett helt minispel i full längd. Endast kvarvarande förstaplacerade deltar. Minimera väntetiden för övriga spelare. Exakt tidsgräns fastställs senare.


Förtydligande: Det korta utslagsomspelet ska använda ett liknande spelmoment som i den aktuella banan, med samma grundmekanik, inte en orelaterad utmaning.


Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.

## Testgränser för #14
- Spelmotorns `play` och `view` verifierar regler, tillåtna kommandon, privat information, klocka, resultat och tomtepengar.
- Socket.IO testar gemensam start, nätavbrott, återanslutning och serverns klocka med TV och 2–30 spelare.
- Playwright provar vad deltagarna faktiskt ser och kan göra på TV:n och mobilerna i Chromium. Fysiska enheter testas separat.

## Julcharader (#14)
En nisse visar sin privata julfras utan ord, övriga gissar högt. Den som visar markerar vem som först gissade rätt. Vinnaren får en tomtepeng. Servern avslutar charaden efter 45 sekunder utan pris om ingen markerats. Vem som visar växlar mellan rundorna. Frasen lottas bland fem fraser för vald jargong utan upprepning. Inget sabotage eller ledtrådspris i detta nöjesmoment.

Vid paus fryser klockan. Om en deltagare tappar nätet pausas tävlingen automatiskt. Efter återstart får den som fortfarande saknades följa charaden som åskådare. Om den som visar eller sista gissaren saknas vid återstart eller lämnar permanent avslutas charaden utan pris. Under två deltagare går gruppen vidare utan charad.

Mobilen rapporterar när sidan blir dold eller synlig via `visibilitychange`. Om servern har fått signalen att sidan är dold när kontakten bryts fortsätter klockan. Vid återanslutning efter ett sådant appbyte får spelaren direkt fortsätta. Om operativsystemet bryter anslutningen före signalen kan servern inte särskilja ett appbyte från ett nätfel. Detta behöver testas på fysiska enheter i #4.

## Före start
TV:n visar Snart minispel och vilka som saknas. Varje mobil visar Redo och försöker vibrera eller spela en signal. Alla aktiva spelare måste vara redo innan klockan börjar gå. Alternativt kan redo spelare uttryckligen välja Starta ändå. Det kräver en strikt majoritet av alla kvarvarande spelare, inklusive frånkopplade. Den som inte är redo vid sådan start får följa charaden som åskådare. En mobil som tappar kontakten före start behöver bekräfta på nytt.


---

# Sorteringskampen
Status: godkända spelregler 2026-12-20; implementation återstår.

## Syfte och material
En fysisk precisionsutmaning. Per samtidig deltagare: två skålar med en matsked föremål i vardera, två olika färger eller typer av sorterbara bollar. Matskedsmått kan delas vid förberedelse. Anpassa materiallistan efter antal samtidiga deltagare. Använd åldersanpassade föremål.

## Regler
- Byt plats på hela innehållet i de två skålarna.
- Två bollar flyttas samtidigt, en i varje hand, så länge det finns två bollar kvar att flytta. Samma hand håller respektive boll under hela förflyttningen; överlämning mellan händerna är förbjuden. Armarna får korsas. Om endast en boll återstår får den flyttas separat.
- Snabbast korrekt genomförda byte vinner.
- Detta ersätter tidigare koncept om sortering av en blandad hög.

## Tävlingsflöde
Alla samtidigt är standard. Före start kan spelledaren välja en i taget eller flera åt gången och ange gruppstorlek efter material och antal deltagare. Synkronisera valt läge till mobilerna innan start. Slumpa och visa startordning/grupper i förväg; väntande deltagare kan flyttas med drag and drop på TV:n. Pågående och avslutade deltagare flyttas inte.
60 sekunders förberedelse mellan omgångar, följt av 10 sekunders nedräkning. Starta tidtagning automatiskt. Maximal speltid är tio minuter (600 sekunder), exklusive förberedelse och nedräkning. Vid tidsgränsen stoppas tidtagningen automatiskt. Ej slutfört uppdrag ger 0 tomtepengar. Tomtepengar som inte delas ut till deltagare med ej slutfört uppdrag fördelas mellan deltagarna som slutfört uppdraget enligt befintlig fördelningsmodell. Om ingen slutför uppdraget är hanteringen av potten ännu inte beslutad. Varje aktiv deltagare kan endast stoppa sin egen tid via mobilen. Spelledaren kan via TV:n stoppa en enskild deltagares tid och ogiltigförklara en påbörjad spelrunda vid oväntat avbrott. Ogiltigförklarad spelrunda ger inget giltigt resultat; deltagaren återgår till startkön och kan flyttas med drag and drop. Vid omstart börjar tiden från noll. Övriga deltagares tider påverkas inte. Visa pågående tider på TV och respektive deltagares mobil, inte övriga mobiler. Uppdatera resultatlistan live, snabbast först. Befintliga regler för paus, återinträde, pott och lika placeringar gäller; detaljer som kräver ytterligare beslut ska inte antas.

## Avbrott och omstart i lagspel
Vid avbrott i lagspel avgör spelledaren om det berörda lagets spelrunda ska ogiltigförklaras och startas om. Vid omstart nollställs samtliga tider för lagets aktuella spelrunda, även redan avslutade deltagares tider. Annars fortsätter laget utan den avbrutna spelaren. Andra lag påverkas inte. Ingen automatisk omstart. Vid individuell omstart bestämmer spelledaren startpositionen; deltagaren placeras inte automatiskt sist.
Detta gäller när ett minispel har lagläge; innebär inte att Sorteringskampen får ett nytt lagläge.

## TV och mobil
TV visar material, tydliga visuella instruktioner, start- och målläge, valt tävlingsläge, nedräkning och resultat. Läs upp instruktionerna med berättarrösten enligt befintlig ljudspec; erbjud repetition. Mobilen visar relevant uppgift, egen tid och stoppkontroll när deltagaren är aktiv.
Instruktionsmanus (klipp-id föreslaget: sorting.instructions): ”Byt plats på hela innehållet i skålarna. Flytta två bollar samtidigt, en i varje hand, så länge det går. Byt inte hand på samma boll under förflyttningen. Du får korsa armarna. Om bara en boll återstår får du flytta den separat. Snabbast korrekt genomförda byte vinner.”

## Acceptans och test
- Standardläge alla samtidigt; val av enskilt läge och gruppstorlek synkroniseras före start.
- Materiallistan räknas ut efter samtidiga deltagare.
- TV-instruktionerna anger två samtidiga bollar, en per hand, förbud mot överlämning mellan händerna, tillåtna korsade armar och undantag för sista ensamma bollen.
- Gemensam start, individuella stopp, obehöriga stopp avvisas, live-sorterade resultat och ändrad väntande turordning utan påverkan på tider.
- Testa individuellt spelledarstopp, ogiltigförklaring, återgång till startkö, ändrad startposition och omstart från noll utan påverkan på andra deltagare.
- I tillämpligt lagläge: testa spelledarvald omstart av endast berört lag, nollställning av redan avslutade tider och fortsatt spel utan avbruten deltagare.
- Testa omfördelning till deltagare som slutfört uppdraget enligt befintlig fördelningsmodell.
- Testa automatiskt stopp vid 600 sekunder och 0 tomtepengar för ej slutfört uppdrag; förberedelse och nedräkning räknas inte in.
- Verifiera med befintliga testgränser för spelmotor, Socket.IO och Playwright samt fysiska enheter.
- Öppet: exakt metod för att verifiera korrekt fysiskt genomförande, presentation och placering av ej slutförda resultat, pott om ingen slutför uppdraget samt återinträde i pågående fysisk omgång. Ingen ny belöningsmodell beslutad.

---

## Gemensamma tidsgränser och avslutning (beslut 2026-12-20)
Tidsbaserade minispel ska normalt ha en maximal speltid, definierad per minispel. Undantag kräver ett uttryckligt beslut. Sorteringskampens maximala speltid är tio minuter (600 sekunder), utöver förberedelse och nedräkning; ej slutfört uppdrag vid tidsgränsen ger 0 tomtepengar.
Efter varje avslutat minispel visas på TV:n vilka deltagare som får belöning och hur många tomtepengar var och en får. Spelpanelen uppdateras med den totala potten efter utdelningen. Befintliga regler för pott, fördelning och tomtepengar gäller oförändrade; inget separat poängsystem införs. Utdelning får inte dupliceras vid omladdning eller återanslutning (acceptanskrav).
Öppet: exakt presentation och animation, manuell eller automatisk övergång, samt hantering och placering av deltagare som når tidsgränsen utan att slutföra uppgiften.

---

# Tvåminuterskänslan (arbetsnamn)
Status: grundregler beslutade 2026-12-20; implementation återstår.

## Syfte och förberedelser
Tidsuppfattning och koncentration. Inga synliga eller tillgängliga klockor i spelrummet. Alla deltagare har sin mobil. TV:n informerar om normal andningsfrekvens för vuxna och barn; barnvärden är åldersberoende. Faktavärden och uppläsningsmanus ska verifieras före implementation. Deltagarna andas naturligt; ingen förändring av andningen krävs.

## Presentationsmusik
Stilla natt används som presentationsmusik när tävlingen presenteras. Inspelningen ska vara egen eller ha en licens som tillåter användning och distribution enligt befintlig ljudspec. Exakt inspelning och tidpunkt för uttoning är öppna; uttoning före nedräkningen föreslås för att inte ge en tidsledtråd.

## Spelflöde
- Alla deltar samtidigt. TV:n räknar ned från tio sekunder. Deltagarna vänder mobilen med baksidan uppåt vid start.
- Gemensam tidtagning startar efter nedräkningen. När deltagaren uppskattar att två minuter har gått vänder deltagaren mobilen och trycker Stopp.
- TV:n visar namn i stoppordning utan tider. Inga löpande tider eller klockor visas för deltagarna under momentet.
- När alla har stoppat visas tiderna i samma stoppordning.
- Fem sekunder efter tidsvisningen markeras vinnaren.
- Ytterligare fem sekunder senare sorteras listan efter absolut avvikelse från 120 sekunder, närmast först, oavsett om stoppet skedde före eller efter måltiden.
- Därefter gäller det gemensamma avslutningsflödet med belöningsutdelning och uppdaterad spelpanel.

## Acceptans
Testa gemensam start, individuella stopp, dold tid, stoppordning, tidsavslöjande först när alla stoppat, vinnarmarkering efter fem sekunder, omsortering efter ytterligare fem sekunder och korrekt absolut avvikelse på båda sidor om 120 sekunder. Testa även att samma resultat inte registreras två gånger och att återanslutning inte avslöjar dold tid.

## Öppet
Slutligt namn, maximal speltid (fem minuter föreslaget men inte beslutat för detta spel), hantering av uteblivet stopp, exakt lika avvikelse enligt befintliga utslagsregler, avbrott och återinträde, verifierade andningsfakta och uppläsningsmanus. Ingen ny belöningsmodell.
