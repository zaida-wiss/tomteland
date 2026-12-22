# Historik 2026 – 19 december

[Beslut och senare ändringar](DECISIONS.md)

## 2026-12-19 – Ingen skärm får slockna under spel (ersätter förslaget ovan, utom den öppna frågan om appbyte)
Godkänt: varken TV:n eller någon mobil får slockna under spel. Lösningen väljs per enhet:
1. Enheter med stöd för Screen Wake Lock använder det, enligt förslaget ovan.
2. Äldre enheter utan sådant stöd får en reservlösning: en dold, ljudlös video som spelas i en loop.
3. Fungerar inte heller den på en enhet visas en uppmaning om att stänga av automatiskt skärmlås.

Reservlösningens effekt är inte verifierad. Den testas på fysiska äldre enheter inom #4. Frågan om appbyte avgörs i beslutet nedan.

## 2026-12-19 – Appbyte under minispel pausar inte spelet
Godkänt: ett appbyte under minispel pausar inte spelet. Spelaren kastas inte ut, missar bara den tiden i minispelet och ansluter igen automatiskt. Motivering från ägaren: ett appbyte får inte förstöra kvällens spelupplevelse i onödan. Ett riktigt nätverksavbrott pausar fortfarande spelet enligt "Gemensam paus och återstart". Hur appbyte ska skiljas från nätverksavbrott tekniskt återstår att bestämma i #14.

Godkänt som princip: innan ett minispel börjar ska spelet säkerställa att alla är med. Alla ska först få en signal om att det snart är dags, så att de hinner samla sig och öppna appen. Mellan minispelen är spelarna fria att klura på egen hand och göra annat.

## 2026-12-19 – Redo före minispel
Godkänt: när ett minispel närmar sig vibrerar och/eller plingar alla mobiler, och TV:n visar ”Snart minispel”. Varje spelare trycker på Redo i appen. Minispelet startar först när alla är redo, och TV:n visar vem som saknas.
Godkänt 2026-12-19: om någon inte trycker Redo kan en majoritet av spelarna starta minispelet ändå. Det ska vara ett aktivt val: majoriteten väljer ”Starta ändå”. Minispelet startar aldrig automatiskt bara för att en majoritet är redo. Godkänt 2026-12-19: ”majoritet” betyder samma sak som vid återstart efter paus, alltså strikt majoritet av samtliga spelare i sessionen, inklusive frånkopplade (med 5 spelare krävs 3).

## 2026-12-18 – Spelnummer (ersätter "ingen manuell kod i MVP")
Godkänt: TV:n visar ett spelnummer som är unikt bland pågående spel. Mobilen kan gå med genom att ange numret, som komplement till QR-kod och länk. Spel som startas samtidigt av olika gäng får aldrig blandas.
Godkänt 2026-12-18: spelnumret har minst 6 tecken och slumpas så att det inte går att gissa.
Godkänt 2026-12-18: högst 5 felaktiga försök att ange spelnummer per enhet och minut.
Godkänt 2026-12-18: spelnumret ger bara nya platser tills TV:n startat spelet. Därefter kan endast de som redan är med återansluta.

## Förslag 2026-12-18 – Miljöer: main som produktion, dev som utvecklingsmiljö (väntar på godkännande, inget beslut)
Ägarens önskemål: varje ticket byggs på en egen gren enligt Matt Pococks arbetsflöde och mergas till `dev`. `dev` är utvecklingsmiljön, som ska gå att se i Vercel. När den ser bra ut mergas `dev` till `main`, som är produktion.

Nuläge, verifierat 2026-12-18:
- Vercel `tomteland-dev` bygger commits på `dev`, men huvudadressen kör fortfarande c725747. Production följer troligen inte `dev`.
- Render `tomteland-dev` svarar 502.
- Vercel `tomteland-preview-zw` följer tillfälligt grenen `preview`. Dess Preview-miljö är avstängd.
- Render `tomteland-preview-zw` fungerar och kör 523d259.

Förslag:
1. Grenar: `feature/<ärendenummer>-<namn>` per ticket. PR till `dev` där lint, build, enhetstester och e2e måste vara gröna före merge. PR från `dev` till `main` för release.
2. Utvecklingsmiljö: Vercel `tomteland-dev` får Production Branch `dev`. Render `tomteland-dev` får Auto-Deploy från `dev`. Kontrollen mot dev-adresserna körs efter varje merge till `dev`, som i dag.
3. Produktion: ett nytt Vercel-projekt och en ny Render-tjänst som följer `main`, med egen MongoDB-databas och egen användare.
4. Varje frontend pekar på sin egen server (`VITE_SOCKET_URL`), och varje server tillåter bara sin egen frontend (`FRONTEND_ORIGIN`).
5. Förhandsmiljön `preview` tas bort när ovanstående fungerar. PR-kontrollen mot förhandsmiljön ersätts av kontrollen mot `dev` efter merge.

Konflikter och risker som kräver beslut:
- Punkt 5 ändrar besluten "CI/CD och förhandsvisning" och "Förhandsmiljö före merge": provspel på mobil sker då först i `dev`, efter merge.
- Kostnad: Renders gratisnivå har en gemensam timkvot per arbetsyta. Två tjänster kan överskrida den om båda hålls vakna. Gratisvillkoren måste verifieras före beslut. Inga betaltjänster utan nytt beslut.

## 2026-12-18 – Ta bort förhandsmiljön, provspel i dev (ersätter "Förhandsmiljö före merge")
Godkänt: förhandsmiljön `preview` tas bort, och bara `dev` används som utvecklingsmiljö. Provspel på mobil sker i `dev` efter merge. Ett ärende räknas som klart när det fungerar i `dev`. Fel rättas med en ny liten ändring. PR-kontrollen mot förhandsmiljön tas bort och ersätts av kontrollen mot dev-adresserna efter merge. Obligatoriska automatiska kontroller före merge gäller som tidigare. Övriga delar av förslaget om miljöer, bland annat produktion på `main` och kostnad, väntar fortfarande på beslut.

## Spelval och eget rum per spelomgång
Startsidan visar de spel som är klara att välja. Till en början visas bara Tomteland. Värden väljer Starta spel på spelets kort. Först då skapas ett nytt rum med eget spelnummer för sällskapet. Spelarna ansluter med numret på startsidan, QR-koden eller länken. Att återansluta till ett rum är skilt från att starta ett nytt spel.

## 2026-12-19 – Första provspelet med Julcharader
Godkänt för provspel. En spelare ser en hemlig julfras och gestaltar den i högst 45 sekunder. Övriga gissar högt. Den som gestaltar väljer den första rätta gissaren på mobilen. Vinnaren får en tomtepeng.

## 2026-12-19 – Belöning efter minispel (ersätter förslaget "alla får något, 100 och 20")
Godkänt: varje minispel har en vinstsumma i tomtepengar.
- Har minispelet bara en vinnare får vinnaren vinstsumman och ingen annan får något.
- Har minispelet placeringar fördelas vinstsumman med en viss procentandel per placering. Vinnaren får 50 %.

Öppet: vinstsummans storlek, procentandelar för övriga placeringar (och om hela summan alltid ska delas ut), vilka minispel som har placeringar, och hantering av lika placeringar. Värdet 1 tomtepeng per vinst i Julcharader är ett provvärde för utveckling och inget beslut. Priser, budregler och lika bud behandlas därefter i #17.

