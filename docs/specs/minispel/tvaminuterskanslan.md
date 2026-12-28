# Gissa tiden
Namnet är beslutat av ägaren 2026-12-23. Spelet hette tidigare Tvåminuterskänslan, och filen har kvar det gamla namnet så att länkar fungerar. Bygget: [#513](https://github.com/zaida-wiss/tomteland/issues/513).

Status: grundregler beslutade 2026-12-20; implementation återstår. Ingår bland de tio minispelen. Kallas även ”gissa tid” (ägaren, 2026-12-23).

## Syfte och förberedelser
Tidsuppfattning och koncentration. Inga synliga eller tillgängliga klockor i spelrummet. Alla deltagare har sin mobil. TV:n informerar om normal andningsfrekvens för vuxna och barn; barnvärden är åldersberoende. Faktavärden och uppläsningsmanus ska verifieras före implementation. Deltagarna andas naturligt; ingen förändring av andningen krävs.

## Presentationsmusik
Stilla natt används som presentationsmusik när tävlingen presenteras. Inspelningen ska vara egen eller ha en licens som tillåter användning och distribution enligt befintlig ljudspec. Exakt inspelning och tidpunkt för uttoning är öppna; uttoning före nedräkningen föreslås för att inte ge en tidsledtråd.

## Sex omgångar (ägaren 2026-12-27, #1011)
Spelet har sex omgångar. Ägarens beslut är att alla minispel har sex omgångar. Följande är tolkning, ej bekräftad:

- En omgång är att alla gissar en gång. Avvikelserna från 2 minuter summeras, och lägst summa vinner. Potten delas en gång, efter sjätte omgången.
- En sen omgång räknas med hela avvikelsen till gränsen (4 minuter). Bara den som är sen i alla sex får 0 och hamnar sist.
- Mellan omgångarna visar TV:n tiderna i stoppordning, utan vinnare, platser och tomtepengar, och säger ”Omgång 1 av 6 är klar. Tryck på Redo för omgång 2.” Efter tio sekunder går Redo att trycka, och nästa omgång börjar med nedräkning när alla har tryckt. En frånkopplad väntas in. Hoppar värden vidare delas ingenting ut.
- Blir bara en spelare kvar spelar hen högst en omgång till.
- Efter sista omgången visas den sammanlagda avvikelsen för vinnaren (”6,5 sekunder fel sammanlagt”) och i den sorterade listan (”6,5 s fel”).
- Omspelet vid delad förstaplats och utslaget i finalen är en enda omgång. Omspel avgörs bara efter sjätte omgången.

## Spelflöde
- Alla deltar samtidigt. TV:n räknar ned från tio sekunder. Deltagarna vänder mobilen med baksidan uppåt vid start.
- Gemensam tidtagning startar efter nedräkningen. När deltagaren uppskattar att två minuter har gått vänder deltagaren mobilen och trycker Stopp.
- TV:n visar namn i stoppordning utan tider. Inga löpande tider eller klockor visas för deltagarna under momentet.
- Den som inte har stoppat 6 minuter efter start stoppas automatiskt och får veta på sin mobil: ”Oj, gränsen är passerad! Det här med tidsuppfattning kanske inte är din starkaste sida.” Spelaren hamnar sist och får inga tomtepengar (beslut 2026-12-23, texten beslut 2026-12-25).
- Tappar en mobil nätet fortsätter klockan för alla, och den som kommer tillbaka kan fortfarande trycka på Stopp (beslut 2026-12-23). Det är ett undantag från att nätavbrott pausar minispel. Tolkning: stoppet räknas när servern får det.
- När alla har stoppat visas tiderna i samma stoppordning.
- Efter sjätte omgången: fem sekunder efter tidsvisningen markeras vinnaren.
- Ytterligare fem sekunder senare sorteras listan efter den sammanlagda avvikelsen från 120 sekunder, närmast först, oavsett om stoppen skedde före eller efter måltiden.
- Avståndet räknas lika på båda sidor om 120 sekunder. Närmast först. Lika avstånd delar plats.
- Potten är 50 tomtepengar per deltagare och delas ut i sin helhet, en gång, när alla har stoppat eller lämnat i sjätte omgången. Andelarna följer Sorteringskampens andelstabell för antalet som stoppade i tid (2 spelare 60/40, 3 spelare 50/30/20, 4 spelare 40/30/20/10, 5–30 spelare: plats 1 får 50 % och resten linjärt). Den som stoppades efter sex minuter får 0 och hamnar sist; dess andel fördelas därmed mellan dem som stoppade i tid. Med en enda i tid får hen hela potten. Stoppar ingen i tid blir det ingen vinnare. Hoppar värden över minispelet delas ingenting ut. Avrundning hamnar hos vinnaren. Lika plats delar andelarna lika.
- Vinnaren, eller vinnarna vid delad plats, visas alltid stort i bild på TV:n, med avståndet från 2 minuter i sekunder (beslut 2026-12-25, #633). Efter sex omgångar är det den sammanlagda avvikelsen.
- Mellansteget med tider, vinnare och platser visas alltid, även före ett omspel (beslut 2026-12-25, #633). Vinnaren markeras med guld och symbolen ♛. Spelare som delar plats markeras likadant.
- Delar två eller fler första plats spelar de om, bara de, och upprepar tills en vinnare finns. Lägre delade placeringar står kvar som delad plats (beslut 2026-12-25, #633). Mellansteget visas i tio sekunder (tider, sedan vinnaren, sedan platserna). Sedan väntar spelet på att de berörda deltagarna trycker Redo, och först då startar omspelet med nedräkning (beslut 2026-12-25, #633), och TV:n säger ”Omspel: de delade ettorna spelar igen. En chans var.” Samma regler som en vanlig omgång: exakt två minuter är målet, närmast målet vinner, och bara den som stoppar före sex minuter är i tid. Potten för de delade ettorna, det de skulle ha delat efter sex omgångar, delas ut efter placering i omspelet med samma andelstabell för antalet som är med. Lika placering delar lika. Det blir ingen tredje omgång. Tomtepengar betalas ut en gång, efter omspelet. Tiderna och platserna före omspelet visas i mellansteget även när omspelet följer, och de delade ettorna markeras som delad plats med ♛ utan ordet Vinnare (#633). Under omspelet visas inte utfallet före det. Bara de delade ettorna är med i omspelet, och andra kan inte stoppa.
- Därefter gäller det gemensamma avslutningsflödet med belöningsutdelning och uppdaterad spelpanel.

## Acceptans
Testa gemensam start, individuella stopp, dold tid, stoppordning, tidsavslöjande först när alla stoppat, vinnarmarkering efter fem sekunder, omsortering efter ytterligare fem sekunder och korrekt absolut avvikelse på båda sidor om 120 sekunder. Testa sex omgångar: summerad avvikelse, Redo mellan omgångarna, ingen utbetalning före den sista och en sen omgång. Testa även att samma resultat inte registreras två gånger och att återanslutning inte avslöjar dold tid. Testa omspelet: tre delade ettor spelar om med bara dem, en chans var, pott efter placering och lika placering delar lika, utan tredje omgång.

## Öppet
Verifierade andningsfakta och uppläsningsmanus. Ingen ny belöningsmodell.

## Pott, delad plats och sortering (beslut 2026-12-23)
Den som stoppar efter 6 minuter får 0 och dess andel fördelas mellan dem som stoppade i tid, med samma andelstabell som Sorteringskampen. Delad plats delar andelarna lika, och två eller fler delade ettor spelar om (#633, se beslut 2026-12-25). Andelen från en sen stoppare fördelas med tabellen för antalet i tid, ensam i tid får hela potten och avrundningsresten går till vinnaren (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #515. Listan sorteras efter 5 sekunder. Se [beslutet](../../DECISIONS.md).

## Uppläsning (ägaren 2026-12-27, #929)
Instruktionen på TV:n och beskedet till den som passerat gränsen har en ljudknapp.
