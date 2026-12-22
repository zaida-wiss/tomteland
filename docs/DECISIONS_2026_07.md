# Historik 2026 – 20 december, del 3

[Beslut och senare ändringar](DECISIONS.md)

## 2026-12-20 – Tio minispel, ett per plats; ett minispel är en spelrunda (godkänt av ägaren, avgör öppen punkt i posten ovan)
Det blir **10 minispel**, ett per plats. **Ett minispel är en spelrunda**, även om minispelet självt har många turer eller omgångar inuti (till exempel Julcharader, som har flera turer). De tio spelomgångarna före finalen är alltså de tio minispelen.
- Tolkning, att bekräfta: de tio spelrundorna **ersätter de fem huvudrundorna**, så att en huvudrunda är ett minispel på en plats med ledtrådar i anslutning till det (ägaren svarade "precis").
- Detta ersätter tidigare beslut om fem huvudrundor och att finalen kommer efter den femte. De beslut som refererar till "tredje huvudrundan" (till exempel att den första gissningen låses upp) och "femte rundan" (till exempel att exakt en lösning ska återstå) måste räknas om till tio rundor.
- Förslag, inte beslut: första gissningen låses upp efter sjätte minispelet (samma proportion som tredje av fem), och exakt en lösning återstår efter det tionde.
- Öppet: att tio olika minispel finns (i dag finns bara några få, se `docs/specs/minispel/README.md`), i vilken ordning platserna och spelen kommer, och hur lång spelkvällen blir med tio minispel.

## 2026-12-20 – Tio minispel ersätter de fem huvudrundorna; gissning efter sjätte (godkänt av ägaren, bekräftar posten "Tio minispel, ett per plats")
Ägaren svarade "ja, ja på alla" och bekräftade därmed:
- De **tio minispelen ersätter de fem huvudrundorna**. Finalen kommer efter det tionde.
- **Första gissningen låses upp efter sjätte minispelet** (samma proportion som tredje av fem).
- **Exakt en lösning ska återstå efter det tionde minispelet.**
- Besluten som nämner tredje och femte huvudrundan gäller nu sjätte och tionde minispelet. Målet på cirka 10 % träffchans räknas efter sjätte.
- Öppet: att tio olika minispel finns (i dag bara några få), i vilken ordning platserna och spelen kommer (fast eller slump), hur lång kvällen blir, och att kod och spec som utgår från fem rundor (`server/src/story-blocks.ts` har ledtrådsrundor 1–5, `web/src/scenes.ts` har fem miljöer) ska ändras i eget ärende med TDD.

## 2026-12-20 – Första minispelet är Would you rather (godkänt av ägaren, preciserar posterna om Would you rather och auktionen)
Det **första av de tio minispelen är "Would you rather"**, på första platsen. Det ersätter tidigare formulering att det spelas "före spelet" eller "i början".
- Auktionen på fördelar hålls efter första minispelet, alltså **efter "Would you rather"**.
- Tomtepengar från "Would you rather" kommer från rätta gissningar per fråga (beslutet om tomtepengar för rätt gissning). Det är därmed det **tidiga spelet som ger de snabba pengarna** som auktionen kräver.
- Svaren används fortfarande till lagblandning och rollfördelning (besluten ovan), vilket nu sker redan efter första minispelet och gäller de nio följande.
- Öppet: att pengarna från "Would you rather" räcker till auktionen. Beloppet per rätt gissning är inte bestämt, och med gissning på bara en slumpad nisse per fråga och till exempel åtta frågor blir summan liten om beloppet är lågt. Antalet frågor i testet är inte heller bestämt. Beloppet och antalet frågor måste väljas så att en typisk spelare har råd att bjuda.

## 2026-12-20 – Would you rather: 50 tomtepengar till båda vid rätt gissning (godkänt av ägaren, avgör beloppet och ersätter "bara den som gissade")
Vid en rätt gissning får **både den som gissade rätt och den som blev rätt gissad** tomtepengar. Beloppet är **50 tomtepengar** (ägaren valde alternativ D).
- **Bekräftat av ägaren:** 50 gäller **var och en av de två** (100 totalt per träff). Det ska medvetet bli **mycket pengar i första spelomgången**, så att det räcker till auktionen.
- Det ersätter det obekräftade att bara den som gissade rätt får tomtepengar, och svarar på frågan om den som blev rätt gissad också får något.
- Följd: med sex frågor kan en spelare få upp till 300 som gissare och 300 som gissad, alltså högst 600 från ett enda minispel. Det är mycket mot en pott på 50 per spelare i andra minispel, men det är avsiktligt (ägaren). Antalet frågor är inte bestämt och kan sänkas för att hålla summorna rimliga.
- Öppet: antalet frågor, om beloppet ska vara lägre (till exempel 20) om det ska delas ut till båda, och att den som får höga summor fortfarande har något att spela för i de nio följande minispelen.

## 2026-12-20 – Would you rather har åtta frågor (godkänt av ägaren, avgör antalet frågor)
"Would you rather" har **åtta frågor**, med fyra svarsalternativ per fråga. Rätt gissning ger 50 tomtepengar till båda (beslutet ovan).
- Full pott: 400 som gissare och 400 som gissad, alltså högst 800 per spelare från första minispelet. Det är avsiktligt mycket pengar inför auktionen.
- Åtta frågor ger underlag för lagblandning och rollfördelning (svaren används i de nio följande minispelen).
- Öppet: att frågorna är skrivna (åtta frågor med fyra alternativ vardera), om frågorna är samma i alla mysterier, och hur lång första spelet blir (förslag: cirka 10–15 minuter).

## 2026-12-20 – Platsernas ordning slumpas; första platsen är fast (godkänt av ägaren, avgör ordningen)
Ordningen på de tio platserna och minispelen **slumpas i varje spel**. **Första platsen är fast** och har "Would you rather". Platserna efter den slumpas.
- Det ger variation mellan spelomgångar utöver lösning, ledtrådar och spelarnas val.
- Kravet på rättvis ledtrådsprogression kvarstår: Validatorn ska kontrollera att ledtrådarna efter slumpad ordning fortfarande leder till exakt en lösning efter tionde minispelet, och att målet på cirka 10 % träffchans gäller efter sjätte, oavsett ordning.
- Ledtrådar hör till platsen och spelet, så ordningen avgör när varje ledtråd kommer. Kontrollera att ingen ordning gör lösningen tydlig före sjätte minispelet.
- Öppet: hur ledtrådar fördelas på platser så att varje slumpad ordning är rättvis (förslag: varje plats har en ledtrådsuppsättning, och Validatorn kontrollerar de tio platsernas alla möjliga ordningar eller ett stickprov), och att tio olika minispel finns att para ihop med platserna (slumpas också, eller fast per plats).