## 2026-12-19 – Vinstsummans storlek
Godkänt: vinstsumman i ett minispel är 50 tomtepengar per spelare som deltar. Potten växer alltså med antalet spelare (till exempel 200 tomtepengar med fyra spelare, där vinnaren vid placeringar får 50 %, alltså 100). Det ersätter ”vinstsummans storlek” som öppen fråga i beslutet ovan.

Parkerad idé från ägaren, inte beslutad: den som inte avslutar spelet (minispelet) får ingenting. Det behöver förtydligas innan det införs.

Fortfarande öppet: procentandelar för övriga placeringar, om hela summan alltid delas ut, vilka minispel som har placeringar, lika placeringar och provvärdet 1 tomtepeng i Julcharader.

## 2026-12-19 – Fördelning av vinstsumman efter placering (andelarna ersatta av ”Slutlig fördelning av vinstsumman” nedan)
Godkänt: i ett minispel med placeringar fördelas vinstsumman så här: 1:a 50 %, 2:a 30 %, 3:a 12 %, 4:a 8 %. Med 4 spelare (pott 200) blir det 100, 60, 24 och 16. Andelarna går upp i heltal för alla spelarantal. Med färre än fyra spelare delas inte hela potten ut, och resten försvinner. Syftet är att vinnaren tydligt tjänar mest men att även sista plats har råd att gissa och bjuda, så att alla har en rimlig chans att lösa mysteriet.

Fortfarande öppet: vilka minispel som har placeringar och provvärdet 1 tomtepeng i Julcharader. Lika placeringar avgjordes 2026-12-19, se nedan.

## 2026-12-19 – Lika placeringar i ett minispel (ersatt av posten ”Lika placeringar och potten” nedan)
Godkänt: spelare som delar en placering får var och en hela procenten för den placeringen. Två delade ettor får alltså 50 % var, och potten kan därmed bli större än vinstsumman. Den fasta summan ger här vika för att en delad placering inte ska straffas.

Öppet: vilken placering nästa spelare får efter en delad placering (till exempel om två delar etta: får nästa spelare 2:a eller 3:a?).

## 2026-12-19 – Lika placeringar och potten (ersätter posten ovan; delvis ersatt av ”Alla som klarar uppdraget får något”)
Godkänt: utdelningen i ett minispel får aldrig vara större än potten.
- Två spelare delar första plats: 50 % av potten var, och ingen annan får något.
- Tre eller fler delar första plats: omtävling på en ny bana i samma minispel.
- Två spelare delar andra plats (fyra spelare, en vinnare): vinnaren får 50 % och de två andra 25 % var. Potten är då helt utdelad och ingen under dem får något. Med pott 200 blir det 100, 50, 50 och 0.
- Lika placering ska synas tydligt för alla som ett eget, överraskande ögonblick på TV:n, så att det känns rättvist.

Detta ersätter den tidigare posten om att båda får hela procenten och att potten växer. Placeringsandelarna 50, 30, 12 och 8 % gäller oförändrade när ingen delar placering.

Förslag, inte beslut: en generell regel att spelare som delar placering delar lika på det som återstår av potten efter placeringarna ovanför, och att ingen nedanför får något. Det stämmer med de två fall som ägaren avgjort. Öppet: tre som delar andra plats, två som delar tredje plats och vad en parkerad idé om att den som inte avslutar minispelet inte får något ska betyda.

## 2026-12-19 – Alla som klarar uppdraget får något
Godkänt: alla som klarar uppdraget i ett minispel måste få något. Det finns inga poäng i spelet, bara tomtepengar. Utdelningen får fortfarande aldrig överstiga potten.
- Spelare som delar en placering delar lika på andelarna för de placeringar de upptar. Decimaler avrundas nedåt. Nästa spelare får därefter nästa placerings andel. Exempel: fyra spelare, pott 200, A etta och B och C delar andra plats: 100, 42, 42 och 16, alltså hela potten.
- Detta ersätter ”ingen under dem får något” vid delad andra plats i posten ovan.

Konflikt (löst i ”Slutlig fördelning av vinstsumman” nedan): posten ovan säger att två delade ettor får 50 % var och att ingen annan får något. Det strider mot att alla som klarar uppdraget får något. Med regeln ovan skulle två delade ettor få 40 % var (80 av 200), trean 12 % och fyran 8 %. Tre eller fler delade ettor ger fortfarande omtävling på ny bana, och lika placering visas som ett eget ögonblick på TV:n.

Fortfarande öppet: vad som räknas som att klara uppdraget och hur den parkerade idén om att inte få något om man inte avslutar minispelet hänger ihop med det.

## 2026-12-19 – Slutlig fördelning av vinstsumman
Ägaren överlät valet av procent, så länge kriterierna uppfylls: potten är fast och utdelningen blir aldrig större, alla som klarar uppdraget får något, vinnaren tjänar tydligt mest, och även den som kommer sist har råd att gissa och bjuda så att alla har en rimlig chans att lösa mysteriet. Valet blev det som låg närmast kriterierna.
- Andelar av vinstsumman: 1:a 40 %, 2:a 30 %, 3:a 20 %, 4:a 10 %. Med fyra spelare och pott 200 blir det 80, 60, 40 och 20. Skillnaden mellan första och sista är 4 gånger. Detta ersätter 50, 30, 12 och 8 %. Att vinnaren får 50 % gäller därmed inte längre.
- Delad placering: de som delar delar lika på andelarna för de placeringar de upptar, och decimaler avrundas nedåt. Nästa spelare får nästa placerings andel. Exempel (pott 200): A etta, B och C delar andra: 80, 50, 50 och 20. Två delade ettor: 70 var, därefter 40 och 20. Det ersätter regeln att två delade ettor får 50 % var och att ingen annan får något.
- Tre eller fler som delar första plats: omtävling på en ny bana i samma minispel.
- Före minispelet visas vilken pott som står på spel. När det är slut visas vilka som klarade uppdraget och hur de delar på potten. Lika placering visas som ett eget, överraskande ögonblick på TV:n.
- Med färre än fyra spelare delas inte hela potten ut, och resten försvinner, som tidigare beslutat. (Ersatt av ”Andelar per antal spelare” nedan.)

Öppet: med två spelare blir skillnaden bara 40 mot 30 %, och om hela potten ska delas ut vid färre spelare (till exempel egna andelar för två och tre spelare), vad som räknas som att klara uppdraget och den parkerade idén om att inte få något om man inte avslutar minispelet.

## 2026-12-19 – Andelar per antal spelare
Ägaren överlät valet (”ta det du tror blir bäst, så länge det följer det jag har sagt”). Hela potten delas alltid ut, och aldrig mer än potten, så att inget försvinner:
- 2 spelare: 1:a 60 %, 2:a 40 %.
- 3 spelare: 1:a 50 %, 2:a 30 %, 3:a 20 %.
- 4 spelare: 1:a 40 %, 2:a 30 %, 3:a 20 %, 4:a 10 %.

Potten är 50 tomtepengar per spelare. Alla andelar ger heltal. Delad placering delar lika på de upptagna placeringarnas andelar, enligt ”Slutlig fördelning av vinstsumman”. Exempel: två spelare som delar första plats får 50 % var, och tre spelare där B och C delar andra plats ger 50, 25 och 25 %. Tre eller fler som delar första plats ger omtävling på ny bana. Detta ersätter att resten försvinner vid färre än fyra spelare.

