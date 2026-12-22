# Historik 2026 – 20 december, del 1

[Beslut och senare ändringar](DECISIONS.md)

## 2026-12-20 – Gissningsavgift, tidpunkt och saldo (godkänt av ägaren, ärende #13)
Detta fastställer det som "Reviderad gissningskostnad" (2026-12-18) lämnade öppet.
- **Belopp:** en tidig gissning (före finalen) kostar 20 tomtepengar. Det är lika mycket som sista plats får av en pott på 200 (10 %), så att även sista plats har råd att gissa efter ett minispel.
- **Tidpunkt:** avgiften dras när spelaren skickar in gissningen, inte när den bedöms. Spelaren ser kostnaden före sista tryck.
- **Otillräckligt saldo:** har spelaren färre än 20 tomtepengar kan hen inte göra en tidig gissning förrän saldot räcker. Finalgissningar är gratis, så ingen stängs ute från att kunna vinna.
- **Båda tidiga försöken kostar lika:** äldre texten "andra gissningen är riskfri" gäller inte längre. Det senaste beslutet om fast avgift gäller för båda tidiga försöken.
- **Inga försök kvar:** gissningsknappen visas grå med texten "Inga försök kvar" i stället för att döljas, så att spelaren förstår varför den är avstängd (följer `docs/design/DESIGN_SYSTEM.md` om tillgängliga namn).
- Öppet: utslagsminispelet vid lika saldo, vad TV:n visar i finalen och mobilens gissningsvy.

## 2026-12-20 – Utslagsminispel, finalens TV-ordning och gissningsvyn (godkänt av ägaren, ärende #13)
- **Utslagsminispel:** vid lika högsta saldo bland spelare med helt rätt slutgissning slumpas ett av de befintliga minispelen. Bara de lika spelarna deltar. Blir det oavgjort igen slumpas ett nytt minispel tills en spelare vinner. Inget nytt minispel byggs för detta.
- **TV:n i finalen:** efter den förseglade inlämningen visas i ordning: vinnaren, lösningen (skyldig, föremål, plats, motiv), hur ledtrådarna hänger ihop, och sist alla spelarprofiler.
- **Mobilens gissningsvy:** fyra val på en skärm (skyldig, föremål, plats, motiv) och sedan en bekräftelseruta, till exempel "Gissa för 20 tomtepengar? Du har X försök kvar". I finalen står "Gratis, förseglad".