## 2026-12-20 – Minispelen slumpas till platserna (godkänt av ägaren, avgör parningen av spel och plats)
Minispelen **slumpas till platserna** (efter "Would you rather" på första platsen). Samma plats kan alltså få olika minispel i olika spel. Detta stämmer med ägarens önskan om fler olika spelomgångar som slumpas fram.
- Minispelen får inte vara knutna till en plats i berättelsen; de måste fungera på vilken plats som helst (bakgrunden byts, regler och poäng är desamma).
- Öppet: om samma minispel får förekomma flera gånger i ett spel eller om de nio följande ska vara olika (förslag: olika), hur många olika minispel som behöver finnas (minst nio vid olika spel, i dag några få), och om vissa minispel utesluts på vissa platser (till exempel ett glidspel utan is).

## 2026-12-20 – Alla tio minispel är olika (godkänt av ägaren, avgör upprepning)
Samma minispel förekommer **högst en gång** i ett spel: "Would you rather" på första platsen och **nio olika minispel** på de övriga nio, slumpade till platserna.
- Det krävs därmed minst **tio olika minispel** totalt (Would you rather plus minst nio andra). I dag finns bara några få (se `docs/specs/minispel/README.md`), så resten behöver idéer och ärenden. Fler än nio går också, och då slumpas nio ur dem.
- Öppet: vilka minispel det blir (förslag: samla idéer i ett eget ärende och grilla dem ett i taget), och vilka som passar ihop med alla platser.

## 2026-12-20 – Skilj på plats och spel; 50 tomtepengar gäller i båda riktningarna (godkänt av ägaren, preciserar posterna ovan)
- **Plats** är var man är (en av de tio platserna, till exempel skogsstigen). **Spel (minispel)** är det man spelar där. **Man spelar ett spel på varje plats.** Platsen och spelet hålls isär: platsens ordning och spelets val slumpas var för sig (beslut ovan), och ledtrådarna hör till platsen och spelet i anslutning till varandra.
- **Would you rather, 50 tomtepengar:** beloppet delas ut **oavsett åt vilket håll träffen går**: både när någon annan satte dig i rätt ruta, och när du gissade någon annan i rätt ruta. Båda parter får 50 var (stämmer med beslutet ovan).
- Glossariet: **Minispel** beskrivs som "avgränsad utmaning inom en huvudrunda", men huvudrundorna ersätts av tio minispel, ett per plats. Glossariet bör uppdateras i samma ärende som koden.

## 2026-12-20 – Fingerstyrning utan reglage (ägarens krav, sagt i samtalet)
All styrning som går att göra med fingrar på skärmen ska göras med gester direkt på skärmen, inte med reglage: zooma, flytta, vrida och placera (dra och släppa). Exempel från ägaren: bilden/fotot i starten, där spelaren flyttar, zoomar och vrider med fingrarna. Gester får inte vara enda sättet; ett tillgängligt alternativ ska finnas (stämmer med kraven i `docs/design/DESIGN_SYSTEM.md`).
- Tillhör designspecen och ska föras in i `docs/design/DESIGN_SYSTEM.md` i eget ärende.
- Öppet: exakta gester per vy och alternativet för den som inte kan dra.

## 2026-12-20 – Skärmen hålls vaken från QR-inloggningen (ägarens förtydligande, preciserar beslutet 2026-12-19 "Ingen skärm får slockna under spel")
Skärmen på en mobil ska hållas vaken **från att spelaren har anslutit med QR-koden** och under hela spelet, inte först när spelet startar. Skärmen får alltså inte slockna i lobbyn och väntan före start.
- Lösningen per enhet är oförändrad: Screen Wake Lock, därefter dold ljudlös video som reserv, därefter en uppmaning att stänga av automatiskt skärmlås (beslutet 2026-12-19).
- Detta ändrar tidpunkten i förslaget 2026-12-18, där skärmlåset begärdes "när spelet har startat". Det begärs nu vid anslutning, begärs igen när sidan blir synlig, och släpps när spelet är slut eller spelaren har lämnat.
- Gäller TV:n på samma sätt: den ska inte slockna i lobbyn.
- Koden är inte ändrad. Ändringen görs i eget ärende med TDD.

## 2026-12-20 – Would you rather: vad svaren ska användas till (ägarens förtydligande, preciserar posterna om roller, lag och fördelar)
Ägaren förklarade vad meningen "svaren ska både spelas och utmanas utifrån vad de har svarat" betyder. Svaren i Would you rather används till tre saker:
1. **Skydd:** ingen ska få göra något hen absolut inte vill. Exemplet är att uppträda för andra, alltså allt som handlar om att stå i centrum offentligt när man inte tycker om det. Det stämmer med beslutet att svaren styr rollerna före slumpen ("Would you rather styr rollerna före slumpen").
2. **Underlag för att köpa fördelen att styra:** svaren avgör också om någon vill köpa fördelen att bestämma vem som ska göra vad, eftersom man utifrån svaren ser vem som skulle ogilla en uppgift (auktionsbesluten).
3. **Laguppsättning:** svaren behövs för att lagen ska bli en bra laguppsättning, med olikheter (beslutet om lagblandning).
- Ändrar inga tidigare beslut. Det köpta styrandet gäller som förut: den som pekas ut genom ett köp måste göra charaden om hen inte köper sig fri för 200 % (beslutet "Den utpekade kan köpa sig fri").
- Skillnaden mellan skydd och köp är en möjlig konflikt: skyddet säger "absolut inte vill", köpet kan tvinga fram just det. Det avgjordes tidigare till köpets fördel (ett medvetet, köpt undantag) men är inte bekräftat för det som ägaren nu kallar "absolut inte vill".
- Öppet: om skyddet ska gälla även mot köpt styrning för det man absolut inte vill (till exempel att uppträda), eller bara mot slumpen och testet.