Öppet: vad som räknas som att klara uppdraget och den parkerade idén om att inte få något om man inte avslutar minispelet. Båda avgörs per minispel, eftersom varje minispel definierar sina egna regler och sitt resultat.

## 2026-12-19 – Ljudknapp för uppläsning på mobilen
Godkänt av ägaren (muntligt, via röstsamtal):
- Varje spelare kan när som helst trycka på en ljudknapp i mobilen och få innehållet på den egna skärmen uppläst, särskilt under minispel.
- Uppläsningen är privat. Det som läses upp är bara vad den egna skärmen visar, och det får inte avslöja något för de andra spelarna.
- Före spelstart finns en inställning med ett tips till spelaren om att ställa in telefonen så att ljudet inte kommer ur högtalaren, till exempel genom hörlurar eller telefonen mot örat.
- Webbläsaren kan inte tvinga ljudet till hörlurar. Knappen blockerar därför aldrig. Om spelaren själv har telefonen inställd på högtalare är det spelarens eget val. Ljudet startar bara vid tryck, har låg standardvolym och en stoppknapp som alltid syns. Texten på skärmen finns alltid kvar.
- Rösten är förinspelad och ligger i spelet, inte enhetens talsyntes. Den ska låta som en busig och tokig nisse. Detta följer beslutet ”Berättarröst och tal” (2026-12-17) om förinspelade röster utan AI under spelet.
- Uppläsningen gäller speltext, alltså sådan text spelaren behöver kunna läsa för att förstå spelet: instruktioner, frågor, svarsalternativ och privata uppdrag. Exempel: i julcharader är det särskilt viktigt att barn får uppdraget uppläst i örat. Eftersom uppdraget är privat är ljudet privat enligt ovan.
- Det som inte läses upp: tomtepengar, poäng, ställning i spelet och annan statusinformation. Bara det som är nödvändigt för att klara uppdrag, utmaningar och minispel läses upp.
- Start: bara fast speltext läses upp. Texter som kommer ur en känd uppsättning, till exempel charadernas ord, spelas in i förväg. Namn och siffror hoppas över. Att spela in namn, siffror och korta fraser och sätta ihop dem avgörs efter provspel.

Öppet: vilka exakta inspelningar, röstskådespelare och licenser som används, och om ljudet ska kunna delas upp i flera nissröster.

## 2026-12-19 – Rösterna skapas i förväg med AI, gratis
Godkänt av ägaren (muntligt, via röstsamtal):
- Alla minispel och spelmoment som läses upp ska ha sina röstklipp. Varje nytt minispel ska ange sina klipp i ett manus (klipp-id och text), och rösten ingår alltid.
- Ett skript skickar manustexterna till en röstgenerering med AI och sparar ljudfilerna i spelet (`web/public/audio/`). Allt sköts av AI i förväg. Ingen AI körs under själva spelet, vilket förtydligar ”Berättarröst och tal” (2026-12-17): förinspelat får skapas i förväg med AI.
- Det ska vara gratis, i linje med ”Kostnadsfri drift”. Ingen betaltjänst förutsätts.
- Tjänst eller verktyg, licens för röstanvändning i spel, svenska röstkvalitet och nyckelhantering är inte valda. Repot är offentligt, så inga nycklar får ligga i repot.
- Manus för julcharader finns i `charadeManuscript()` (server/src/charades.ts). Uppläsningen innehåller aldrig tomtepengar, poäng eller ställning.

Öppet: vilken gratis röstlösning som används, och var skriptet körs.

## 2026-12-19 – Röstlösning: Piper med KBLabs svenska NST-röst
Ägaren krävde kommersiellt bruk och gratis. Piper med rösten `sv_SE-nst-medium` (KBLab) valdes som förslag och byggs i #52. Licensen är kontrollerad mot källorna: NST-datan är CC Zero (Språkbanken), modellkortet anger CC0 och KBLabs modell anger `cc0-1.0`, vilket tillåter kommersiellt bruk. Skriptet körs lokalt hos ägaren (`npm run voice`, se `scripts/README.md`). Rösten är inte provlyssnad, och om den blir busig och tokig nog genom högre tonläge och annat tempo återstår att prova.

## 2026-12-19 – Spelnamn, bild i ansiktet och val av vinnare med bild
Godkänt av ägaren (muntligt, via röstsamtal):
- Spelaren kan skriva in ett spelnamn.
- Spelaren kan lägga in en bild som passar i nissens ansikte, placera den själv och tillåta kameraåtkomst. Bilden är frivillig.
- Saknas bild används en standardbild. Saknas namn lottas ett påhittat, tokigt nissenamn fram (till exempel Pepparkaksprutt). Nissenamnen är unika inom spelet och är aldrig bara "Nisse" med nummer.
- Vid val av vinnare, till exempel i charader, trycker man på bilden på den som klarade det först, i stället för på en knapp med nummer.
- Bilderna ligger bara tillfälligt hos servern under spelomgången, visas bara för spelarna i samma spel och tas bort när spelet slutar eller sessionen löper ut. De sparas aldrig permanent. Det följer ”Frivilligt foto och radering” (2026-12-18).
- Inga riktiga spelarfoton får läggas i det publika repot.

Öppet: bildens storlek och beskärning, hur placeringen i ansiktet går till på mobilen, och om spelnamn får vara fritt eller filtreras för olämpliga ord.