## 2026-12-20 – Utseendet: stil, material, placering, knappar och ikoner (godkänt av ägaren, ärende #133)
Åtta frågor ur grillningen av utseendet, alla godkända med rekommenderat svar.
1. **Stil:** tecknad verklighetstrogen stil gäller. 3D-sagostilen (2026-12-16) och "sagolika 3D-illustrationer" för ikoner gäller inte längre.
2. **Material:** alla paneler och skyltar på TV och mobil är frostat glas. Pergament och trä finns kvar som färger i illustrationer men inte som panelmaterial. Ärende #83 byter rubrik till "frostade skyltar".
3. **Berättaren** sitter nere till vänster (koden och designspecen stämmer; noteringen "nere till höger" i beslutet 2026-12-19 om ramen var fel).
4. **Två spelarlistor på TV:n:** en kompakt lista uppe i mitten som alltid syns, och en stor spelarpanel som bara visas i lobbyn och mellan minispel.
5. **Mobilens huvudknapp** är guld. Grönt betyder bara klar eller ansluten (✓), rött betyder varning eller att lämna. "Stora gröna knappar" i designspecen gäller inte längre.
6. **Mobilen har en huvudknapp** med kort text (Klar eller Nästa). Pausa, Lämna, Spelbok och Gissa blir diskreta symbolknappar med tillgängligt namn. Bakåtpil stryks tills navigeringen är beslutad. Att bygga om mobilen så är ännu inte gjort.
7. **Tomtepengar** visas som mynt med siffra, aldrig som ordet i synlig text. Mobilens saldo följer inte det i dag (ärende #134).
8. **Emoji** får användas som tillfälliga symboler tills ritade ikoner finns (#82). Det räknas inte som avvikelse från stilen.

Rättat i samma ändring: `docs/design/DESIGN_SYSTEM.md` (ramens material, spelarlistans plats, mobildelen, emoji-undantaget), `docs/design/CHARACTERS.md` och `GAME_SPEC.md` (stil), och `GLOSSARY.md` (fyra nya begrepp).
Inte avgjort här: titelskyltens plats på TV:n, nissarnas antal och kön (32, 30 eller 60 i olika dokument), typsnitt och TV:ns textstorlekar.

## 2026-12-20 – Ordet "ekonomi" används inte om spelet (godkänt av ägaren, ärende #133)
Allt som rör pengar i spelet (intjäning, köp, bud, avgifter, saldo) kallas **tomtepengar**. Ordet "ekonomi" används inte om spelet, eftersom det förväxlas med vad det kostar att driva projektet; det kallas **kostnad (drift)**. Regeln står i `GLOSSARY.md`. Levande specar (`GAME_SPEC.md`, `TECH_SPEC.md`) är rättade. Äldre loggposter ovan är historik och är orörda.

## 2026-12-20 – `stage` till `dev` bara för färdig funktion, och mergade grenar raderas (godkänt av ägaren)
- `stage` samlar löpande arbete. Till `dev` mergas först när en hel funktion eller tydlig förbättring är klar och märks i spelet, inte efter varje merge till `stage`.
- Alla grenar som är mergade till `stage` eller `dev` raderas på GitHub (och lokalt). Regeln står i `AGENTS.md`.

## 2026-12-20 – Manuell städning av mergade grenar (godkänt av ägaren)
Agenternas sessioner kan inte radera grenar (proxyn nekar). Därför finns arbetsflödet `.github/workflows/stada-grenar.yml`, som ägaren startar för hand under Actions. Standard är torrkörning; `radera: true` raderar grenar som redan är mergade till `stage` eller `dev` (även squash-mergade), aldrig `main`, `dev`, `stage`, skyddade grenar eller grenar med öppen PR.

## 2026-12-20 – Startsaldot är noll tomtepengar (godkänt av ägaren, grillrunda tomtepengar)
Varje spelare börjar med 0 tomtepengar. Allt tjänas i minispel (pott 50 per spelare, 40/30/20/10 %). Gissningsavgiften är oförändrat 20. Att Julcharader i dag bara ger 1 tomtepeng (`server/src/charades.ts`) stämmer inte med beslutet om potten och rättas i #17.

## 2026-12-20 – (ersatt av posten nedan; ordet minirunda används inte längre, se ”Tur” i ordlistan) När potten delas ut: efter minirunda när minispelet bestämmer värdet (godkänt av ägaren, grillrunda tomtepengar)
Delas ett minispel i minirundor (till exempel Julcharader, en tur per spelare) och minispelet bestämmer i förväg vad varje minirunda ger, delas den rundans pott ut direkt efter minirundan. Vet man inte värdet förrän minispelet är slut, delas potten ut först då. Varje minispel anger själv vilket som gäller.
- Öppet: om varje minirunda får en egen full pott på 50 per spelare, eller om minispelets pott på 50 per spelare delas upp på minirundorna.

## 2026-12-20 – Potten delas ut en gång, när hela minispelet är slut (godkänt av ägaren; ersätter posten ovan om utdelning per tur)
Allt delas ut efter varje minispel, inte efter varje tur. Ett minispel med flera turer (till exempel Julcharader, en tur per spelare) har en enda pott på 50 tomtepengar per spelare (200 med fyra), som delas 40/30/20/10 % när hela minispelet är slut. Det gör att frågan om full pott per tur faller bort. Gissningsavgiften är oförändrat 20.

## 2026-12-20 – Kahoot-lik ställning efter minispelet (godkänt av ägaren, grillrunda tomtepengar)
Efter ett minispel visas en animerad ställning i Kahoot-stil som visar placeringen i just det minispelet. Ställningen är bara en visning, inte en egen valuta: det finns fortfarande inga poäng, bara tomtepengar, som delas ut när hela minispelet är slut. Ställningen visas inte efter varje tur.
- Förslag, inte beslut: gissning på mysteriet är stängd medan ett minispel pågår, så att fokus ligger på minispelet. Väntar på ägarens ja.

## 2026-12-20 – Gissning stängd under minispel, och tom mobil medan TV:n berättar (godkänt av ägaren, grillrunda tomtepengar)
- **Gissning under minispel:** gissning på mysteriet är stängd medan ett minispel pågår (det går inte att trycka på). Gissningen görs mellan minispelen. Ersätter förslaget i posten ovan.
- **Tom mobil:** när TV:n går igenom spelregler eller berättaren (älven) talar ska mobilen vara så tom som möjligt, utan knappar och utan något att komma åt. Mobilen visar bara en transkription av det TV:n säger.
- **Gemensam text:** all text som är lika för alla ska stå på TV:n och läsas upp. Minimalt med text och minimalt med saker som tar fokus på mobilen.
- Gäller medan man ska titta på TV:n. Detta skärper Q6 (mobilens symbolknappar) för just de ögonblicken; designspecen är uppdaterad.
- Öppet: om Pausa och Lämna ska nås även då, hur transkriptionen visas, och vilka privata ögonblick (egna ledtrådar, hemliga uppdrag) som får bryta tystnaden.

## 2026-12-20 – Pausa och Lämna på den tomma mobilen (godkänt av ägaren, ersätter öppen punkt i posten ovan)
Pausa och Lämna finns kvar även när mobilen är tom, men som pyttesmå symbolikoner. Före Lämna visas en bekräftelseruta med en kontrollfråga som spelaren måste godkänna. Designspecen är uppdaterad.
- Öppet: om Pausa också ska ha en bekräftelseruta, och själva texten i kontrollfrågan.

## 2026-12-20 – Ingen paus mitt i ett minispel (godkänt av ägaren)
Det går inte att pausa medan ett minispel pågår. Då finns bara Lämna (som pyttesmå ikon, med bekräftelseruta). Pausa finns i övriga ögonblick enligt posten ovan. Designspecen är uppdaterad.
- Öppet: om Pausa utanför minispel ska ha bekräftelse, och hur nätavbrott i minispel hanteras (där pausas redan alla enligt GAME_SPEC.md).

## 2026-12-20 – Ordet minirunda ersätts av tur (godkänt av ägaren)
Ordet minirunda används inte. En spelares del av ett minispel kallas tur. Huvudrunda, minispel och tur är definierade i `GLOSSARY.md`.

## 2026-12-20 – Omgång och tur (godkänt av ägaren, förtydligar posten ovan)
Ett minispel kan ha flera **omgångar**, och i en omgång är det olika spelares **tur**. Ordet minirunda används inte. Omgång är inte samma sak som spelomgång (hela spelet). Potten delas fortfarande ut först när hela minispelet är slut. Definierat i `GLOSSARY.md`.

## 2026-12-20 – Ett minispel per huvudrunda (godkänt av ägaren, grillrunda tomtepengar)
Varje huvudrunda har exakt ett minispel. Det ersätter "minst ett" i posten 2026-12-16. Efter tre huvudrundor har en spelare alltså tjänat 20–80 tomtepengar innan gissning öppnas i runda 4.
- Ett minispel kan spelas en spelare i taget (turer i omgångar) eller i lag. Det är en spelform inom ett minispel och ändrar inte antalet minispel.
- Öppet: hur potten (50 per spelare, 40/30/20/10 %) delas när ett minispel spelas i lag, och om "såvida det inte är…" avsåg något annat än spelformen.

## 2026-12-20 – Spel i stället för spelomgång (godkänt av ägaren)
Hela spelet, från rum till avslöjande, kallas **spel**. Ordet spelomgång används inte, eftersom det förväxlas med omgång i ett minispel. Levande specar (`GAME_SPEC.md`, `docs/specs/`) och ordlistan är rättade; äldre loggposter och en kodkommentar i `server/src/server.ts` är orörda.

## 2026-12-20 – Pott när ett minispel spelas i lag (godkänt av ägaren, grillrunda tomtepengar)
Spelas ett minispel i lag delar bara det vinnande laget potten (50 tomtepengar per spelare i spelet), lika mellan dem som tar del av vinsten. Man måste klara uppdraget för att få del av vinsten; att bara vara med räcker inte. Förlorarlaget får ingenting. Detta är ett undantag från att alla får något i minispel där spelarna konkurrerar var för sig, där placeringsandelarna 40/30/20/10 % gäller oförändrat.
- Öppet: vad det innebär att "klara uppdraget" för en enskild spelare i ett lagspel, och vart den andel går som tillhör en lagmedlem som inte klarade det (förslag: den delas lika mellan lagkamraterna som klarade det).
- Öppet: oavgjort mellan lag, och hur lagen bildas.

## 2026-12-20 – Hela potten delas alltid ut i lagspel (godkänt av ägaren, förtydligar posten ovan)
I ett lagspel delas hela potten alltid ut, lika, till det vinnande laget. Inget försvinner. En lagmedlem som inte klarat uppdraget får ingen andel; hens andel delas lika mellan lagkamraterna som klarade det.
- Öppet: vad "klara uppdraget" betyder för en enskild spelare i ett lagspel; om ägarens ord "till laget" också avsåg lagmedlemmar som inte klarat det (då gäller i stället lika delning mellan alla i laget).
- Öppet: oavgjort mellan lag, och hur lagen bildas.

## 2026-12-20 – Avrundning i lagspel (godkänt av ägaren, förtydligar posten ovan)
Varje spelares andel är ett helt antal tomtepengar. Andelen avrundas nedåt, så att utdelningen aldrig blir större än potten men är så nära potten som möjligt. Samma avrundning som i övriga minispel (”decimaler avrundas nedåt”). Exempel: pott 200 delas lika på tre i vinnarlaget, 66 var, 198 delas ut och 2 försvinner.

## 2026-12-20 – Alla i vinnarlaget får lika mycket (godkänt av ägaren, ersätter tolkningen i posterna ovan)
I ett lagspel delas potten lika mellan alla spelare i vinnarlaget som har tävlat, oavsett hur det gick för den enskilda spelaren. Vissa lagtävlingar bygger på att någon offrar sig för en annan, och det ska inte straffas. Det gäller alltså inte att den enskilde "klarat uppdraget"; det är lagets resultat som räknas. Hela potten delas ut, avrundat nedåt per spelare enligt posten ovan. Förlorarlaget får ingenting.
- Öppet: hur lagen bildas, oavgjort mellan lag, och vad som gäller för en lagmedlem som lämnat eller kopplat från under minispelet.

## 2026-12-20 – Lagen slumpas (godkänt av ägaren)
När ett minispel spelas i lag slumpar spelet lagen, så lika stora som möjligt.
- Öppet: lagindelning vid udda antal spelare (till exempel tre), oavgjort mellan lag, och vad som gäller för en lagmedlem som lämnar eller kopplar från under minispelet.

## 2026-12-20 – Antal lag beror på antalet spelare, och önskan om upp till 30 spelare (grillrunda tomtepengar)
- **Beslutat (ägaren):** i lagspel är det inte alltid två lag. Antalet lag beror på hur många spelare som är med (två, tre, fyra eller fler lag). Lagen slumpas fortfarande av spelet. Exakta regler för antal lag per antal spelare återstår.
- **Önskan, inte avgjort:** ägaren vill ändra gränsen för MVP och bygga för upp till 30 deltagare samtidigt. Gällande beslut är MVP 2–4 spelare, med arkitektur förberedd för 30 (posterna 2026-12-16). Omfattningen är inte bekräftad och beslutet i posterna 2026-12-16 gäller tills ägaren bekräftar.
- **Följder att avgöra innan ändringen görs:** pottfördelningen är bara definierad för 2–4 spelare (40/30/20/10 %), TV:ns spelarlista och stora spelarpanel, hur många som kan gissa mysteriet och hur finalen avgörs med många vinnare, lagbildning vid många spelare, och hur många nissar som behövs (30 finns beslutade).

## 2026-12-20 – MVP stödjer 2–30 spelare (godkänt av ägaren; ersätter MVP-gränsen 2–4 i posterna 2026-12-16)
Ägaren valde att höja MVP direkt till 2–30 deltagare samtidigt, i stället för 2–4 med arkitektur för 30 senare. Specarna (`GAME_SPEC.md`, `docs/specs/`) är rättade från 2–4 till 2–30. Äldre loggposter är historik.
Följderna avgörs en i taget i grillrundan om tomtepengar och design, och tills dess gäller reglerna nedan bara för 2–4 spelare:
1. Pottfördelning för 5–30 spelare (nu definierad bara för 2–4).
2. TV:ns spelarlista och stora spelarpanel för många spelare.
3. Hur många som kan gissa mysteriet, och hur finalen avgörs med många helt rätta eller många spelare.
4. Antal lag per antal spelare, och udda antal spelare.
5. Test av stora grupper (e2e, belastning) och serverkapacitet på gratisnivåer.

## 2026-12-20 – Alla får något vid 5–30 spelare (godkänt av ägaren: principen; formeln är förslag)
**Beslutat:** vid 5–30 spelare ska alla spelare få en del av potten i ett minispel (inte bara de bästa).
**Förslag, inte beslut:** linjär nedtrappning efter placering. Plats 1 får N delar, plats 2 får N−1, och så vidare till plats N som får 1 del; potten är 50 tomtepengar per spelare, andelarna avrundas nedåt. Fördelningen för 2–4 spelare ändras inte. Exempel: 10 spelare, pott 500 ger 90, 81, 72, 63, 54, 45, 36, 27, 18, 9; 30 spelare, pott 1500 ger 96 till plats 1 och 3 till plats 30. Väntar på ägarens ja till formeln.

## 2026-12-20 – Pottfördelning vid 5–30 spelare: vinnaren får 50 % (godkänt av ägaren; ersätter förslaget ovan om ren linjär trappa)
Vid 5–30 spelare gäller i ett minispel som spelas var och en för sig:
- Plats 1 får **50 %** av potten (50 tomtepengar per spelare).
- De övriga 50 % delas på platserna 2 till N i en linjär trappa: plats 2 får N−1 delar, plats 3 får N−2 delar, och så vidare ner till 1 del för plats N. Alla får något.
- Andelarna avrundas nedåt till hela tomtepengar. Delad placering delar lika på de upptagna placeringarnas andelar, som tidigare beslutat.
- Exempel: 10 spelare, pott 500: 250, 50, 44, 38, 33, 27, 22, 16, 11, 5. 30 spelare, pott 1500: 750, 50, 48, 46 … 3, 1.
- Fördelningen för 2–4 spelare (60/40, 50/30/20, 40/30/20/10 %) ändras inte. Lagspel följer posten om lagspel.
- Öppet: fördelningen för precis fem spelare är den formeln ger (125, 50, 37, 25, 12); om ägaren vill ha en jämnare övergång mellan 4 och 5 spelare (vinnare 40 % vid fyra, 50 % vid fem) avgörs senare.

## 2026-12-20 – Vinnarens andel: behåll hoppet mellan fyra och fem spelare (godkänt av ägaren)
Fördelningen för 2–4 spelare (60/40, 50/30/20, 40/30/20/10 %) och för 5–30 spelare (plats 1 får 50 %, resten linjärt) gäller var för sig. Hoppet i vinnarens andel mellan fyra spelare (40 %) och fem (50 %) behålls, eftersom det är enklast. Principen från ägaren: det ska vara klart bättre att vinna, komma tvåa och trea än att komma sist, och alla som klarat uppdraget får något.

## 2026-12-20 – TV:ns spelarlista vid många spelare: alla syns (godkänt av ägaren)
Medan man spelar ska alla spelare synas på TV:n, även med upp till 30 spelare. Den kompakta spelarlistan visar alla som små porträtt i ett rutnät som växer med antalet spelare. Ingen göms bakom ett "+N". Designspecen är uppdaterad.
- Öppet: porträttstorlek vid 30 spelare, om namn och tomtepengar visas när det är många (läsbarhet på avstånd), och hur rutnätet samspelar med berättaren nere till vänster och titelskylten.

## 2026-12-20 – Placeringsnummer i kanten av spelarrutnätet (godkänt av ägaren, tillägg till posten ovan)
Rutnätet med spelare på TV:n har placeringsnummer i kanten av varje rad, så att man förstår hur raderna går. Designspecen är uppdaterad.
- Öppet: vad placeringen baseras på (saldo av tomtepengar, eller placering i senaste minispelet), om raderna sorteras efter placering, och om placeringen alltid är synlig eller bara efter ett minispel. Notera att tomtepengar inte läses upp enligt tidigare beslut, och att bara en Kahoot-lik ställning visas efter minispelet.

## 2026-12-20 – Vad som avgör vem som vinner, bekräftat av ägaren
I första hand vinner den som gissat mysteriet rätt. I andra hand, om flera gissat rätt, vinner den som har mest tomtepengar. Ställningen eller rutnätet på TV:n avgör inte vinsten. Detta bekräftar posterna om "Gissning och vinst" (utslagsminispel vid exakt lika saldo gäller som tidigare).
- Öppet: vad ställningen i spelarrutnätet visar (saldo av tomtepengar, en separat nissepoäng, eller ingen).

## 2026-12-20 – Poängställningen räknas i tomtepengar (godkänt av ägaren, avgör den öppna punkten ovan)
Spelarrutnätet på TV:n är en poängställning där spelaren med mest tomtepengar står överst, med placeringsnummer i kanten. Poängen räknas i tomtepengar; det finns ingen separat nissepoäng, så "inga poäng, bara tomtepengar" står kvar. Ställningen avgör inte vem som vinner (det gör rätt gissning på mysteriet), men saldot ger en fördel: det avgör när flera gissat rätt. Designspecen och ordlistan är uppdaterade.
- Öppet: om saldot visas som siffra (mynt med siffra) eller bara som ordning, och om ställningen alltid är synlig eller bara mellan minispel (spelarna kan annars se vad som återstår av andras gissningar via saldo).

## 2026-12-20 – Gissningsstatus syns för alla (godkänt av ägaren)
I poängställningen på TV:n ska alla kunna se om en spelare har gissat och hur många gissningar hen har kvar (0–2). Det påverkar vilka som köper fördelar. Det som visas är bara status och antal, aldrig vad någon gissat; antal rätta delar vid fel är offentligt som tidigare beslutat. Designspecen är uppdaterad.
- Öppet: hur det ritas (symbol per gissning, till exempel en eller två markeringar, och hur det samspelar med de små porträtten vid 30 spelare), och om saldot visas som siffra (fråga 15).

## 2026-12-20 – Spelarkortets utseende och att saldot syns för alla (godkänt av ägaren, avgör fråga 15)
- **Saldot syns för alla** som mynt med siffra i poängställningen (alternativ B i fråga 15), tillsammans med placeringsnummer och gissningsstatus.
- **Stående kort** i stället för liggande: rad 1 större profilbild så att man ser vilken nisse det är; rad 2 anslutningsprick (grön/röd, "tillgänglighetsprick") före namnet; rad 3 tomtepengar (mynt med siffra) och antal gissningar kvar. Gäller spelarpanelen under pågående spel. Designspecen är uppdaterad.
- Tolkning att bekräfta: "på rad 3" avser kortets tredje rad (tomtepengar och gissningar). Prickens betydelse är anslutning (grön/röd) enligt designspecen.
- Öppet: kortens storlek vid 30 spelare (rutnätets rader och läsbarhet på avstånd), och hur gissningar kvar ritas (symbol per försök).

## 2026-12-20 – Gissningar kvar ritas som symbol med siffra (godkänt av ägaren, avgör fråga 16)
Antal gissningar kvar visas på spelarkortet som en symbol med siffran i mitten (0–2). Har spelaren inga gissningar kvar är symbolen grånad (släckt). Designspecen är uppdaterad.
- Öppet: själva symbolen (emoji är tillfälliga ikoner enligt tidigare beslut) och kontrast på den grånade symbolen enligt tillgänglighetskraven.

## 2026-12-20 – Lagspel vid udda antal spelare (godkänt av ägaren)
Spelet slumpar lagen så lika stora som möjligt. Vid udda antal spelare blir något lag en spelare större. Potten är oförändrat 50 tomtepengar per spelare i spelet och delas lika mellan alla i vinnarlaget, så ett större vinnarlag får lite mindre per person. Detta gäller för alla antal lag.
- Öppet: vad som gäller för en lagmedlem som lämnar eller kopplar från under ett minispel, och oavgjort mellan lag.

## 2026-12-20 – Lagmedlem som lämnar eller kopplar från (godkänt av ägaren)
En lagmedlem som lämnar eller kopplar från under ett lagspel räknas fortfarande som med i laget. Vinner laget får hen sin lika andel av potten, eftersom alla som har tävlat får lika mycket och ingen ska straffas för att någon offrar sig. Den som aldrig hunnit tävla får ingen andel. Minispelet pausas inte av att en enskild lagmedlem kopplar från (nätavbrott i tävling hanteras som tidigare beslutat).
- Öppet: oavgjort mellan lag.

## 2026-12-20 – Bara anslutna spelare räknas inför ett minispel (godkänt av ägaren)
Inför varje minispel räknas bara spelare med grön prick vid namnet (anslutna). Pausade eller ej tillgängliga spelare räknas inte. Väljer spelarna att starta utan en spelare ("Starta ändå") slumpas den spelaren inte in i något lag och räknas inte med i det antal som ska delas upp i lag, och inte i antalet för potten (50 tomtepengar per spelare som deltar) eller för placeringsandelarna. Detta gäller vid minispelets start; regeln om att en lagmedlem som kopplar från under pågående minispel räknas kvar står kvar.
- Öppet: vad som händer med spelaren som var utanför minispelet när hen kommer tillbaka (hen står över det minispelet, får ingen pott, och är med i nästa).

## 2026-12-20 – Oavgjort mellan lag: kort omtävling (godkänt av ägaren)
Blir det oavgjort mellan lag i ett lagspel spelas en kort omtävling mellan de lag som är lika, i en kraftigt förkortad version av samma minispel (som tidigare beslutat för omspel: aldrig ett helt minispel). Hela potten delas sedan ut till vinnarlaget enligt posterna ovan. Detta avslutar de öppna frågorna i grillrundan om tomtepengar.
- Öppet: om omtävlingen också blir oavgjort (förslag: ny kort omtävling tills ett lag vinner, som utslagsminispelet).

## 2026-12-20 – Ej tillgänglig spelare i ett minispel i turordning (godkänt av ägaren, tillägg till posten om anslutna spelare)
Är en spelare inte tillgänglig under ett minispel som spelas en i taget (till exempel Julcharader) räknas hen inte in: hen får ingen tur, inga samtal och inga uppgifter. Spelaren är bara med och får instruktioner på mobilen först när hen är tillgänglig i spelet igen. Spelet väntar inte på hen.
- Öppet: vad en spelare som missar sin tur får i resultat och pott (förslag: hen placeras sist i det minispelet och får sista platsens andel, så att potten och antalet deltagare inte ändras mitt i spelet), och om en missad tur kan tas igen när hen är tillbaka.

## 2026-12-20 – Slumpad rollfördelning och jämn aktivitet över hela spelet (godkänt av ägaren)
I alla minispel gäller att inte alla gör allt: spelet slumpar vem som gör vilken del. I lagspel slumpas det inom laget vem som gör uppgiften (i Julcharader den som gestaltar). Över hela spelets gång ska aktiviteten bli ungefär lika för alla spelare, så slumpen ska vägas så att den som varit mindre aktiv oftare får en uppgift senare.
- **Obekräftat (sagt i samtalet, inte skrivet av ägaren):** Julcharader har högst 8 omgångar oavsett antal spelare, ibland färre, i snitt ungefär 2 omgångar per lag. Då är det bara laget som gissar, och en slumpad lagmedlem försöker berätta vad nissen gör eller ska säga. Väntar på ägarens bekräftelse innan det räknas som beslut.
- Öppet: hur jämn aktivitet mäts och vägs (antal uppgifter per spelare över hela spelet), och hur det samspelar med att frånvarande spelare inte får någon tur.

## 2026-12-20 – Förslag, inte beslut: "Would you rather" före spelet styr roller (ägarens idé, grillas)
Idé från ägaren: innan spelet börjar spelas ett "Would you rather" med jultema som avslöjar personligheter. Svaren används sedan för att utse vem som gör charader och andra minispel, till exempel vem som gärna gör saker inför publik och vem som absolut inte vill det. Gruppens samlade svar visas i procent, men ingen får veta vem som svarat vad.
- Hänger ihop med de beslutade frågeställningarna om personligheter i början och med posten om slumpad rollfördelning och jämn aktivitet.
- Att väga mot innan beslut: tidigare beslut att quizsvar är privata och att delade svar inte ensamma får identifiera en spelare; procent går att härleda med få spelare (två spelare ger 0, 50 eller 100 %); att jämn aktivitet över spelet är beslutat; att tomtepengar inte tjänas genom personlighetsbeteende; och att ingen ska tvingas framträda mot sin vilja.

## 2026-12-20 – Den som inte är med i ett minispel får ingenting (godkänt av ägaren, avgör fråga 19)
En spelare som inte är med i ett minispel, till exempel genom att vara otillgänglig och missa sin tur, får ingenting av potten i det minispelet. Det ersätter förslaget att hen skulle placeras sist och få sista platsens andel. Den som kopplar från i ett lagspel räknas dock kvar i laget enligt posten ovan, eftersom det är lagets resultat som räknas.
- Öppet: vad som händer med den andel av potten som skulle tillfallit spelaren (förslag: potten är fortfarande 50 per spelare som räknades vid start och delas ut mellan dem som tävlade, enligt samma placeringsregler), och hur placeringarna räknas när en spelare står över.

## 2026-12-20 – Would you rather styr rollerna före slumpen (godkänt av ägaren: principen; avgör fråga 21)
Svaren i "Would you rather" före spelet styr vem som får vilka uppgifter, före slumpen: för varje uppgift (till exempel att gestalta inför publik) är det de i laget som är mer okej med den som kommer i fråga, och slumpen väljer sedan bland dem. Den som inte vill göra något inför publik får det inte. Det ersätter förslaget i posten ovan där svaren bara skulle väga slumpen.
- Gruppens samlade svar visas i procent, och ingen får veta vem som svarat vad.
- Detta begränsar posten om jämn aktivitet: aktiviteten ska vara ungefär jämn över hela spelet så långt svaren tillåter.
- Öppet: vad som gäller när ingen i laget är okej med en uppgift (förslag: den som minst motsätter sig tar den, eller så väljs en uppgift som passar laget), hur "mer okej" avgörs av svaren, och hur procenten visas med få spelare (två spelare ger 0, 50 eller 100 % och avslöjar svar; förslag: visa procent först från fyra spelare).

## 2026-12-20 – Den som inte är med bidrar inte heller till potten (godkänt av ägaren, avgör öppen punkt i posten ovan)
En spelare som inte är med i ett minispel och inte är tillgänglig bidrar inte med sina 50 tomtepengar till potten, och får ingenting av den. Potten är 50 tomtepengar per spelare som deltar. Därmed finns ingen andel att fördela om för den som står över.
- Öppet: gränsdragningen för den som kopplar från mitt i ett minispel efter att ha räknats vid start (i lagspel räknas hen kvar enligt tidigare beslut; i minispel i turordning får hen ingen tur och ingenting).

## 2026-12-20 – Would you rather: fyra svar, och man ser vems nisse som valde vad (godkänt av ägaren, ändrar posterna ovan)
- Varje fråga i "Would you rather" har **fyra svarsalternativ**.
- På TV:n syns det **vem som valt vad**: varje spelares nisse står i rutan för det alternativ hen valt. Det ersätter att ingen fick veta vem som svarat vad. Procenten per alternativ kan visas ihop med nissarna.
- Svaren styr fortfarande rollerna före slumpen, enligt posten ovan. Eftersom svaren nu är synliga för alla gäller det för just detta test och ändrar inte att de privata quizsvaren om mysteriet är privata.
- Öppet: när det avslöjas (förslag: alla nissar placeras samtidigt när alla har svarat, så ingen kopierar någon annan), och om en spelare kan välja ett svar som betyder "hellre inte" utan att det syns som ovilja.

## 2026-12-20 – När ingen i laget är okej med en uppgift (godkänt av ägaren, avgör fråga 22)
Är ingen i laget okej med en uppgift tar den som minst motsätter sig den. Motsätter sig alla lika mycket, och helt, slumpar spelet bland dem. Öppna punkter från posten ovan om hur "mer okej" avgörs av svaren kvarstår.

## 2026-12-20 – Lagen blandas så att de har olikheter (godkänt av ägaren, preciserar "lagen slumpas")
Lagen slumpas fortfarande, men fördelas så att varje lag får lite olikheter: spelare med olika svar i "Would you rather" ska finnas i samma lag. Det ger varje lag någon som är okej med olika slags uppgifter, och minskar att en uppgift saknar frivillig. Lagen ska också vara så lika stora som möjligt (tidigare beslut).
- Öppet: hur olikhet mäts från svaren och vägs mot slumpen, och vad som gäller i minispel som inte spelas i lag.

## 2026-12-20 – Olikheter mäts med "Would you rather" i början (godkänt av ägaren, preciserar posten ovan)
Olikheterna som lagen blandas efter mäts med "Would you rather"-spelet som spelas i början av spelet. Samma svar används för att blanda lagen och för att välja vem som gör vilken uppgift.
- Öppet: exakt hur svaren omsätts till olikhet (till exempel en enkel poängskala per fråga), och hur många frågor testet har.

## 2026-12-20 – Julcharader: högst 8 omgångar (godkänt av ägaren, avgör fråga 20)
Julcharader har högst 8 omgångar oavsett antal spelare, och kan ha färre: i snitt ungefär 2 omgångar per lag. Det är bara laget som gissar, och en slumpad lagmedlem (valt enligt svaren i "Would you rather", se posten ovan) försöker berätta vad nissen gör eller ska säga. Detta ersätter "obekräftat" i posten om slumpad rollfördelning.

## 2026-12-20 – Lika många omgångar per lag är den viktigaste regeln i Julcharader (godkänt av ägaren, preciserar posten ovan)
Alla lag får lika många omgångar i Julcharader. Det är den viktigaste regeln. Därför är antalet omgångar antalet lag gånger omgångar per lag, med två omgångar per lag som utgångspunkt och högst 8 omgångar totalt. Exempel: 2 lag ger 4 omgångar, 3 lag ger 6, 4 lag ger 8.
- Öppet: vid fler än 4 lag räcker inte 8 omgångar för två per lag. Förslag: en omgång per lag (5 lag ger 5 omgångar, upp till 8 lag), och vid fler än 8 lag avgörs det separat eftersom taket på 8 då inte räcker för att alla lag ska få en omgång.

## 2026-12-20 – "Would you rather": alla nissar placeras samtidigt (godkänt av ägaren, avgör fråga 23)
När alla har svarat på en fråga i "Would you rather" placeras alla nissar samtidigt i sina svarsrutor på TV:n, så att ingen kan kopiera någon annan. Svaren är hemliga tills avslöjandet.
- Öppet: om en spelare som är otillgänglig under testet räknas ur (gäller samma regel som före minispel: bara anslutna spelare räknas).

## 2026-12-20 – Julcharader: taket höjs så att alla lag får två omgångar (godkänt av ägaren, avgör fråga 24; ersätter taket på 8)
Alla lag får två omgångar i Julcharader. Antalet omgångar är därför antalet lag gånger två, och taket på 8 omgångar gäller inte längre. Lika många omgångar per lag är fortfarande den viktigaste regeln. Exempel: 2 lag ger 4 omgångar, 4 lag 8, 8 lag 16.
- Öppet: med många lag (upp till 15 lag vid 30 spelare, alltså 30 omgångar) blir minispelet långt. Förslag att avgöra senare: en gräns på hur långt ett minispel får vara i tid, eller färre lag när spelarna är många.

## 2026-12-20 – Would you rather: man ser inte vem som valde vad, och gissar det senare (godkänt av ägaren, ändrar posten "fyra svar, och man ser vems nisse som valde vad")
Man ska **inte** kunna se vilken spelare som hamnar var. På TV:n står en **grå nissemall** (utan ansikte eller namn) i svarsrutan för varje spelare som har svarat. Den visar bara att någon har svarat det här alternativet, aldrig vem. Man ser alltså **hur många** som står på varje ställe.
- Detta ersätter att varje spelares egen nisse står i rutan för det alternativ hen valt. Att alla placeras samtidigt när alla har svarat gäller fortfarande (beslutet "alla nissar placeras samtidigt").
- **Senare moment (gissning):** vem som svarade vad får man försöka lista ut i ett senare skede, där man gissar så mycket som möjligt om vad en **slumpad person** har svarat. Det är ett eget moment som ännu inte är grillat eller specificerat.
- Svaren styr fortfarande rollerna och lagblandningen i det tysta (besluten ovan). Det samlade svaret är anonymt, i linje med tidigare beslut att privata svar inte ensamma får identifiera en spelare.
- Öppet: gissningsmomentet (när det spelas, hur många gissningar, om det ger tomtepengar, hur den slumpade personen väljs och om hen får veta att hen blivit vald). Med få spelare går antalen ändå att härleda (två spelare: står en mall i varje ruta vet var och en vad den andra valde); förslag att köra testet först från fyra spelare. Öppet även om spelaren ser sitt eget val på sin mobil, och hur mallen ser ut enligt `docs/design/DESIGN_SYSTEM.md`.

## 2026-12-20 – Would you rather: placera dig själv och gissa en slumpad nisse (godkänt av ägaren, preciserar posten ovan om gissning)
Gissningen sker direkt efter att man placerat sig, i samma fråga, och inte i ett separat senare skede. Flödet per fråga:
1. **Placera dig själv** i den ruta du väljer (hemligt, enligt beslutet att alla placeras samtidigt).
2. Du får också **en slumpad nisse** på din egen mobil och placerar den i den ruta du tror att den spelaren valde.
3. **Varje spelare får en unik nisse att gissa:** två spelare får inte samma. Ingen får sig själv.
4. När alla har placerat sig och gissat visar TV:n **först hur nissarna har ställt sig**, alltså hur många som valt varje alternativ (grå nissemallar, inte vem).
- Öppet: vad som visas efter det (får man veta om gissningen var rätt, och vem som svarade vad avslöjas först då eller aldrig), om rätt gissning ger tomtepengar, om den som blev gissad får veta det, och hur det fungerar med tre spelare eller färre (då kan inte alla få en unik annan nisse på ett meningsfullt sätt).