## 2026-12-20 – Fördel: passa uppgiften vidare till någon annan (ägaren, preciserar fördelarna i auktionsposterna)
Ägaren: en fördel ska också kunna vara att **passa en uppgift vidare till någon annan**, om man får en uppgift man inte tycker om att göra. Ägaren bekräftade med "Och så är det" när detta sammanfattades som ett tredje sätt, utöver att styra vem som gör vad och att slippa en utmaning.
- Hänger ihop med skyddet i posten ovan ("vad svaren ska användas till") och med friköpet (200 %).
- Öppet: vem uppgiften passas till (köparen väljer, eller testet och sedan slumpen), vad det kostar, om det är samma sak som friköpet eller en egen fördel i auktionen, och om den som tar emot uppgiften kan avstå.
- **Avgjort 2026-12-20:** se posten "Beslut: den utpekade kan pekas ut och passa vidare" nedan.

## 2026-12-20 – Förslag, inte beslut: hemliga konstiga uppdrag via samtal, med rapportering (ägarens idé, grillas)
Idé från ägaren, sagd i samtalet och tydliggjord efter en avbruten mening: under spelets gång kan en spelare **få ett samtal med ett konstigt uppdrag** att utföra. Medspelare ska **märka** om någon gör något konstigt och kan **notera och rapportera** det.
- **Lyckas man utan att bli rapporterad** innan nästa spelomgång (minispel) börjar, får man **en stor summa pengar**.
- **Rapporterar någon först och förhindrar** att uppdraget lyckas, får den som **först rapporterar** hela summan.
- Det ligger nära befintliga beslut: bybosamtal som kan vara sanna eller falska och som endast ringer den avsedda mobilen, det köpta utgående samtalet som en chansning, diskreta ledtrådar på mobil och att tomtepengar tjänas genom prestation och samarbete (inte personlighetsbeteende). Idén ger också ett sätt att tjäna tomtepengar och att spana på varandra, vilket passar detektivkänslan.
- Att avgöra innan beslut: vad ett "konstigt" uppdrag är och vem som skapar dem (färdiga, kurerade listor per jargong, barnvänliga och inga som utsätter någon för obehag, i linje med skyddet i posten "vad svaren ska användas till"); hur uppdraget når spelaren privat och hur många som får ett; hur man rapporterar och vad som händer vid fel rapport (förslag: kostar något eller ger ingenting, annars blir det ett sätt att spamma); om flera kan få samma uppdrag; hur summan sätts så att den inte rubbar vem som vinner; vad som räknas som "kommer undan" och när "nästa spelomgång börjar"; om uppdraget får störa pågående minispel (nej enligt tidigare beslut att sabotage och effekter inte påverkar bevis eller lösning, och ett uppdrag får aldrig vara en ledtråd eller påverka mysteriet); vad som gäller med få spelare; och hur det passar med att man inte får visa sin skärm och att privat data bara går till rätt spelare.
- Öppet: hela mekaniken. Inget är beslutat och ingen kod ska byggas.

## 2026-12-20 – Förslag, tillägg: man kan passa det konstiga uppdraget vidare, men då kan man inte rapportera (ägarens idé, tillhör förslaget om konstiga uppdrag)
Ägaren: fördelen att **passa en uppgift vidare** (posten "Fördel: passa uppgiften vidare") kan också användas på ett konstigt uppdrag från ett samtal: man styr det vidare till någon annan. **Men då kan man inte rapportera.**
- Tolkning, **inte bekräftad**: den som passar vidare kan inte rapportera uppdraget (varken sig själv eller den som tar över), så man kan inte både skjuta över det och sedan fånga mottagaren för att få summan.
- Att avgöra: om "kan inte rapportera" gäller bara det uppdraget eller resten av omgången, om mottagaren får veta att uppdraget passats vidare och av vem, om mottagaren kan avstå, om summan följer med mottagaren, och vad det kostar. Samma öppna frågor som för fördelen att passa vidare.
- Fortfarande förslag. Hör till ärende #155.