Status: tokiga namn tilldelas nu på servern (#56). Visning i appen, namnfält, bild och val av vinnare med bild återstår.

## 2026-12-19 – Nissenamn slutar på ”nisse”
Godkänt av ägaren (muntligt): de påhittade nissenamnen ska alla sluta på ”nisse”, till exempel Kaos-Nisse, Busnisse och Pyjamas-Nisse. Det finns 30 olika namn, ett för varje nisse. Gäller namn som lottas fram när spelaren inte skrivit något eget namn. Ersätter ett tidigare missförstått förslag om ”isse”.

## 2026-12-19 – Se det lottade namnet först, välj ett annat vid behov
Godkänt av ägaren (muntligt): spelaren ser först sitt lottade nissenamn och kan sedan, om spelaren vill, välja ett annat. Det lottade namnet gäller om spelaren inte väljer något.

Öppet: om ”välja ett annat” innebär att välja bland de 30 namnen, skriva ett eget spelnamn, eller båda. Avgörs när namnvalet byggs (#56).

## 2026-12-19 – Texten ”Lyft luren mot örat” vid uppläsning
Godkänt av ägaren (muntligt): när uppläsningen spelas visas texten ”Lyft luren mot örat”. Ingen nedräkning, bara en text. Spelaren kan trycka på uppläsningsknappen så många gånger som behövs. Texten ersätter tipset om hörlurar medan klippet spelas. Tipset visas i övrigt kvar före uppläsningen.

## 2026-12-19 – Charadernas tid och val av vinnare
Godkänt av ägaren (muntligt), ersätter ”högst 45 sekunder” i ”Julcharader” (2026-12-18) för tiden:
- Först får den som visar läsa uppdraget i 10 sekunder. Därefter startar en timer på 1 minut. Totalt 1 minut och 10 sekunder. Ingen nedräkning visas under läsningen, bara en text.
- Efter att tiden är slut hinner spelarna trycka på den nisse som gissade rätt innan spelet går vidare. Man trycker på nissens bild.
- Uppläsningsknappen kan tryckas så många gånger som behövs.

- Den som visade charaden avgör vem som gissade rätt, genom att trycka på den nissens bild. Medspelarna kan protestera inom 10 sekunder om de tycker att beslutet är fel.
- Uppläsningen börjar 2 sekunder efter knapptryck, så att spelaren hinner lyfta telefonen mot örat. Under de 2 sekunderna visas bara texten ”Lyft luren mot örat”, ingen nedräkning. Varje tryck börjar om uppläsningen.

Öppet, avgörs innan det byggs: vad som händer när någon protesterar (vem avgör då, och räknas flera protester), vad som händer om den som visade inte trycker, och vad som händer om ingen gissade rätt.

## 2026-12-19 – Protest vid val av charadvinnare
Godkänt av ägaren (muntligt):
- Bara den som gjorde charaden hinner trycka på den nisse som vann.
- De andra har en liten, diskret protestknapp under de 10 sekunderna. Den ska inte synas mer än nödvändigt på skärmen.
- Om protestknappen trycks kommer valet tillbaka till den som gjorde charaden, som väljer vilken nisse som vann igen.

Öppet: om fler protester är möjliga efter det andra valet, om en eller flera protester krävs, vad som händer om den som visade inte väljer inom tiden, och vad som händer om ingen gissade rätt.

## 2026-12-19 – Charadernas gissningstid är 2 minuter
Godkänt av ägaren (muntligt), ersätter ”en timer på 1 minut” i ”Charadernas tid och val av vinnare”: efter 10 sekunders läsning går timern på 2 minuter. Totalt 2 minuter och 10 sekunder. En vinnare kan utses redan före att de 2 minuterna är slut. Den som visade charaden avgör, som tidigare beslutat, och protest gäller även då.

## 2026-12-19 – Namn och statuscirkel i stället för text
Godkänt av ägaren (muntligt): nissens namn visas i stället för ”Nisse” och nummer. Framför namnet visas en cirkel, grön när nissen är ansluten och röd när den inte är det, i stället för texten ”Ansluten”. Appen ska ha minimalt med text och arbeta mer med symboler och färger. Cirkeln har en dold beskrivning (”Ansluten”, ”Frånkopplad”, ”Har lämnat”) för skärmläsare. Namnen är öppna för alla spelare i samma spel.

## 2026-12-19 – Storskärmen behöver avsluta, börja om och pausa
Önskat av ägaren (muntligt) under provspel: TV:n saknar knappar för att avsluta spelet, börja om spelet och pausa spelet. Frågor som återstår att avgöra innan det byggs: vad ”börja om” betyder (nytt spel med samma spelare, eller helt nytt rum), vad ”avsluta” gör med spelet och bilderna, och om det krävs bekräftelse för att undvika misstag.

## 2026-12-19 – Diskret påminnelse och upprepad uppläsning
Godkänt av ägaren (muntligt), ersätter ”Texten ’Lyft luren mot örat’ vid uppläsning”: texten ”Lyft luren mot örat” ska bara stå där, lite i bakgrunden, som en påminnelse utan att ta fokus. Den läses inte upp. Uppläsningen börjar 2 sekunder efter tryck och kan startas om så många gånger spelaren behöver. Ägaren rapporterade från provspel att rösten hördes första gången men att nytt tryck inte läste upp igen.

Åtgärd: ett enda ljudobjekt återanvänds och låses upp i trycket (en kort tyst fil), eftersom mobilwebbläsare ofta blockerar ljud som inte startas direkt av ett tryck. Orsaken är inte bekräftad på en riktig telefon: felet gick inte att återskapa i Chromium, där både det gamla och det nya sättet fungerar.

## 2026-12-19 – Provspelsfynd: skärmlås, uppläsning och volym
Ägarens provspel med två iPhone (muntligt):
- Skärmen slocknade och spelaren fick låsa upp igen när hen lämnat skärmen för att göra charader. Önskat: skärmen ska vara som den var när man kommer tillbaka. Åtgärd: sidan begär skärmlåset igen om webbläsaren släpper det av sig själv och vid nästa tryck om det nekats. Orsaken på telefonen är inte fastställd. En webbsida kan inte hindra att spelaren själv låser telefonen eller byter app.
- Uppläsningen kom till en iPhone XR men inte till en iPhone 13. Den tidigare åtgärden (ett återanvänt ljudobjekt) kan ha rättat det, men det är inte bekräftat.
- Rösten var mycket hög och inte diskret. Önskat: som ett vanligt telefonsamtal i örat, ungefär halv volym, aldrig i högtalaren. Åtgärd: klippen är gjorda hälften så starka (halverad amplitud, cirka 6 dB lägre), eftersom iPhone ignorerar webbens volymreglage. Att tvinga ljudet till örat är inte möjligt på ett pålitligt sätt i en webbläsare, se ärende #66.

## 2026-12-19 – TV:ns val: pausa, fortsätt, börja om, hoppa över, ta bort spelare, avsluta
Godkänt av ägaren (muntligt, ”bygg alla de här sakerna du kan bygga”): TV:n får alla val som kan behövas, och jag fick lägga till fler.
- Pausa och Fortsätt gäller hela spelet och kräver ingen omröstning bland spelarna.
- Börja om återställer spelet till lobbyn med samma rum och samma spelare. Poäng och minispel nollställs. Bekräftelse krävs.
- Hoppa över avslutar pågående minispel utan vinnare och utan belöning. Bekräftelse krävs.
- Ta bort en spelare (✕ vid nissen) tar bort hen ur spelet så att det går vidare, till exempel om någon tappat anslutningen. Bekräftelse krävs.
- Avsluta tar bort spelet och spelarnas profiler (inklusive bilder), stänger rummet och ger alla besked. Bekräftelse krävs. Det går inte att ångra.
- Bara TV:n kan göra dessa val. Telefonerna har dem inte. Ett dubbeltryck eller ett val som inte gäller just nu kastar ingen ur spelet.
- Knapparna har få ord och tydliga symboler (▶ ⏸ ⏭ ↻ ⏹ ✕).

Inte byggt: ljud av och på på TV:n, och att visa QR-koden igen under spelet (spelnumret och QR-koden visas redan på TV:n i lobbyn).

## 2026-12-19 – Ljud på alla telefoner vid charadernas start och slut
Önskat av ägaren (muntligt): ett ljud spelas upp i alla telefoner när charadetiden är slut. Innan charaden börjar visas ska det räknas ner 3, 2, 1 och sedan ska det pipa i allas telefoner. Det ersätter det äldre beslutet (”Ljuddesign”, 2026-12-17) att bara TV:n spelar gemensamma ljud, för just dessa två ögonblick. Inte byggt än.

## 2026-12-19 – Val av charadvinnare: byggt med standardval (att bekräfta)
Byggt enligt godkända beslut ovan. De öppna frågorna är lösta med följande **förslag som ägaren inte uttryckligen godkänt** och som kan ändras:
- Den som visade trycker på nissens bild. Valet gäller först när 10 sekunder gått utan protest; då ges tomtepengen.
- En protest räcker (valfri medspelare). Valet återgår till den som visade. Det andra valet är slutgiltigt och kan inte protesteras mot.
- Efter att timern gått ut finns 15 sekunder att välja. Väljer den som visade inte alls får ingen pris.
- Ingen gissade rätt: den som visade väljer inget, och charaden slutar utan pris.
- Protesttiden fryses vid paus.
- Protestknappen är liten och syns bara för medspelare under protesttiden (inte TV, inte den som visade).
- Bilden är nissens standardbild tills egen bild (#56) finns.

## 2026-12-19 – Spelnamn och egen bild (#56): byggt med standardval (att bekräfta)
Byggt enligt godkända önskemål. Öppen fråga om namn avgjord med förslag som ägaren inte uttryckligen godkänt: spelaren ser sitt lottade nissenamn först och kan skriva ett eget (högst 20 tecken) och/eller slumpa ett nytt bland de 30 (🎲).
- Egen bild: kamera (spelaren tillåter kameran) eller vald bild, flyttas och zoomas i en oval i nissens ansikte, sparas som liten jpeg. Saknas bild visas standardbilden.
- Bilden lagras bara i spelomgångens session på servern, visas för TV och spelare i samma spel, och raderas när spelet avslutas eller rummet löper ut. Ändring av namn/bild bara i lobbyn. Inga bilder i repot.

## 2026-12-19 – Protest ger röstning
Godkänt av ägaren (muntligt, 15:5x): vid protest blir det röstning. Ersätter ”valet går tillbaka till den som visade”. Byggt, och följande detaljer godkändes av ägaren (muntligt): alla utom den som visade röstar ”stämmer” eller ”stämmer inte” (protesten räknas som första rösten mot, 10 sekunder). Enkel majoritet avgör, oavgjort låter valet stå. Underkänns valet väljer den som visade igen, och det andra valet är slutgiltigt. Omröstningen avslutas direkt när alla röstat, annars efter 10 sekunder (de som inte röstar räknas inte). Fryses vid paus.

## 2026-12-19 – Ljud av/på på TV:n (byggt, att bekräfta)
TV:n spelar nu även nedräkningens pip och slutljudet (utöver telefonerna), med en ljudknapp 🔊/🔇 i TV:ns val. Ljudet är på som standard och släpps fram vid första tryck på TV:n. Detta är ett förslag som ägaren inte uttryckligen godkänt; det ändrar det äldre beslutet att bara TV:n spelar gemensamma ljud.

## 2026-12-19 – Berättarröst för det som visas på TV:n (önskat, inte byggt, ska grillas)
Önskat av ägaren (muntligt): det som visas på TV:n ska ha en berättarröst. Rösten ska vara mysig, mörk och stadig, och ge spänning. (Ägaren sa först ”en mysig juli”; tolkat som mysig jul/tomte, att bekräfta.) Berättaren är en manlig röst (ägaren rättade ”hon” till ”han”) som guidar spelarna genom spelet och berättar vad som ska göras (instruktioner och nästa steg). Gäller TV:n, alltså inte det privata på mobilerna. Samma regler som för nissrösten: förinspelad i spelet, gratis, kommersiellt bruk tillåtet, ingen AI under spelet. Öppet: vilka TV-texter som ska läsas (berättelsen, rubriker, minispelens inledning), om den ska kunna stängas av med TV:ns ljudknapp, och vilken röst (en mörk, lugn svensk mansröst i stället för den busiga nissrösten; vilken gratis röst som finns och duger måste undersökas, licensen kontrolleras som för nissrösten).

## 2026-12-19 – Två nissar får inte heta samma sak
Godkänt av ägaren (muntligt). Gäller egna och lottade namn, oavsett stora eller små bokstäver. Försöker en spelare ta ett namn som redan används visas ”Namnet är upptaget” och det gamla namnet behålls.

## 2026-12-19 – Konststil: tecknat på ett verklighetstroget sätt, rakt genom spelet
Godkänt av ägaren (muntligt): spelet ska vara tecknat på ett verklighetstroget sätt, som i referensbilderna (`docs/design/referens/`), och stilen ska gälla rakt genom hela spelet: TV, mobiler, nissar, bakgrunder, skyltar och minispel. Ingen blandning med en annan stil. Underlag till designplanen i ärende #49. Inte byggt än.

## 2026-12-19 – Egen bild: bara ”välj bild”, och vrida/zooma direkt på ansiktet
Godkänt av ägaren (muntligt): ingen separat ”ta bild”-knapp, bara ”välj bild” (på mobilen går det att ta bilden med kameran därifrån). Bilden ska gå att flytta, zooma och vrida, och man ska se den ovanpå nissens ansikte där den hamnar, inte i en separat ruta nedanför. Ersätter kameraknappen i ”Spelnamn och egen bild”.

## 2026-12-19 – Mer symboler, minimal text och ren spelplan
Godkänt av ägaren (muntligt): arbeta mycket mer med symboler, också för tillgänglighet, så att till exempel en pausknapp förstås som en symbol. Det mesta ska vara minimalt, med en ren spelplan. Symboler ska ha tillgängliga namn för skärmläsare (aria-label), och synlig text ska vara kort. Gäller hela spelet. Ska planeras i designärendet #49. Inte byggt än (TV:ns val och namncirklarna följer redan idén delvis).

## 2026-12-19 – Berättarrösten läser allt spelarna behöver veta (svar på första frågan)
Godkänt av ägaren (muntligt): berättaren läser upp allt som spelarna behöver känna till för att förstå vad de ska göra. Poäng, tomtepengar och ställning räknas inte upp. Rösten startar av sig själv när en ny vy visas på TV:n (ingen knapp), och följer TV:ns ljudknapp.

## 2026-12-19 – Inga foton av riktiga människor, och spelarens bilder ska stanna på spelarens telefon
Uttryckligt krav från ägaren (muntligt, upprepat): inga foton av riktiga människor får läggas i det publika repot, aldrig, heller inte som exempel eller i tester. Spelarens bilder ska stanna på spelarens telefon. Bildsökvägen i ”Spelnamn och egen bild” (#56) skickar i dag bilden till spelets server (och därifrån till TV:n och medspelarna) under spelomgången. Det kan strida mot kravet och är därför **ifrågasatt och ska avgöras av ägaren** innan mer byggs på bilder. Se öppen fråga i ärende #56. Kontroll 2026-12-19: repot innehåller inga foton, bara de tre tecknade TV-referensbilderna och ett tomt videoklipp för skärmlås.

## 2026-12-19 – Ljud i örat: alternativ a, med telefonljud (svar på #66)
Godkänt av ägaren (muntligt): alternativ a (lägre volym och ett tips, inget mikrofontillstånd, inga hörlurskrav). Ägaren vill att det ska låta som ett vanligt telefonsamtal som kommer in, med telefonens ljudfrekvenser, och spelas upp från samma ställe som i ett samtal (örat). Byggt: nissrösterna filtreras till telefonband (cirka 300–3400 Hz, mono) så att de låter som i en telefon. Att tvinga ljudet ur örongluggen i stället för högtalaren går inte att garantera i en webbläsare, och det är inte byggt. Det går att prova Safaris `navigator.audioSession` (`play-and-record`) i ett separat test på riktig iPhone, men det är oprövat och kan ändra hur ljudet beter sig.

## 2026-12-19 – Bilder raderas när spelet slutar (tolkat svar, att bekräfta)
Ägaren sa (muntligt): ”Det ska raderas när spelet slutar.” Tolkat som svar på frågan om spelarens bilder: alternativ 2, bilden får gå via spelets server till TV:n och medspelarna under spelomgången och raderas när spelet slutar. Byggt: bilderna raderas när spelet når slutet (”final”), när TV:n trycker Avsluta, och när rummet löper ut (72 timmar utan aktivitet, då raderas hela sessionen). Bilder sparas aldrig i repot. Om ägaren i stället menade att bilden aldrig får lämna telefonen (alternativ 1) ändras det; ärende #56 är öppet för beskedet.

## 2026-12-19 – Berättarens ton och roll: mystisk, lite hånfull och kärleksfull, guide genom spelet
Godkänt av ägaren (muntligt), med spelet Frantics på Playstation som exempel på tonen (där finns en räv som berättar allt): berättaren ska tala på ett mystiskt och lite hånfullt men kärleksfullt sätt, med samma sorts jargong i Tomteland. Berättaren är en figur som gärna berättar, är spelvärlden genom hela spelet och ser till att alla hänger med. Rösten är en mörk, mysig, stadig mansröst med mystik och spänning (se tidigare beslut). Texten är skriven för de likadana ögonblicken (intro, minispel, charad, paus, slut). Öppet: vilken figur det är (tomtefar som på referensbilderna, en räv eller något annat), och dess namn.

## 2026-12-19 – Berättaren är en alv som står utanför Tomtebyn, och ska vara rörlig
Godkänt av ägaren (muntligt): berättaren är en alv som inte bor i Tomtebyn utan bara berättar om vad som händer där. Det svarar på den öppna frågan om vilken figur det är (alv, inte nisse eller tomtefar). Ägaren vill också ha rörliga bilder på alven. Byggt som en första version: en tecknad alv i SVG med blinkningar, svajande hållning och mun som rör sig medan rösten talar, utan externa bildfiler. Riktiga animerade filmer i samma målade stil som referensbilderna går inte att skapa i den här miljön och kräver en tecknare eller ett bildverktyg som ägaren väljer. Namn på alven är öppet.

## 2026-12-19 – Ram runt spelplanen på TV:n, på samma ställe genom hela spelet
Önskat av ägaren (muntligt): en ram runt TV-bilden där man kan se hur det går i spelet och följa spelet, precis som på referensbilderna (rundindikator uppe till vänster, spelarpanel, tydlig titelskylt). Ramen ska sitta på samma ställe genom hela spelets gång. Ägaren sa också ”Jag gör det” om de rörliga bilderna på alven, tolkat som att ägaren själv tar fram dem; den tecknade SVG-alven är en tillfällig version tills dess. Inte byggt: ramen hör till designplanen (#49). Öppet: om ”på samma ställe” gäller ramen, berättaren eller båda (berättaren står redan på samma plats nere till höger), och vad ramen ska visa utöver runda och spelare.

## 2026-12-19 – Ta ett ärende först, så att agenter inte dubbelarbetar
Godkänt av ägaren (muntligt): när en agent tar ett ärende ska det stå vem som har tagit det, och ärendet är då upptaget. Ägaren kör både ChatGPT och Claude med agentiskt arbetsflöde samtidigt, så det första varje agent gör är att skriva upp sig på ärendet. Byggt som etiketten `upptagen` plus en kommentar med agent, session, datum och gren. Reglerna står i `AGENTS.md`.

## 2026-12-19 – Minimalistisk design med informationsnivåer och färgroller
Önskat av ägaren (muntligt): skärmen ska vara minimalistisk, med stora fina ytor för spelet och minimalt med knappar och information. Vad som visas med vilken färg ska väljas: det diskreta ska vara diskret och det som kräver uppmärksamhet ska märkas. Bygg på god UX och tillgänglighet. Utkast med tre informationsnivåer, färgroller med uträknad kontrast och tillgänglighetskrav (WCAG 2.2, TV på avstånd) står i `docs/design/DESIGN_SYSTEM.md`. Det är mitt förslag och ska bekräftas av ägaren.

## 2026-12-19 – Designspecen är bindande och kontrolleras före merge
Önskat av ägaren (muntligt): det som implementeras ska gås igenom designregler, och det ska finnas en designspec som bestämmer reglerna. Beslut (förslag, att bekräfta): `docs/design/DESIGN_SYSTEM.md` är bindande. `docs/design/CHECKLIST.md` kryssas i varje PR som rör TV eller mobil. Automatiska kontroller i CI (tillgänglighet med axe-core, ramens placering) måste passera före merge. Avvikelser kräver ett beslut och en uppdaterad spec. Regeln står i `AGENTS.md`.

## 2026-12-19 – Nissenamn, symboler, rundade och frostade ytor, spelare och QR-kod i ramen
Önskat av ägaren (muntligt), gäller både TV och mobil: (1) Alla nissenamn slutar med ”-Nisse” (bindestreck). Namn får gå över högst två rader om de inte ryms på en, text kapas aldrig (hellre mindre storlek, och alla namn har samma storlek). (2) Inga knappar är onödigt stora bara för att skärmen är bred. (3) Hellre symboler än text där symbolen förstås; vid hovring visas en förklaring (`title`) och symbolen har tillgängligt namn. (4) Rundade hörn och moderna, frostade (glassy) ytor. (5) Spelarna syns uppe i TV:ns ram genom hela spelet, på samma ställe, med anslutningsstatus (grön/röd prick) och tomtepengar som bild på ett mynt, aldrig ordet ”tomtepengar” i synlig text. Ägaren förtydligade: spelarpanelen ligger uppe i mitten av ramen, med rundmärket till vänster och knapparna till höger, och QR-koden ligger längst ner i mitten med rumsnummer och webbadress under. Allt byggt, med automatiska kontroller (`e2e/layout.spec.ts`, `e2e/playerbar.spec.ts`, `e2e/a11y.spec.ts`). Den stora spelarpanelen visas i lobbyn och mellan minispel, men döljs under pågående minispel.

## 2026-12-19 – En frånvarande nisse stoppar aldrig spelet
Önskat av ägaren (muntligt): om spelarna väljer att inte vänta på en frånvarande nisse ska spelet kunna gå vidare till nästa minispel utan den. Så länge nissen inte har lämnat spelet ska den inte heller stoppa hela spelet. Beslut, byggt (ärende #90): frånkopplade nissar räknas inte med när spelet väntar på ”Klar” och ”Nästa”, och räknaren ”x av y klara” räknar bara anslutna. Nissen finns kvar i spelet och räknas med igen när den återansluter. Detta ersätter tidigare regel att en frånkopplad nisse alltid krävdes före gemensam övergång. Majoritetsreglerna för ”Starta ändå” och återstart efter paus ändras inte.

## 2026-12-19 – Status, tilldelning, beroenden och grenstädning
Godkänt av ägaren (muntligt): (1) efter merge till `dev` tas grenen bort; (2) när testerna har passerat och uppgiften är utförd är ärendet `done`; (3) den som tar ett ärende tilldelar sig det, så att andra AI-agenter ser vad som är påbörjat; (4) tavlan har kolumnerna blockers, backlog, in progress, PR, fail, done (i den ordningen); (5) beroenden mellan ärenden ska synas, så att en ordning kan föreslås; (6) befintliga ärenden städas så att varje får rätt status. Tavlan kan inte ändras av agenter, så statusen hålls som etiketter i repot. Regler i `AGENTS.md`, instruktion i `docs/PROJECT_BOARD.md`.

## 2026-12-19 – Jargongvalet tas bort från förstasidan och sparas till senare
Önskat av ägaren (muntligt, och förtydligat vid fråga: ”på förstasidan när man ställer in spelet”): jargongvalet (Barnvänligt, Traditionellt, Busigt) tas bort från skärmen där spelet ställs in och sparas som idé till senare i `docs/SENARE.md`. Beslut, byggt: TV:n visar inget val och ingen tonetikett, och spelet startar med den traditionella tonen. Stödet för tonerna finns kvar i server och spelmotor. Beslutet ”Jargong och svårighetsgrad” från 2026-12-16 är pausat i gränssnittet tills ägaren tar tillbaka det.

## 2026-12-19 – Vercel publicerar bara dev
Önskat av ägaren (muntligt): bara det som ska publiceras ska publiceras. Orsak: TV:n visade inte ändringarna eftersom Vercel stoppade publiceringen av `dev` med ”Deployment rate limited — retry in 24 hours” (gratisplanens gräns för antal publiceringar per dygn). Varje push till varje gren skapade en egen förhandsvisning, och den 2026-12-19 pushades cirka 70 olika commits (60 pushar och 40 PR-körningar i CI), plus varje merge till `dev`. Beslut, byggt: `vercel.json` stänger av automatiska publiceringar för grenarna `feature/*`, `fix/*`, `docs/*` och `claude/*`. Kontrolleras av CI och e2e i stället, som inte räknas mot Vercels gräns. Att bekräfta när gränsen har släppt: att `dev` fortfarande publiceras efter merge. Arbetssätt som hjälper: samla ändringar i färre pushar per gren. Ny grenprefix (till exempel `hotfix/`) måste läggas till i `vercel.json`.

## 2026-12-19 – Grenen stage ligger före dev
Önskat av ägaren (muntligt, med svaret ”före dev”): en gren `stage` skapas och ligger före `dev`. Ägaren bekräftade flödet: features går in i `stage`, `stage` mergas till `dev`, och `dev` mergas till `main`. Beslut, byggt: funktionsgrenar mergas via PR till `stage`. När `stage` är grön och samlar färdigt arbete mergas `stage` till `dev` via en PR, och `dev` är det enda som publiceras på Vercel och Render. `stage` publiceras inte (`vercel.json`). CI (`verify.yml`) körs på PR till och push på `stage`, `dev` och `main`. Syftet är färre publiceringar mot Vercels gräns (se föregående beslut). Detta ersätter ”mergas till `dev`” i tidigare beslut om grenar; ”provspel i dev” gäller oförändrat. Att bekräfta: om en PR till `dev` ska kräva att den kommer från `stage`.

## 2026-12-19 – 60 unika nissar (30 tjejer, 30 killar), byggda i lager
Önskat av ägaren (muntligt): (1) det ska finnas **60 unika spelarnissar, 30 tjejer och 30 killar**, så att spelaren kan välja om den spelar som tjej eller kille; (2) nissarna ska tänkas i **flera lager, även i bilderna** (till exempel kropp, kläder, ansiktsfoto, luva), inte som en enda bild; (3) alla 60 nissar ska **stämma överens med stilen på bilderna**, den nya mer verklighetstrogna teckningen i `docs/design/referens/startsida-tv.png` och `lobby-tv-nissar.png` (samma ansiktsform, spetsiga öron, luva med pälskant, kläder med mönster som matchar luvan); (4) spelarens foto ska kunna sticka ut **nedanför tomtens hakkant**, men **luvan ligger alltid överst**: fotot kan aldrig hamna ovanpå luvan.
- Detta ersätter 30 nissar i `docs/design/CHARACTERS.md` och de tolv i beslutet 2026-12-16. Specen och ordlistan ska uppdateras i det ärende som skapas.
- Beslut (ägaren, muntligt): nissen **slumpas**, utan dubbletter inom spelsessionen. Spelaren behöver **inte** fylla i om den är tjej eller kille: nissen slumpas som standard bland alla 60. Därefter kan spelaren slumpa fram en ny, antingen en tjej eller en kille (frivilligt). Att välja en bestämd av de 60 är inte med nu.
- Beslut (ägaren, muntligt): fotot ligger **över** halsduk och krage, så hakan får sticka ut lite över kragen. Lagerordning underifrån: kropp och kläder (med halsduk/krage), ansiktsfoto, luva överst.
- Beslut (ägaren, muntligt): fotot får **inte vara bredare än att det ryms mellan öronen**. Bredden begränsas alltså av avståndet mellan nissens öron, medan fotot får sticka ut nedåt över kragen.
- Fråga kvar till ägaren: vem som tecknar de 60 (hör ihop med #85, målade tillgångar).
- Inga teknikval låses av detta beslut.

## 2026-12-19 – Ansiktet anpassas till ett hål i nissen (ersätter lagerbeslutet)
Önskat av ägaren (muntligt): man struntar i lagren. Varje nisse är **en färdig bild med ett hål för ansiktet**, och spelarens foto anpassas till det hålet. Hålet får gärna vara **avlångt** (oval) så att ansiktet ryms bra.
- Detta ersätter lagerordningen, kravet att fotot får sticka ut över kragen och kravet att luvan ritas över fotot i beslutet ovan ("60 unika nissar"). Det som gäller kvar: 60 unika nissar (30 tjejer, 30 killar), slump som standard med frivillig omslumpning av tjej eller kille, och att nissarna följer stilen i referensbilderna.
- Följd: fotot syns bara genom hålet, så det kan aldrig hamna över luva, öron eller krage och är aldrig bredare än hålet. Varje nisse behöver en definierad hålform och ett läge för hålet.
- Förslag, inte beslut (frågor till ägaren): om bilderna på nissarna får skapas i förväg med en AI-bildtjänst. Beslutet 2026-12-16 "Nissebilder utan AI i spelläget" gäller bara under själva spelsessionen; att skapa tillgångarna i förväg är inte uttryckligen beslutat. Inga teknikval låses av detta beslut.

## 2026-12-19 – Nissebilderna skapas i förväg med en gratis AI-bildtjänst (test med en nisse)
Godkänt av ägaren (muntligt): de 60 nissebilderna får skapas i förväg med en AI-bildtjänst, men tjänsten måste vara **gratis**. Vi börjar med **en** nisse som test (stil, spetsiga öron, luva, hål för ansiktet). Beslutet 2026-12-16 ”Nissebilder utan AI i spelläget” gäller oförändrat: ingen AI under själva spelsessionen.
- Krav på tjänsten: gratis (inga betalningar), genomskinlig bakgrund eller möjlighet att göra ett genomskinligt hål, och rätt att använda bilderna i spelet.
- Aldrig något verkligt foto till en AI-tjänst: bara fiktiva nissar. Repot är offentligt.
- Kontrollerat 2026-12-19 (sökning, inte provkörning): Leonardo.ai – gratis 150 tokens per dag, kommersiell användning tillåten även på gratisplanen enligt deras hjälpsida, men Leonardo äger gratisbilderna och de är offentliga. Scenario – gratis 50 krediter per dag, men gratisbilder får inte användas kommersiellt. Ludo.ai – kvot och villkor oklara. Ideogram och Pincel – uppgifter om kommersiell användning bara från tredje part.
- Nästa steg: ägaren gör ett gratiskonto och provar en nisse; resultatet avgör om vi går vidare med alla 60. Villkoren kontrolleras i tjänstens egna villkor innan bilderna läggs i repot.

## 2026-12-19 – Nissar för spelarna, en alv som berättare
Bekräftat av ägaren (muntligt, svar på fråga om de 60 figurerna): spelarna är **nissar** (de 60), och det finns **en alv**, berättaren, som har berättarröst. Berättaren som alv och berättarrösten finns redan i tidigare beslut (”Berättaren är en alv som står utanför Tomtebyn”, ärende #73); inget nytt byggs av detta.

## 2026-12-19 – Inga tomteskägg: nissebilderna görs om
Önskat av ägaren (muntligt): nissarna ska **inte ha tomteskägg**, och det gäller även killarna. **Undantag:** de nuvarande skäggiga nissarna (de två testbilderna med långt vitt skägg) får finnas kvar. Alla **nya** bildtexter ska ange tjej eller kille, och killarna ska vara utan skägg.
- Bildkrav för varje nisse: PNG med äkta genomskinlighet (bakgrunden och hålet), samma avlånga hål för ansiktet på alla, inget skägg, spetsig luva med pälskant, spetsiga öron, stil som på referensbilderna. Se `docs/design/NISSE_BILDKRAV.md`.
- De nuvarande testbilderna ligger inte i repot (JPEG utan genomskinlighet, och villkoren för Leonardos gratisbilder är inte genomlästa av ägaren). Genomskinlig PNG krävs även för de skäggiga om de ska användas.

## 2026-12-19 – 32 unika nissar, helkropp och ansiktszoom
- Godkänt (ägaren): Det ska finnas 32 unika nissebilder (ersätter målet 60). 20 finns nu (N01–N20) och ersätter alla tidigare platshållarnissar; 12 återstår.
- Godkänt: Bilderna lagras som helkroppsbilder och spelet visar dem ofta i helkropp (till exempel lobbyn). I TV-marginalen under spelet zoomas alla nissar in på ansiktet: från axlarna upp till luvan.
- Godkänt: Inga dubletter; slumpen delar ut varje nisse högst en gång per spel.

## 2026-12-19 – Fyra berättar-alvar, nissarna är unisex
Godkänt av ägaren (muntligt):
- Det finns 4 alvar som berättare: 2 kvinnliga och 2 manliga. Spelet slumpar fram en alv som berättare. Kvinnliga alvar har kvinnlig röst, manliga manlig. Alla har en ganska ljus stämma.
- Rösten ska tala långsamt och tydligt. Den nuvarande rösten är för ond och svår att uppfatta, så det höjda, busiga tonläget tas bort. Tempo, tonläge och licens för varje röst provas och kontrolleras före användning (se #52 och rösten Piper/KBLab).
- Nissarna är unisex. Ingen nisse är tjej eller kille och spelaren behöver inte ange kön. Spelaren kan slumpa fram en ny nisse (utan val av kön). Detta ersätter det tidigare förslaget att slumpa fram tjej eller kille, och de 12 återstående nissarna (mål 32) behöver inte delas efter kön.

## 2026-12-19 – Bakgrundsbilder per miljö (förslag för rundornas platser)
- Beslut (ägaren levererade bilderna): sex miljöbilder i samma stil (byn, biblioteket, skogsstigen, tomteverkstaden, frusna sjön, kyrkan) används som bakgrund på TV och mobil. WebP, se `docs/design/BAKGRUNDER.md`.
- Förslag, inte beslut: vilken miljö som hör till vilken runda. Nu är det en platshållare (`web/src/scenes.ts`) tills mysteriets platser är definierade.

## 2026-12-19 – Ljusare berättarröst och övergångsfilmer (förslag, ägaren bad om ljusare röst)
- Berättarrösten var för mörk och murrig (tonläge 0,82, eko). Ny standard: tonläge 1,12, tempo 0,82, inget eko, basen dämpad och diskanten lyft. Uppmätt tyngdpunkt i spektrum för samma mening: 882 Hz → 1460 Hz. Det är en mätning, inte en provlyssning: ägaren bör lyssna och säga till om det ska justeras. Kvinnliga alvar får fortfarande samma röst tills en kvinnlig svensk röst med fri licens har hittats (ärende #105).
- Övergångsfilmerna `alv-snurr` (spelstart och slutscen) och `alv-vandring` (start av varje runda) spelas på TV:n, utan ljud, och hoppas över vid minskad rörelse. Vilka tillfällen som passar är mitt förslag och väntar på ägarens godkännande.

## 2026-12-19 – Kort intro, automatisk start och tydlig vinnare (godkänt av ägaren, ärende #115)
- Introt är minimalt: alven presenterar på TV:n med röst och texten skrivs ut medan alven pratar (som en textning). Introtexten är en kort mening. Berättelsens relationsrader visas inte längre i introt utan i runda 1.
- Spelet startar i mobilerna av sig självt när alven pratat klart. Ingen Klar-knapp i introt. TV:n har knappen "Hoppa över introt". Är ljudet av eller blockerat går tiden ändå utifrån textens längd.
- Charad: den som gissar får en mening om att någon annan visar och att hen ska gissa. Den som visar får "det är din tur" utan att prata, sedan 3 sekunders paus och därefter läses uppdraget upp. Uppläsningen startar av sig själv (knappen finns kvar om webbläsaren kräver tryck).
- När den som visat tryckt på namnet visas vinnaren på alla skärmar, och därefter (efter ca 2 sekunder) får medspelarna knappen "Överklaga" (tidigare "Protest"). Omröstningen är oförändrad.

## 2026-12-19 – Spelbok med privata anteckningar mellan rundorna (ägaren, första delen av #12)
- Mellan varje spelrunda kan spelaren skriva ledtrådar i sin spelbok. Anteckningarna är endast för privat bruk och sparas bara i den egna telefonen (webbläsarens lagring, per rum). De skickas aldrig till servern, TV:n eller andra spelare. Ett e2e-test kontrollerar att texten inte går över nätverket.
- Spelboken visas inte i introt och inte under pågående minispel. Anteckningarna rensas när spelaren lämnar spelet (stämmer med tidigare beslut att privata anteckningar försvinner då).
- Första versionen är en enda fri textruta. Misstänkta, markeringar och misstankeskala ur #12 återstår. Fritext är mitt förslag och väntar på ägarens godkännande.

## 2026-12-19 – Presentation av alla nissar och bybor, frostat glas och minimalism (godkänt av ägaren)
- Efter alvens inledning presenteras alla spelade nissar (med bybo och relation) och alla byns bybor, en i taget, på TV:n innan spelet går vidare i mobilerna. Byborna visas som enkla ritade figurer med namn tills riktiga bilder finns (ägarens val). Presentationen röjer inget om lösningen eller vem som larmar.
- Alvens snurrfilm spelas inte längre när spelet startar (alven pratar då själv). Den spelas när finalen börjar. Vandringen spelas som förut när en runda börjar. (Mitt förslag, väntar på ägarens godkännande.)
- Stil: mer frostat glas, delvis genomskinligt, så att bakgrundsbilderna syns (ägaren). Paneler har mörk, halvgenomskinlig ton med suddad bakgrund och tunn ljus kant i stället för pergament och tjocka ramar. Fasens rubrik är liten och diskret. Bara det som kräver spelarens fokus är stort och starkt. Gäller `docs/design/DESIGN_SYSTEM.md` informationsnivå 1–2.
