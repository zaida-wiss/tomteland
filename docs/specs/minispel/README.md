# Minispel
Ärenden för minispel: [#451](https://github.com/zaida-wiss/tomteland/issues/451) (knapp för platser), [#452](https://github.com/zaida-wiss/tomteland/issues/452) (knapp för minispel), [#454](https://github.com/zaida-wiss/tomteland/issues/454) (namnlösa minispel), [#459](https://github.com/zaida-wiss/tomteland/issues/459) (Nisserace, stretch goal). Grillningsregler: [ärendehanteringen](../../agents/issue-tracker.md#grillning-av-minispel).
Källa: GAME_SPEC.md och docs/DECISIONS.md. Tio olika minispel spelas på var sin plats. [Would you rather](would-you-rather.md) har egna regler för startplats, spelprofil och belöning per träff. Övriga minispel har [var sin fasta plats](../SPELORDNING_SPEC.md#fast-minispel-per-plats-ägaren-2026-12-30-1231) och ger [ungefär lika många poäng](#lika-många-poäng-i-alla-spel-ägaren-2026-12-30-1241-1242), som blir tomtepengar. Ingen pott delas. Rörelsestyrt Nisserace på skridskor är en stretch goal, inte i MVP (beslut 2026-12-23). Dess spec skrivs senare (beslut enligt rekommendation, delegerat av ägaren 2026-12-26, #459). Jargong styr urval och svårighet. Rena nöjesmoment tillåts. Diskreta observationsledtrådar får förekomma, inte som vinstpris; nödvändig information får inte permanent förloras. Vinnare belönas med tomtepengar. Före föremålsbud ges antydan om nästa tävling, inte full instruktion.
Det finns inget sabotage: [tomtegröt och snöstorm utgår](../MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22). Varje minispel definierar regler, deltagare, tidsgräns, resultat, belöning, återinträde och tillåtna effekter (föreslaget kontrakt).

## Spelen
Tio platser, varav en är torget med Would you rather (alltid först). Varje plats har [sitt fasta minispel](../SPELORDNING_SPEC.md#fast-minispel-per-plats-ägaren-2026-12-30-1231) (ägaren 2026-12-30).

| Minispel | Spec | Status |
|---|---|---|
| [Would you rather](would-you-rather.md) | finns | alltid först |
| [Julcharader](julcharader.md) | finns | beslutat |
| [Sorteringskampen](sorteringskampen.md) | finns | beslutat; ingår bland de tio (ägaren, 2026-12-23) |
| [Gissa tiden](tvaminuterskanslan.md) | finns | grundregler beslutade 2026-12-20; ingår bland de tio (ägaren, 2026-12-23) |
| [Rita-gissa](rita-gissa.md) (Pictionary) | finns | byggt, med bildkort (2026-12-27), bara i Bara minispel (#1231) |
| [Ballongtävling](ballongtavling.md) | finns | ett av de tio (ägaren, 2026-12-23), inte byggt |
| [Reaktionsfoto](reaktionsfoto.md) | finns | ett av de tio (ägaren, 2026-12-23), byggt: sex omgångar, röstning och collage (#529–#531) |
| [Säker på det? Muntligt](ska-vi-sla-vad.md) | finns | ett av de tio (ägaren, 2026-12-23), delvis byggt (#534) |
| [Säker på det? Fysiskt](ska-vi-sla-vad.md) | finns | ett av de tio (ägaren, 2026-12-23), inte byggt |
| [Bokstavsgröten](bokstavsgroten.md) | finns | ett av de tio (ägaren, 2026-12-23), byggt |
| [Paketet som sprängs](paketet.md) | finns | byggt (#1014), julpostkontoret i Hela spelet (#1285) |
| [Skridskoåkning](skridskoakning.md) | finns | byggd 2026-12-27, bara i Bara minispel (#1016) |
| [Skridskolopp](skridskolopp.md) | finns | byggt 2026-12-28 (#1107), frusna sjön i Hela spelet (#1284) |
| Nisserace på skridskor | saknas | stretch goal, inte i MVP, ingen knapp i utvecklingsvyn (beslut 2026-12-23) |


Specerna fylls på under grillningen. Varje svar skrivs in i specen direkt, så att det inte bara finns i chatten.

Tio minispel är bestämda (ägaren, 2026-12-23). Would you rather är först och Julcharader är med. Pictionary (rita-gissa) och Sorteringskampen är också med. Alla tio står i tabellen ovan. Ny spec för varje minispel frågas först om lagindelning, körsätt och tidsgräns ([Spelarantal](../SPELARANTAL_SPEC.md)).

## Tänd skärm (beslut 2026-12-28)
Alla minispel, även kommande, håller skärmen tänd på mobil och TV medan de pågår, också för den som väntar eller övar. Det sker för hela spelet i [awake.ts](../../../web/src/awake.ts); ett nytt minispel eller en ny sida utanför spelet får inte stänga av det.

## Berättarens skämt och tips (ägaren 2026-12-28, #1115)
Berättaren kan tilltala en viss nisse: nissenamnet och sedan en förinspelad replik. Aldrig hånfullt, och det ska fungera för små barn. Ett nytt minispel får sina repliker i [quips.ts](../../../server/src/quips.ts).

**Avbryter aldrig spelet** (ägaren 2026-12-28, [#1138](https://github.com/zaida-wiss/tomteland/issues/1138)):
- Berättaren säger repliken i farten. Inget pausas eller fördröjs, inga klockor eller turer påverkas och spelaren behöver inte göra något.
- TV:n skriver den som en liten textrad i nederkanten, med förnamnet först. Ingen ruta eller ny vy, inget stort namn, spelet flyttar sig inte och raden går inte att trycka på. Raden står kvar några sekunder.
- Mobilerna ändras inte av skämtet och ber inte om att man tittar upp. Repliken sparas i berättarloggen.
- Talar något annat på TV:n, eller får berättaren något nytt att säga, hoppas repliken över eller tystnar. Den spelas aldrig upp i efterhand.

Tolkningar, ej bekräftade:
- Högst en kommentar per omgång, lottad, aldrig samma två gånger i rad.
- Aldrig innan berättarens vanliga text är sagd, och den spelas inte om efteråt.
- Aldrig något hemligt: inga uppdrag, rätta svar, val eller satsningar.
- Tyst på resultatlistorna och under ballongtävlingen.

| Spel | Skämt när | Tips när |
|---|---|---|
| Julcharader | någon gissar rätt först | ingen har gissat efter 45 sekunder (till den som visar) |
| Would you rather | rätt gissning om kompisen avslöjas | någon inte har svarat efter 30 sekunder |
| Paketet | det smäller | – |
| Säker på det? | utfallet visas | den på tur inte har börjat efter 20 sekunder |
| Bokstavsgröten | första ordet löses | någon inte har löst något efter en minut |
| Rita-gissa | någon gissar rätt först | tavlan är tom efter 20 sekunder |
| Sorteringskampen | den första blir klar | – |
| Reaktionsfoto | – | någon inte har tagit sitt foto efter 20 sekunder |
| Gissa tiden, Ballongtävlingen | – | – |
| Skridskoloppen | se [skridskolopp](skridskolopp.md) och [skridskoåkning](skridskoakning.md) | |

## Valens ordning
Hemliga val ligger i blandad ordning på varje telefon och varje val, med samma funktion som i Would you rather (ägaren 2026-12-23). Skalor med naturlig ordning, till exempel misstanke 0–5 och insatsen 5, 10, 20, blandas inte (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #592.

## TV och mobil
TV:n presenterar minispelet för alla. Mobilen visar det varje spelare behöver för att utföra spelet, och bara i spelarens egen version, vuxen eller barn (beslut 2026-12-23).

## Yta och modal (ägaren 2026-12-26, #834)
Alla minispel, på både TV och mobil, ligger inte som en modal ovanpå spelet. Spelytan fyller så mycket skärm som möjligt, precis mellan navbarna uppe och nere. Gäller alla minispel, inte bara ett. Fokus på den större ytan (ägaren 2026-12-26, fråga 2 av 3): uppgiften står överst som vanlig text. Själva spelet ligger stort i mitten. Bara knappen till nästa steg har tydlig kant, och högst två knappar per skärm. All text ska vara läsbar enligt WCAG 2.2 AA.
Väntevy (ägaren 2026-12-26, fråga 3 av 3, förtydligad samma dag): gäller alla minispel. När en spelare har svarat får hen en bekräftelse: ”Ditt svar är inskickat. Titta på TV:n.” (ägaren 2026-12-27, #986). Egna uppgifter, till exempel den egna tiden eller satsningen, står kvar. Texten tar en mycket liten del av skärmen, och resten är den vackra bakgrunden. Ingen knapp med tydlig kant. Ersätter tidigare tolkning av väntevyn.

På TV:n fyller minispelets bakgrund hela skärmen, före start, under spelet och på resultatet, och det gäller även nya minispel (ägaren 2026-12-28, #1140). Se [designsystemet](../../design/DESIGN_SYSTEM.md#minispel-i-helskärm-ägaren-2026-12-28-1140).

## Acceptans
Testa 2–30 spelare, resultat, belöning, avbrott och återinträde. Verifiera rörelsesensorer på iOS/Android.

## Öppet
Detaljerade tävlingsregler, styrning, belopp, lika resultat och sensorfallback.

## 2026-12-18 – Kort utslagsomspel
Ett omspel vid lika resultat ska vara en kraftigt förkortad version av utslagsminispelet, aldrig ett helt ordinarie spel eller ett helt minispel i full längd. Endast kvarvarande förstaplacerade deltar. Minimera väntetiden för övriga spelare. Utslag efter ett minispel spelas i samma minispel, högst 60 sekunder (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #511. Utslaget i [finalen](../GAME_ENGINE_SPEC.md#utslagsminispel) slumpas bland de befintliga minispelen (beslut 2026-12-20).


Vid fortsatt oavgjort görs ett nytt utslag. Inget särskilt utslagsspel byggs.

Rita-gissa har inget utslag längre (ägaren 2026-12-27). Utslaget i Gissa tiden:

- Gissa tiden har ett [eget omspel](tvaminuterskanslan.md).

Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.

## Visningsläget (beslut 2026-12-26, #819)
Alla minispel går att spela från visningsläget, både i utvecklingsvyn och i förhandsvisningen (beslut enligt rekommendation, delegerat av ägaren 2026-12-26).

## Testgränser för #14
- Spelmotorns `play` och `view` verifierar regler, tillåtna kommandon, privat information, klocka, resultat och tomtepengar.
- Socket.IO testar gemensam start, nätavbrott, återanslutning och serverns klocka med TV och 2–30 spelare.
- Playwright provar vad deltagarna faktiskt ser och kan göra på TV:n och mobilerna i Chromium. Fysiska enheter testas separat.

## Paus
Det går inte att pausa under ett pågående minispel; där finns bara Lämna (beslut 2026-12-20). Nätavbrott pausar automatiskt, utom i [Gissa tiden](tvaminuterskanslan.md) och [Sorteringskampen](sorteringskampen.md).

## Före start
TV:n visar Snart minispel och vilka som saknas. Varje mobil visar en grön knapp med bock och texten Redo (beslut 2026-12-27, #967). Ingen nedräkning. Luren används bara för samtal. Samma utseende har Klar på utfallet, resultatlistan och vad som har hänt. Mobilen försöker vibrera eller spela en signal. Alla aktiva spelare måste vara redo innan klockan börjar gå. Alternativt kan redo spelare uttryckligen välja Starta ändå. Det kräver en strikt majoritet av alla kvarvarande spelare, inklusive frånkopplade. Den som inte är redo vid sådan start får följa charaden som åskådare. En mobil som tappar kontakten före start behöver bekräfta på nytt.

## Före varje runda (ägaren 2026-12-28, #1075)
Spel med flera rundor väntar på Redo inför varje runda: julcharader, Säker på det?, Reaktionsfoto, Sorteringskampen och Ballongtävlingen med flera grupper, paketet som sprängs, Rita-gissa. Skridskobanorna har i stället en [gemensam uppställning](skridskoakning.md#gemensam-uppställning-ägaren-2026-12-28-1159) före det första heatet. TV:n visar ”Omgång n av m” och vilka som väntas. Ingen klocka går, och rundans uppgift visas inte, förrän väntan är slut. I Would you rather är Redo knappen efter varje avslöjande.

Som före spelet (tolkning, ej bekräftad): alla kvarvarande väntas in, även frånkopplade, en strikt majoritet kan välja Starta ändå och TV:n kan hoppa över väntan. Fördelar går inte att använda mellan rundorna. I julcharaderna trycker man Klar på resultatet och sedan Redo.

## Namn (ägaren 2026-12-28, #1134)

Minispelen visar spelarens förnamn, inte nissenamnet. Visas båda står det egna namnet störst. Utan skrivet namn visas nissenamnet. Två med samma förnamn får nissenamnet efter en punkt, ”Kim · Bus-Nisse”. Se [beslutet](../../DECISIONS.md) för undantagen i mysteriet.

## Tidtagningens knappar (ägaren 2026-12-30, #1262)
Gäller alla moment där en spelare stoppar en klocka: [Gissa tiden](tvaminuterskanslan.md), [Sorteringskampen](sorteringskampen.md), [Ballongtävlingen](ballongtavling.md) och [Säker på det?](ska-vi-sla-vad.md). Ett nytt sådant moment får samma knappar (`web/src/KlockKnapp.tsx`).

- Barn har en grön knapp **Start** och sedan en röd **Stopp**.
- Vuxna har ingen Start. Klockan går igång av sig själv och de har bara röd Stopp.
- Färgen är aldrig ensam signal: Start har en pil, Stopp en fyrkant, och båda har texten.

Tolkningar, ej bekräftade:

- Barnets tid räknas från det egna trycket på Start, så att ett barn som trycker sent inte förlorar tid.
- Trycker barnet inte går klockan igång av sig själv, så att spelet inte kan fastna: tio sekunder efter den gemensamma starten, i Säker på det? 30 sekunder efter att satsningen har stängt. Knappen blir då Stopp.
- Den vuxnas klocka i Säker på det? går igång tio sekunder efter att satsningen har stängt, så att man hinner läsa uppdraget. TV:n och mobilen räknar ned.
- Tidsgränsen på sex minuter räknas från den gemensamma starten.
- ”Jag missade” stoppar också klockan och är därför röd, med sin egen text.

## Poäng på tid (ägaren 2026-12-30, #1218)
Ägaren: ”Ju snabbare du är, desto bättre poäng får du.” Ett poäng mindre varannan sekund: med två minuters speltid 80 direkt, 20 när tiden är slut och 0 om man inte klarar det. Poängen är spelarens tomtepengar. Någon pott delas inte. Ersätter ordningspoängen 80, 70, 60 (#1201) och potten efter placering i spelen nedan.

| Minispel | Tiden mäts | Speltid | Ett poäng mindre |
|---|---|---|---|
| [Julcharader](julcharader.md) | från att klockan går till rätt kort, per charad | 2 min | varannan sekund |
| [Rita-gissa](rita-gissa.md) | från att klockan går till rätt kort, per teckning | 2 min | varannan sekund |
| [Sorteringskampen](sorteringskampen.md) | till Stopp | 6 min | var sjätte sekund |
| [Ballongtävlingen](ballongtavling.md) | till Stopp | 6 min | var sjätte sekund |
| [Skridskoåkningen](skridskoakning.md) | till mål, per omgång | 1 min | varje sekund |
| [Skridskoloppet](skridskolopp.md) | till mål | 2,5 min | [egen regel med skären](skridskolopp.md#tid-och-tomtepengar-ägaren-2027-01-01-1396) |

Tolkning, ej bekräftad: vid annan speltid än två minuter sprids samma 80 till 20 över hela tiden. Tiden räknas i hela steg, och paus räknas inte.

## Lika många poäng i alla spel (ägaren 2026-12-30, #1241, #1242)
Ägaren: alla minispel ger poäng, ”ju mer rätt eller ju mer snabb” man är desto mer, och ”försök att justera så att det blir rättvist och alla spel ger ungefär lika många poäng”. Ersätter potten på 50 tomtepengar per spelare och beloppen i Would you rather och Säker på det?. Ett helt minispel ger högst 80 poäng och oftast 40–60. Poängen är tomtepengarna. Reglerna ligger i [timePoints.ts](../../../server/src/timePoints.ts) och vaktas av `server/src/balans.test.ts`.

| Minispel | Så räknas det |
|---|---|
| Julcharader, Rita-gissa | Poäng efter tiden för varje gissning, och hälften av bästa gissningen när man visar eller ritar. Allt läggs ihop och delas på det man hade chansen till: gissningar räknas hela, egna visningar halva |
| Sorteringskampen, Ballongtävlingen | Poäng efter tiden |
| Skridskoloppet | 1 per skär, 2 per diagonalt, högst 40. Den som når mål får 40 till 0 till efter tiden |
| Skridskoåkningen | Poäng efter tiden, snittet av de omgångar man åkte |
| Gissa tiden | Efter hur nära två minuter: 80 på sekunden, 20 vid en minuts fel eller mer. Sent stopp ger 0. Omspelet avgör bara vem som vinner |
| Bokstavsgröten | 4 poäng per löst ord eller mening, 5 för barn, högst 80 |
| Reaktionsfoto | Har man varit med på bild: 20, och upp till 60 till efter rösterna mot den som fick flest |
| Säker på det? | 80 delat på antalet turer man har, per klarad utmaning. Satsningarna är oförändrade |
| Paketet | Den som samlat flest sekunder får 80, de andra i förhållande till det |
| Would you rather | Per fråga: 3 för att svara, 5 för rätt gissning, 2 för att bli rätt gissad |

Tolkningar, ej bekräftade: alla siffrorna i tabellen. Paketet räknar fortfarande en poäng i sekunden under spelet, och sekunderna avgör vem som vinner, men i resultatlistan står de omräknade, annars får en stor grupp bara några få poäng var (ersätter att sekunderna står oförändrade i listan, #1285). Spelas ett spel två varv i Bara minispel läggs båda varven ihop.

## Alla får köra (ägaren 2026-12-30, #1288)
Alla som är med får göra spelets moment (visa, rita, hålla, åka, sortera eller stoppa sin tid) i varje minispel, även när man är många. I Bara minispel får var och en göra det minst två gånger. Bokstavsgröten och Paketet är undantagna från två gånger.

| Spel | När man är många | Bara minispel, två gånger |
|---|---|---|
| Julcharader, Rita-gissa | Så många turer att största laget hinner, minst sex | Dubbelt så många turer |
| Säker på det? | Sex lag, en tur var (lagen gör utmaningen tillsammans) | Två turer var, minst sex |
| Gissa tiden, Sorteringskampen, Ballongtävlingen, Skridskoloppet | Alla är med | Spelet en gång till, poängen läggs ihop |
| Skridskoåkningen | Två i taget, alla åker två gånger, en gång per varv från 12 spelare | Spelet en gång till från 12 spelare |
| Paketet | Fler omgångar än tre bara om någon ansluten aldrig har hållit paketet | Undantaget |
| Would you rather, Reaktionsfoto, Bokstavsgröten | Alla samtidigt | Egna omgångar, inget ändrat |

Förvalt får alla köra, hur lång tid det än tar. Före spelet kan den som styr TV:n (eller har [TV-kontrollen](../MOBIL_SPEC.md)) välja, båda valen frivilliga och diskreta på ”Snart minispel”:
- **Kortare spel:** bara när det blir fler än sex turer eller två varv. Sex turer, eller ett varv. De som inte fick visa eller rita går först nästa gång.
- **Välj vilka som ritar eller visar** (Julcharader och Rita-gissa): alla är valda från början. De som väljs bort gissar bara.

Tolkningar, ej bekräftade: poängen och tomtepengarna i Bara minispel behålls mellan de två varven, och resultatlistan visas efter varje varv. Lagindelningen över tio spelare i Julcharader och Rita-gissa och lagen i Säker på det? från sju spelare är kvar som förut, fast ägaren säger att lag inte ska väljas automatiskt. Det är en öppen fråga. Valet av ritare gäller tills man går tillbaka till menyn.

## Resultat och poäng (beslut 2026-12-24)
Ändrat 2026-12-27 (#760):
Efter varje avslutat minispel kommer en skärm i taget. Listor och annat som gäller alla visas bara på TV:n. Mobilen visar det egna resultatet och ”Titta på TV:n” (ägaren 2026-12-27, #981):

1. **Utfallet**, minispelets egen vy (tider, ord, vinnare). Tolkning: utfallet behålls som egen skärm.
2. **Resultatlistan**: [resultattabellen](#resultattabellen-ägaren-2026-12-28-1101) med vad var och en kammade hem i minispelet.
3. Sedan de tre minuterna efter minispelet, utan minispelets utfall, och auktionen. Efter Would you rather kommer resultatlistan, sedan [vad som har hänt](../SPELORDNING_SPEC.md#vad-som-har-hänt-beslut-2026-12-27-946), sedan auktionen.

På utfallet och listan trycker alla Klar, och TV:n visar överst vilka som inte har gjort det. Alla anslutna räknas, så en frånkopplad spelare stoppar ingen, och TV:n kan alltid gå vidare. Ingen tidsgräns. Inget byter skärm av sig självt. Poäng visas inte mellan rundor eller frågor.

Under tabellen står vem som har använt vilken fördel (ingenting om ingen har gjort det) och vem som har köpt nissesamtal på platsen ([ärende #495](https://github.com/zaida-wiss/tomteland/issues/495)). Aldrig vem som var målet, vem man ringde eller vad som sades.

## Resultattabellen (ägaren 2026-12-28, #1101)
Gäller alla minispel, även framtida: allt som listar spelares resultat på TV:n, efter en omgång eller efter minispelet, använder samma tabell (`web/src/Resultattabell.tsx`) med samma utseende. Ett nytt minispel läggs till i `web/src/Resultattabell.test.tsx`, som fäller tills dess.

- En rad per spelare. Kolumnerna är Plats, Spelare (ansikte och namn) och Poäng. Det som hör till minispelet (tid, röster, lösta ord, satsning) står under namnet.
- Poängen är bara det spelaren kammade hem i minispelet. Ingen totalsumma i spelet visas.
- Utseendet (#1103): mörkblå tavla i ägarens ram med rosett, rubriken Resultat och ett kort per spelare. Plats 1–3 har guld-, silver- och bronsmedalj och kort i samma ton, övriga siffran och ett isblått kort. Färgen är aldrig ensam signal, och texten klarar WCAG 2.2 AA.
- Spelarens eget namn står störst, nissenamnet litet inom citattecken.
- Porträttet är nissens huvud med hela luvan, stående 3:4, utan cirkel eller ram. Ansiktet är lika stort för alla.
- Tavlan står direkt mot platsens bakgrund, utan panel bakom, och fyller nästan hela bredden. Platsens namn står på tavlan; i Bara minispel står minispelets rubrik ovanför.
- Varje minispel avslutas med tabellen. Kort och scener mellan omgångarna visar ingen totalsumma.
- Bara på TV:n. Mobilen visar det egna och ”Titta på TV:n” (#981).
- Alla 2–30 spelare syns utan skroll i 1280 × 720 och 960 × 540. Korten läggs i en spalt upp till 3 spelare, två upp till 12, tre upp till 24 och fyra därefter, och blir tätare från 9.
- Använda fördelar står under tabellen. Har ingen använt någon står ingenting.

## Gemensamma tidsgränser och avslutning (beslut 2026-12-20)
Tidsbaserade minispel ska normalt ha en maximal speltid, definierad per minispel. Undantag kräver ett uttryckligt beslut. Sorteringskampens maximala speltid är sex minuter (360 sekunder) per omgång, utöver förberedelse och nedräkning (beslut 2026-12-24); ej slutfört uppdrag vid tidsgränsen ger 0 tomtepengar.
Efter varje avslutat minispel visas på TV:n vilka deltagare som får belöning och hur många tomtepengar var och en får. Mobilen visar bara det egna (#981). Spelpanelen uppdateras med den totala potten efter utdelningen. Reglerna för [poäng](#lika-många-poäng-i-alla-spel-ägaren-2026-12-30-1241-1242) och tomtepengar gäller; inget separat poängsystem införs. Utdelning får inte dupliceras vid omladdning eller återanslutning (acceptanskrav).
Öppet: exakt presentation och animation, manuell eller automatisk övergång, samt hantering och placering av deltagare som når tidsgränsen utan att slutföra uppgiften.

## Julmusik (beslut 2026-12-28, #1109)
Julmusik hörs i bakgrunden på TV:n genom hela spelet och under samtliga minispel, även nya. Inget minispel får stänga av den; bara TV:ns ljudknapp gör det. Den börjar vid första trycket på TV:n och sänks medan berättaren eller ett annat talklipp hörs. Ett nytt talklipp anropar `duckWhile` i [julmusik.ts](../../../web/src/julmusik.ts). Mobilerna och tittarlänken spelar ingen musik. Melodierna och deras ursprung står i [ljudmappens anteckning](../../../web/public/audio/README.md#julmusiken).

## Alla är klara (ägaren 2027-01-02, #1408)

Ägaren: ”Är alla klara så går vi alltid vidare i spelet.” Har alla anslutna spelare gjort sitt väntar spelet aldrig ut klockan. En frånkopplad spelare väntas inte in, utom i Gissa tiden och Sorteringskampen, där klockan går även när mobilen är borta. Gäller även nya minispel.

## TV:n läser upp (ägaren 2027-01-02, #1407)

TV:n läser av sig själv upp det som gäller alla, när det visas. TV:ns ljudknapp i marginalen stänger av det. Mobilen läser bara efter ett tryck. I koden: `auto` på `ReadAloud`, bara i TV-vyer. Namn, poäng och tomtepengar läses inte upp.