## 2026-12-20 – Beslut: den utpekade kan pekas ut och passa vidare, om hen har fördelen att passa vidare (ägaren)
Ägarens svar på frågan om den som absolut inte vill uppträda: **man ska kunna pekas ut och passa vidare, om man har en sådan fördel att passa vidare.** Hen går alltså inte fri från utpekande, men kan använda fördelen att passa vidare.
- Gäller **både i spelomgången** (minispelet, till exempel charaden) **och för uppdrag som kommer** (de konstiga uppdragen via samtal).
- Uppdragen kommer **via telefon**, från bybor (samtal på mobilen, enligt beslutet om bybosamtal).
- Det avgör den tidigare öppna frågan i posterna "vad svaren ska användas till" och "Fördel: passa uppgiften vidare": skyddet mot det man absolut inte vill gäller **inte** som ett förbud mot att peka ut. Utan fördelen att passa vidare gäller att den utpekade måste göra det (eller köpa sig fri, 200 %).
- Fortfarande öppet: vem uppgiften passas till, vad det kostar, om mottagaren kan avstå, och om man kan äga fördelen från start eller måste köpa den.
- Det konstiga uppdraget är fortfarande förslag (#155); detta beslut gäller bara att passa vidare får ske både i spelomgången och för uppdragen.

## 2026-12-20 – Förslag, tillägg: ett samtal i början av varje ny miljö, olika information till alla (ägarens idé, tillhör förslaget om konstiga uppdrag)
Ägaren förklarade vad "via telefon från bybor" betyder: **i början av varje ny miljö kommer ett samtal** till spelarna, och **alla får olika information**.
- **Några får uppdrag:** att göra något **utan att det märks** (de konstiga uppdragen).
- **Några får rykten** där man **inte vet om de är sanna eller inte** (stämmer med beslutet att bybosamtal kan vara sanna eller falska).
- Resten av posterna gäller: uppdraget kan rapporteras, den som passar vidare kan inte rapportera (se tidigare tillägg).
- Tolkning, **inte bekräftad**: "miljö" betyder den plats eller det minispel som byts (tio platser). Då kommer samtalen en gång per plats.
- Att avgöra: vad "miljö" exakt är, hur många som får uppdrag respektive rykte, om alla alltid får något, om olika spelare kan få motstridiga rykten, och att samtalen aldrig är en ledtråd eller påverkar mysteriets sanning.
- Fortfarande förslag. Hör till ärende #155.

## 2026-12-20 – Förslag, tillägg: samtalet är privat på den egna mobilen, med uppläsning i örat (ägarens idé, tillhör förslaget om konstiga uppdrag)
Ägaren: bara spelaren själv vet vad samtalet innehåller. Det står i **den egna telefonen**, med möjlighet till **uppläsning i örat** som i ett telefonsamtal, **precis som rösten vid charader**.
- Gäller både uppdrag och rykten. Ingen annan ser eller hör innehållet; det följer beslutet att privat data bara går till rätt spelare och att man inte visar sin skärm.
- Att avgöra: hur det samordnas med uppläsningen vid charader (samma röst och samma sätt att lyssna), text som alternativ för den som inte vill eller kan lyssna (tillgänglighet), och att uppläsning inte hörs av andra i rummet (hörlur, lågt ljud).
- Tolkningen av "miljö" (ett samtal per plats) är fortfarande obekräftad.
- Fortfarande förslag. Hör till ärende #155.

## 2026-12-20 – Förslag, tillägg: samtal och ledtrådar delas ut jämnt, med poäng för värdet (ägarens idé, tillhör förslaget om konstiga uppdrag)
Ägaren: samtalen och ledtrådarna **måste delas ut jämnt (rättvist) mellan spelarna**.
- **Bedöm hur bra en ledtråd är** och sätt ett **poängvärde** på den.
- **Fördela ledtrådar och samtal** så att alla spelare i slutändan får **lika många poäng** av motsvarande slag.
- Tolkning, **inte bekräftad**: poängen är ett internt värde för att jämna ut, inte tomtepengar eller en synlig poäng för spelaren. Rykten, uppdrag och riktiga ledtrådar kan vägas var för sig.
- Att avgöra: vem eller vad som sätter poängen (mysteriets skapare och validatorn, eller en regel i motorn), vad ett poängvärde mäter (hur mycket ledtråden avslöjar), hur det jämnas ut när spelarantalet eller antalet ledtrådar inte går jämnt upp (2–30 spelare), om falska rykten ska ha poäng, hur det hänger ihop med beslutet att alla ska kunna lösa mysteriet och att ingen lösning eller hemlighet exponeras, och att jämn fördelning inte avslöjar något om sanningen.
- Fortfarande förslag. Hör till ärende #155 (och rör mysteriets ledtrådar i `MYSTERY_VALIDATOR_SPEC.md`).

## 2026-12-20 – Bekräftat av ägaren: ledtrådspoängen är ett internt värde som spelarna aldrig ser
Ägaren bekräftade tolkningen i posten "samtal och ledtrådar delas ut jämnt": poängen är **bara internt**, **spelarna ser den aldrig**. Syftet är att spelarna får **liknande förutsättningar att lista ut sanningen i mysteriet**.
- Det är alltså inte tomtepengar och inte en synlig poäng.
- Ersätter "inte bekräftad" i den tolkningen. Själva mekaniken (vem som sätter poängen, utjämning vid 2–30 spelare, poäng för falska rykten) är fortfarande öppen och hör till förslaget i #155.

## 2026-12-20 – Misstankar i spelboken, inspirerat av Lovable-prototypen (ägaren, #12)
- Ägaren valde att ta in Lovable-designen där den förbättrar produkten, och att börja med fliken Misstankar i spelboken (#12).
- Spelboken får flikarna Anteckningar och Misstankar. Under Misstankar visas varje nisse med porträtt och namn.
- **Fem misstankegrader (1–5) och graden 0** (ägaren). **Alla nissar börjar på grad 3** (ägaren, ersätter ”omarkerad”; det ändrar neutral startnivå i beslutet 2026-12-16 till grad 3). 0 betyder fri från misstanke och nissan blir grå.
- **Sortering** (ägaren): listan uppdateras löpande med högst grad överst och alfabetiskt inom samma grad. Fria (0) hamnar alltså sist.
- Tryckknappar i stället för dra-och-släpp tills ägaren väljer annat (förslag).
- Bedömningen sparas bara i telefonen (per rum), skickas aldrig till servern, och rensas när spelaren lämnar spelet. Ett e2e-test kontrollerar att inget skickas.
- Inte med än: sammanvägd misstankemätare, karta och relationer (layout och synlighet är fortfarande öppna beslut). Lovable-prototypens kartflik och relationstyper används bara som referens.
## 2026-12-20 – Would you rather: första bygget är frågeflödet, med Lovables utseende (ägaren valde "bara frågeflödet", #158)
- **Med:** åtta frågor, fyra svarsrutor (▲ ● ■ ◆), alla placerar sig själva hemligt och gissar var sin slumpade, unika nissekompis står, TV:n avslöjar var alla stod och vilka gissningar som träffade, sedan nästa fråga. Efter åttonde frågan börjar första rundan. Utseendet är hämtat från Lovable-prototypen (fyra symbolrutor på TV:n, 2×2-rutor på mobilen, hela nissar i rutorna vid avslöjandet, träffar som par med 🔍 ✓).
- **Inte med än:** tomtepengar (50 till båda), köp av nackdelar, att svaren styr roller och lag, frågornas slutliga innehåll och få spelare (färre än 4). De följer av besluten ovan och byggs i egna steg.
- **Mitt val, ej sagt av ägaren:** flödet ligger efter introt och före första rundan, och spelfasen heter fortfarande Introduktion medan frågorna spelas. TV:n har en knapp som hoppar över hela Would you rather (med bekräftelse). Texterna till de åtta frågorna är tillfälliga. Pausa fungerar som vanligt. En frånkopplad nisse stoppar inte avslöjandet.
- **Ändrade tester:** introt leder nu till Would you rather i stället för direkt till första rundan. Befintliga tester som startar första rundan hoppar över Would you rather (hjälpare `skipIntro` i e2e och `host skip` i enhetstester). Inga tester försvagades.
- Lovables prototyp har andra summor (startsaldo 0 mot beslutade 150) och visar inte gissningen på mobilen; de delarna följer besluten, inte prototypen.
- **Ägaren (2026-12-20, ändrar mitt val ovan):** man går inte vidare förrän alla är klara. Efter avslöjandet måste alla anslutna trycka på "Nästa fråga". En frånkopplad spelare stoppar inte de andra.
- **Ägaren (2026-12-20):** spelarpanelen uppe på TV:n visar vem som har svarat och vem man väntar på (✓ eller ⌛), före avslöjandet. Efter avslöjandet visar den vem som är klar för nästa fråga. Aldrig vad någon valde.
- **Ägaren (2026-12-20):** frågorna ska bygga på Big Five. Det är inte byggt: de åtta texterna är tillfälliga, och hur frågorna kopplas till Big Five (vilka drag, hur svaren tolkas) ska grillas först.
- **Ägaren (2026-12-20):** Would you rather kan spelas från 2 spelare. Det är vad motorn redan gör. "Upp till 30" sades på ett röstsamtal och bekräftas; spelstart tillåter fortfarande bara 2–4 spelare (MVP), så taket ändras inte nu. Logiken för frågorna fungerar för vilket antal som helst, men TV:ns spelarpanel och rutorna är inte provade med fler än 4.

## 2026-12-20 – Beslutslogg: hur Would you rather och frågorna byggs (ägaren, samlat av Claude)
**Bekräftat av ägaren i samtalen i dag:**
- **Antal:** det ska vara **8 frågor**, utformade för att ge **så bred personlighetsprofil som möjligt** på de åtta. (Avgör "8 eller 16": det blir 8.)
- **Plats i spelet:** alla Would you rather-frågor kommer **före första minispelet**. Frågorna som kommer efter det är inte Would you rather på samma sätt.
- **Senare platser:** får en annan frågetyp om misstankar, där man placerar ut en spelare som har med misstankar att göra, ungefär som i Förrädarna. Inte byggt; måste grillas först.
- **Alla måste vara klara** innan nästa fråga. En frånkopplad spelare stoppar inte de andra.
- **Spelarpanelen på TV:n** visar vem som svarat och vem man väntar på (✓ eller ⌛), aldrig vad någon valde.
- **Från 2 spelare** (motorn gör redan detta).
- **Misstankar:** grad 0–5, 0 = fri (grå), alla börjar på 3, högst överst och alfabetiskt inom graden.
- **Lovable:** ta bara in det som är bättre UX och som bekräftar det vi redan planerat. Inget som inte är beslutat hos oss.
- **Big Five** är grunden för frågorna.
- Ansiktsmålningen som nämndes under samtalet hör inte till spelet.

**Bekräftat av ägaren (röstsamtal, kan vara felhört):**
- **Frågorna ska kunna läsas och förstås av barn.**
- **Uppläsning:** barnen ska kunna lyssna på frågan och svarsalternativen **så många gånger de behöver**.
- **Fyra varianter per frågetyp, slumpade:** varje frågetyp behövs för att ta reda på en viss sak, men det finns fyra formuleringar av frågan för att ta reda på just den saken, och en slumpas fram.
- **Ett telefonsamtal per plats:** alla spelare får ett samtal samtidigt och pratar med varandra eller med någon i telefonen. Efter samtalet får man en stund att utbyta information med varandra, sedan går man vidare. Mellan spelrundorna kommer också information.
- Ägarens första beskrivning att varje plats skulle ha åtta Would you rather ändrades av henne senare: de personlighetsfrågorna kommer bara före första minispelet (se ovan).

**Fortfarande öppet:**
- **"Upp till 30" spelare:** spelstart tillåter fortfarande 2–4 (MVP), taket ändras inte nu.
- **Barnens ålder** (målgrupp för läsbarhet och uppläsning).
- Hur svaren tolkas till Big Five och hur de sedan används (lagblandning, roller, skydd för den som uppträder). Förslaget ligger i frågebanken ovan, inte beslutat.
- De nuvarande åtta frågetexterna i koden är tillfälliga.

## 2026-12-20 – Fem svarsrutor, poäng och uppläsning av alternativen (ägaren, röstsamtal, #158)
- **Fem svarsrutor** i stället för fyra, en per Big Five-drag (Öppenhet, Plikttrogenhet, Extraversion, Vänlighet, Lugn). Ersätter beslutet om fyra rutor ovan. Byggt: fem symbolrutor (▲ ● ■ ◆ ★) på TV och mobil, och val och gissning går 0–4.
- **Svaren ger poäng** så att man kan bygga bra lag och mäta det. Byggt i motorn: varje val ger ett poäng åt rutans drag, summerat över de åtta frågorna (0–8 per drag, åtta poäng totalt per spelare). Poängen sparas internt (`traits`) och syns aldrig i vyn. **Inte byggt och inte bekräftat:** hur poängen används till lagbygge (förslag: blanda efter skillnad), roller eller skydd för den som uppträder.
- **Uppläsning av alternativen** (ny regel): en knapp spelar upp **alla alternativ** högt, och **texten lyser på det alternativ som läses upp just nu**. Gäller även frågan, som barn ska kunna lyssna på hur många gånger de vill (se ovan). **Inte byggt än.** Kvar att avgöra: inspelade klipp (förslaget räknar 240 korta) eller talsyntes, och om knappen finns på TV, mobil eller båda.
- Frågetexterna i koden är fortfarande tillfälliga, nu med fem svar var. Kopplingen till de riktiga Big Five-frågorna (docs/specs/WYR_QUESTION_BANK_DRAFT.md) är inte gjord.
- **Blandade rutor på telefonen** (ägaren): vilket alternativ som hamnar i vilken ruta slumpas på varje telefon och fråga. Symbolen följer alternativet, så att telefonen går att matcha mot TV:n, som visar alternativen i fast ordning. Byggt. Val och gissning skickas som alternativets nummer, inte rutans.
- **Layout på telefonen** (ägaren, röstsamtal): rutnät med två kolumner, de fem svaren i rader om 2, 2 och 1, och **en sjätte ruta som är tom**, där man ska placera ut nissarna på spelplanen. Byggt: fem svar och en tom, reserverad ruta. **Inte byggt:** att placera ut nissar i rutan eller dra och släppa. Hur det ska fungera (dra nissen från sjätte rutan till ett svar?) och om det ersätter tryckknapparna måste grillas först; tidigare beslut om Misstankar säger tryckknappar tills ägaren väljer annat.
- **Uppläsningsordning** (ägaren): alltid från vänster till höger och sedan neråt, i den ordning rutorna visas, oavsett blandningen. Inte byggt. Röst och enhet är öppet.
- **Specifikation:** besluten ovan, vad som är byggt och vad som är öppet är samlade i `docs/specs/minispel/would-you-rather.md`, med förslag på ärenden att bryta ut. Inga ärenden är skapade än.
- **Svarens längd** (ägaren, röstsamtal): barn som inte kan läsa har rösten, så taket på sju ord per svar gäller inte strikt. Ungefär **en mening** per svar, hellre roligare än kortare. Ersätter sjuordsgränsen i frågebanksförslaget.
- **Uppläsning och blandade rutor** (ägarens invändning, röstsamtal): eftersom rutorna slumpas per telefon går det inte att läsa upp alternativen gemensamt från TV:n i en ordning. **Förslag, ej bekräftat:** uppläsningen sker på varje telefon, i telefonens egen ordning (vänster till höger, neråt). Hör ihop med den befintliga uppläsningsknappen för uppdrag.
- **Uppläsning: inspelade klipp, per telefon** (ägaren, röstsamtal, svarar på förslaget ovan; transkriptionen var otydlig i början): uppläsningen görs av **korta inspelade röstklipp, ett per fråga och ett per svarsalternativ**, som spelas upp på telefonen **i den ordning alternativen visas där**. Ersätter "förslag, ej bekräftat" och valet klipp eller talsyntes. Öppet: vems röst, hur klippen spelas in och lagras, och att varje fråga har fyra varianter (alltså fler klipp). Inte byggt.
- **Frågebanken är 32 frågor** (ägaren, röstsamtal): åtta frågetyper med fyra varianter var, och **en variant per grupp dras per spel**, alltså åtta frågor. Ersätter förslagets 10 grupper och 40 frågor. Dragningen är inte byggd (koden har åtta fasta frågor).
- **Symbol som passar varje svar** (ägaren, röstsamtal): alla svarsalternativ ska ha en symbol som passar texten, som bildstöd så att det blir lättare för barn. Enligt designspecen gissas inte symboler: de **väljs i designarbetet** och är inte valda. Dagens former (▲ ● ■ ◆ ★) är tillfälliga platshållare. Inte byggt.
- **Symbolen är en genererad bild, inte en emoji** (ägaren, röstsamtal): bildstödet till varje svar är en riktig bild som genereras och läggs in i spelet. Det är en bildfil per svar (160 för 32 frågor med fem svar). Hur bilderna genereras, stil och var de lagras (repot är offentligt) är öppet och hör till designarbetet. Inte byggt.

## 2026-12-20 – Svarsbilderna får AI-genereras i förväg, aldrig under spelet (ägaren, röstsamtal)
- Bilderna som bildstöd till svarsalternativen i Would you rather (160 stycken för 32 frågor med fem svar) **får göras i förväg med en AI-bildtjänst** och läggs sedan in i spelet som vanliga bildfiler.
- **Ingen AI-bildgenerering under själva spelet**, i linje med beslutet 2026-12-16 om nissebilder utan AI i spelläget.
- Ett ärende utreder vilka bilder som behövs och hur de görs smidigast och snabbast med bibehållen kvalitet (se ärendet nedan). Vilken tjänst, stil och var bilderna lagras är öppet och utreds i ärendet. Repot är offentligt: bara bilder vi får publicera, och inga hemligheter eller nycklar i repot.

## 2026-12-20 – De 32 frågorna är beslutade (ägaren, röstsamtal)
- Ägaren godkände frågebanken i den aktuella versionen av frågedokumentet: **32 frågor, åtta grupper × fyra varianter, en variant per grupp dras per spel.** De är inlagda i specen som beslutade: `docs/specs/WYR_QUESTIONS.md`. Frågeförslaget (`WYR_QUESTION_BANK_DRAFT.md`) behålls som bakgrund.
- **Big Five-kopplingen är inte validerad.** Frågorna är egna och inte hämtade ur ett prövat test, och tvingat val av ett svar av fem ger relativa poäng. Poängen är en spelprofil, inte en personlighetsmätning.
- **Inte inlagt i koden än:** koden har fortfarande åtta tillfälliga frågor. Att lägga in de 32 och dra en variant per grupp är ett eget steg (se ärendeförslagen i `docs/specs/minispel/would-you-rather.md`).

## 2026-12-20 – Frågebanken är 40 frågor, fem varianter per grupp (ägaren, röstsamtal, ändrar 32 till 40)
- Banken är **40 frågor: åtta grupper × fem varianter (A–E), fem svar per fråga**, så att alla fem svar på varje fråga testar ett drag var. En variant per grupp dras per spel (åtta frågor). Ersätter 32 (fyra varianter).
- Bilderna blir **200** (40 × 5) i stället för 160, och uppläsningsklippen **240** (40 frågor och 200 svar). Ärende #159 är uppdaterat.
- De 32 frågorna i `docs/specs/WYR_QUESTIONS.md` (variant A–D) är fortfarande beslutade. **Variant E är inte skriven än** och läggs in när frågedokumentet är klart. Big Five-kopplingen är fortfarande inte validerad.
- Inget är ändrat i koden.
- **Synkat:** variant E är skriven och alla 40 frågor (A–E) står nu i `docs/specs/WYR_QUESTIONS.md`. Frågeförslaget är uppdaterat till samma version och är bakgrund.


## 2026-12-20 – Sorteringskampen (godkänt)
Två skålar med en matsked föremål av olika färg eller typ i vardera. Byt plats på allt innehåll, ett föremål åt gången, en hand per förflyttning; handbyte mellan förflyttningar är tillåtet. Snabbast korrekt genomförda byte vinner. Alla samtidigt som standard, alternativt enskilt eller gruppvis, valt före start. Tydliga TV-instruktioner med uppläsning. Se [individuell spec](specs/minispel/sorteringskampen.md) och [samlad spec](specs/minispel/README.md).

## 2026-12-20 – Individuellt stopp och omstart i Sorteringskampen (godkänt)
Spelledaren kan via TV:n stoppa en enskild deltagares tid och ogiltigförklara en påbörjad spelrunda vid oväntat avbrott. Ogiltigförklarad spelrunda ger inget giltigt resultat; deltagaren återgår till startkön och kan flyttas med drag and drop. Vid omstart börjar tiden från noll. Övriga deltagares tider påverkas inte.
Endast deltagaren själv via sin mobil och spelledaren via TV får stoppa deltagarens tid.

## 2026-12-20 – Avbrott i lagspel (godkänt)
Vid avbrott i lagspel avgör spelledaren om det berörda lagets spelrunda ska ogiltigförklaras och startas om. Vid omstart nollställs samtliga tider för lagets aktuella spelrunda, även redan avslutade deltagares tider. Annars fortsätter laget utan den avbrutna spelaren. Andra lag påverkas inte. Ingen automatisk omstart. Vid individuell omstart bestämmer spelledaren startpositionen; deltagaren placeras inte automatiskt sist.

## 2026-12-20 – Maximal speltid och belöningspresentation (godkänt)
Tidsbaserade minispel har normalt en maximal speltid. Sorteringskampen har fem minuters maximal speltid. Efter varje minispel visas individuell utdelning och den totala potten uppdateras på spelpanelen. Befintlig tomtepengsmodell gäller. Placering vid tidsgräns och övergång efter utdelning är öppna.

## 2026-12-20 – Tvåminutersspelet (grundregler godkända)
Inga tillgängliga klockor; TV informerar om andningsfrekvens för vuxna och barn. Gemensam nedräkning tio sekunder, mobiler med baksidan uppåt, individuellt stopp vid uppskattade 120 sekunder. Namn visas i stoppordning utan tider tills alla stoppat. Därefter visas tider, vinnaren markeras efter fem sekunder och efter ytterligare fem sekunder sorteras listan efter absolut avvikelse. Se [individuell spec](specs/minispel/tvaminuterskanslan.md). Namn, tidsgräns och återstående edge cases är öppna.

## 2026-12-20 – Sorteringskampen: tio minuter och utebliven belöning (godkänt)
Ersätter tidigare femminutersgräns för Sorteringskampen. Maximal speltid är tio minuter (600 sekunder), exklusive förberedelse och nedräkning. Vid tidsgränsen stoppas tidtagningen automatiskt; uppdrag som inte slutförts markeras som ej slutförda och deltagaren får 0 tomtepengar. Hantering av eventuell återstående pott och exakt presentation/placering är öppna. Övriga minispels tidsgränser ändras inte.

## 2026-12-20 – Omfördelning av Sorteringskampens prispott (godkänt)
Tomtepengar som inte delas ut till deltagare med ej slutfört uppdrag fördelas mellan deltagarna som slutfört uppdraget enligt befintlig fördelningsmodell. Om ingen slutför uppdraget är hanteringen av potten ännu inte beslutad.

## 2026-12-20 – Sorteringskampen: två samtidiga bollar (godkänt)
Två bollar flyttas samtidigt, en i varje hand, så länge det finns två bollar kvar att flytta. Samma hand håller respektive boll under hela förflyttningen; överlämning mellan händerna är förbjuden. Armarna får korsas. Om endast en boll återstår får den flyttas separat.
Ersätter tidigare regel om ett föremål åt gången och förbud mot samtidiga förflyttningar.

## 2026-12-20 – Presentationsmusik för tvåminutersspelet (godkänt)
Stilla natt används som presentationsmusik när tävlingen presenteras. Inspelningen ska vara egen eller ha en licens som tillåter användning och distribution enligt befintlig ljudspec. Exakt inspelning och tidpunkt för uttoning är öppna; uttoning före nedräkningen föreslås för att inte ge en tidsledtråd.


## 2026-12-20 – Tio fasta platser (godkänt av ägaren)
Den fullständiga platsuppsättningen är: byn, gamla biblioteket, skogsstigen, tomteverkstaden, frusna sjön, kyrkan, bastun, pepparkaksbageriet, renstallet och julpostkontoret. Torget ingår i byn och är inte en separat plats. Detta preciserar tidigare beslut om sex befintliga miljöer och tio platser per spel. Tidigare beslut om ett minispel per plats och slumpad ordning med fast första plats kvarstår. Nya miljöer behöver motsvarande visuella och upplästa presentationer enligt gällande design- och tillgänglighetskrav.


## 2026-12-20 – Torget i byn är fast startplats (godkänt)
Torget i byn är den fasta första platsen, där deltagarna samlas och introduceras till mysteriet och spelar Would you rather enligt tidigare beslut. Torget ingår i byn och är inte en elfte plats. De övriga nio platserna besöks i slumpad ordning.


## 2026-12-20 – Final på torget (godkänt)
Efter det tionde minispelet återvänder deltagarna till torget i byn för den slutliga anklagelsen och avslöjandet av mysteriet. Finalen är inte en extra minispelsrunda eller en elfte plats.


## 2026-12-20 – Finalens två tidsfaser (godkänt)
Finalen på torget börjar med fem minuter öppen diskussion och frågeställningar. Därefter får deltagarna fem minuter att tänka och lämna sin slutliga röst. Öppet: om diskussionen måste upphöra under betänketiden, om röster får ändras före tidsgränsen, om finalen kan avslutas tidigare när alla röstat samt hantering av utebliven röst. Avslöjandet sker efter röstfasen enligt tidigare beslut.


## 2026-12-20 – Nedräkning i finalen (godkänt)
TV visar en tydlig nedräkning under båda finalfaserna, fem minuter vardera. När diskussionsfasen löper ut börjar betänke- och röstfasens nedräkning från 05:00. Ljudsignaler, mobilvisning och eventuell tidigare avslutning återstår att besluta.


## 2026-12-20 – Inledande fråga i finalen
Ägarens formulering för den öppna diskussionen: ”Vill ni fråga varandra någonting innan vi bestämmer oss?” Frågan visas på TV och läses upp enligt gemensamma tillgänglighetskrav. Föreslagen placering: direkt före start av diskussionens femminuterstimer.


## 2026-12-20 – Automatiskt avslut av finalröstningen (godkänt)
Finalens röstfas avslutas automatiskt när samtliga deltagare skickat in sina slutliga svar/röster, även om tid återstår. Fem minuter är maximal rösttid. Avslöjandet följer enligt tidigare beslut. Hantering av uteblivna eller ofullständiga röster vid tidsgränsen återstår att besluta.


## 2026-12-20 – Varierade mysteriescenarier
Vid spelstart slumpas ett scenario ur en scenariobank och nissarna tilldelas olika bybor slumpmässigt. Varje scenario utgår från en negativ händelse i Tomteland, inte nödvändigtvis ett mord. Barnanpassade, icke-våldsamma mysterier är föreslagen inriktning. Scenariots sanning och ledtrådar måste vara konsekventa inom spelomgången. Exakta scenariomallar, rollkombinationer och motiv återstår att besluta.


## 2026-12-20 – Barnversionens mysteriescenarier (godkänt)
Barnversionen får inte innehålla mord eller personskador. Mysterierna ska istället handla om olycksamma, tokiga missöden och otur, där nissarnas olika känslor kan driva deras handlingar. Föreslagen pedagogisk princip: skilj känslor, avsikter och handlingars konsekvenser åt, utan att stämpla någon som ond. Föreslagen säker innehållsgräns är även att utesluta våld. Exakta scenarier och motiv återstår att fastställa.


## 2026-12-20 – Fyra obligatoriska mysteriekategorier (godkänt)
Alla scenarier i alla spellägen ska besvara VEM, FÖREMÅL, PLATS OCH MOTIV. Varje scenario ska ha ett entydigt facit i dessa fyra kategorier. Ledtrådar, rykten, telefonsamtal och finalens svar ska vara förenliga med facit och tidigare beslut om källors sanningshalt. Ingen ytterligare obligatorisk mysteriekategori införs.


## 2026-12-20 – Motivfilter för barnläget (godkänt)
Mörka motiv ska uteslutas från barnläget. Endast barnanpassade motiv får förekomma i scenarier, facit, ledtrådar, rykten, samtal och svarsalternativ. Föreslagen teknisk lösning är en uttrycklig tillåtelselista för barnläget med filtrering före scenarioslumpning. Vanliga känslor som avundsjuka, oro och frustration får inte automatiskt likställas med mörka motiv. Exakt motivlista återstår att godkänna.


## 2026-12-20 – Barnlägets sex motiv (godkänt)
Barnlägets motivbank består av exakt sex alternativ med följande ordalydelse: Hade bråttom; Ville bara busa; Ville få en kompis; Var avundsjuk; Ville hjälpa till; Var nyfiken. Samma formuleringar används i svarsalternativ och uppläsning. Endast scenariokompatibla kombinationer får slumpas. Detta ersätter tidigare förslag på barnlägets motivlista.

### Idébank för vuxenspel (inte godkänd motivlista)
Den tidigare bredare listan bevaras som idéer: Hade bråttom, Var avundsjuk, Var nyfiken, Ville bara busa, Var rädd, Ville hjälpa till, Ville synas, Ville passa in, Ville överraska, Ville få en kompis, Blev arg, Missförstod något. Även tidigare föreslagna vuxenmotiv som stress och uppmärksamhetsbehov bevaras som idéer. Vuxenlägets slutliga urval är inte beslutat.


## 2026-12-20 – Händelsestyrd startplats och föremålskategori (godkänt)
Spelet startar på platsen där händelsen skett. Detta ersätter tidigare beslut om torget som fast startplats. Resten av platsordningen slumpas. Alla får veta vad som hänt vid introduktionen. VAD/FÖREMÅL avser vilket föremål som användes vid händelsen, inte nödvändigtvis det som försvann eller förstördes. Tidigare beslut om Would you rather som första minispel och final på torget kvarstår tills annat beslutas. Öppet: hur VAR ska vara en okänd lösningskategori när händelsens plats är känd vid start.


## 2026-12-20 – Fast startplats återställd och granskningsprincip
Torget i byn är åter fast startplats. Händelsens plats får inte avslöjas vid introduktionen eftersom VAR är en obligatorisk okänd lösningskategori. Detta ersätter beslutet om händelsestyrd startplats; förtydligandet om föremålskategorin kvarstår. Övriga nio platser slumpas, Would you rather är första minispel och finalen hålls på torget enligt tidigare beslut.
Vid grill-with-docs ska nya förslag kontrolleras mot befintliga beslut och spelmekanik före dokumentation som godkänt beslut. Vid konflikt eller orimlighet ska en motfråga ställas och konflikten lösas innan beslutet fastställs.


## 2026-12-20 – Fast föremålsbank per story och olika kategoriantal
Samma föremål används inom storyn Tomteland. Tolkning: en fast bank med åtta föremål per spelläge, gemensam för dess scenarier, med kompatibilitetskontroll av lösningar. Detta ersätter tidigare krav på scenariospecifika föremålsuppsättningar. Kravet på minst lika många föremål och motiv som platser tas bort; Validator kontrollerar svårighetsgrad och lösbarhet. Exakta föremål återstår att godkänna.


## 2026-12-20 – Spridningsgräns för privat information
Identisk privat information får tilldelas högst två unika spelare vid 2–10 deltagare, fyra vid 11–20 och sex vid 21–30. Gränsen gäller sammantaget över bybosamtal, privata ledtrådar och köpta informationsfördelar, inklusive Alibikollen (verifierat giltigt alibi för en nisse). Samma sakuppgift räknas gemensamt även om formulering eller kanal skiljer sig. Upprepad visning eller uppläsning för samma mottagare ökar inte antalet unika mottagare. Gemensamma ledtrådar på TV och muntlig informationsdelning mellan spelare omfattas inte. Avgörande information ska fortsatt kunna upptäckas gemensamt. Acceptans: kontrollera gränserna vid 2, 10, 11, 20, 21 och 30 deltagare samt samma sakuppgift över flera privata kanaler. Öppet: hur deltagarantalet fastställs vid permanent utträde och hur Alibikollens nisse väljs.
