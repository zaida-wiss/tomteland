# Mysteriet: regler
[Till spelreglerna](../../GAME_SPEC.md)

## Mysterium
Slumpa ett kompatibelt scenario ur scenariobanken för valt spelläge; välj kompatibel skyldig, motiv, föremål och plats vid start och lås sanningen. Förskrivna kombinerbara berättelseblock, ledtrådar och sidoberättelser. Mystery Creator och Validator specificeras separat. Verifierbara fakta skiljs från rykten. Nödvändig information får inte permanent förloras genom tävlingsresultat. Rättvist antal individuella observationsmöjligheter; ledtrådar bara i privata samtal på mobilen. Efter sjätte minispelet ska en tidig gissning vara en chansning på cirka 10 %. Vem får gå att lösa tidigare, men alla fyra tillsammans ska vara [svåra före slutet](#beslutat-2026-12-30-men-inte-byggt). Återanvänd presentationsmallar i MVP; ingen permanent mysterihistorik. Finalen förklarar sambanden.

## Aldrig mord med barn
Ägaren 2026-12-28, [#1133](https://github.com/zaida-wiss/tomteland/issues/1133). Hårt krav: ”Mord får absolut inte vara mysteriet om det finns barn med och spelar.” Gäller oavsett vald ton. Övriga händelser i tonen får lottas.

- Vid start räknas alla spelare som har valt Barn, även den vars mobil är borta just då.
- Efter lottningen går det inte att ansluta eller byta till Barn. Vid ”Börja om” lottas mysteriet på nytt, även byborna (#1168).
- Ett sparat spel med mord och en spelare som är barn fortsätter inte: det öppnas i lobbyn, och mysteriet lottas om vid nästa start.

## Presentationer och ledtrådar (ägaren 2026-12-26)
Alla ledtrådar kommer i samtal på spelarens telefon, i [detektivstugan](MOBIL_SPEC.md#detektivstugan-beslut-2026-12-26-892), en egen ledtråd per spelare och samtal. Inga ledtrådar visas på TV:n. De gemensamma presentationerna av nissarna ger bara personlighet, karaktär och vad nissen gör; ledtrådarna går att koppla till olika nissar med den kunskapen. Mellan platserna står inga ledtrådar om nissarna på skärmen (beslut 2026-12-23, [#587](https://github.com/zaida-wiss/tomteland/issues/587)).

Varje samtals ledtråd ska antingen stärka eller minska misstanken mot minst ett möjligt svar: en eller flera nissar, platser, föremål eller motiv (beslut 2026-12-26). Bygget: [#904](https://github.com/zaida-wiss/tomteland/issues/904).

### Så byggs ledtrådarna (tolkningar 2026-12-30, ej bekräftade)
Koden står i `server/src/clues.ts`. **Texterna är utkast som ägaren inte har godkänt** (bara tonen och föremålens namn är godkända).

- Nio samtal, ett per plats. Samtal 1–5 innehåller det mesta, 6–8 friar var sin sista misstänkt (skyldig, motiv, plats) och samtal 9 det sista föremålet. Alla får samma, i egen ordning för 1–5 och 6–8. Samtal 9 är sist för alla.
- Den skyldige sållas på drag som syns i bilderna: hår, luvans färg och om luvan har bjällra eller tofs ([tabellen](../design/NISSE_EGENSKAPER.md)), och sedan på namn. Sysslorna används inte, eftersom spelet inte visar dem.
- Den skyldige sållas också på allergin, som lottas före mysteriet. Vem som inte tål vad får man veta av nissen; när man har hört en sådan ledtråd står de nissarnas allergi dessutom i spelboken, så att de egna samtalen räcker.
- Ett samtal har en eller flera meningar och börjar ”Psst … jag har hört något.”
- Köpta samtal ger en ledtråd i förväg, aldrig den sista. Finns inget nytt bekräftar de något som redan är uteslutet. Delade eller köpta ledtrådar ger därför aldrig en entydig lösning före sista varvet.
- En ledtråd som inte hunnit höras när spelet går till finalen ringer där, före gissningen.
- De åtta föremålen och de tio motiven gäller alla toner.

Ersätter ledtrådar på TV (även i minispel) och kravet 2026-12-18 att alla avgörande ledtrådar ska kunna upptäckas i gemensamma spelmoment. 
Allergin berättas när nissen presenteras, så att den går att använda i ledtrådar. Alla 30 nissar kan vara skyldiga (ägaren 2026-12-30).

## Beslutat 2026-12-30 men inte byggt
Koden gör ännu som ovan under ”Så byggs ledtrådarna”. Besluten står i [beslut](../DECISIONS.md).

- Varje samtal, anonymt eller köpt, ger en sann ledtråd som minskar alternativen i vem, vad, var eller varför, och säger aldrig rakt ut att en nisse är skyldig eller oskyldig ([#1266](https://github.com/zaida-wiss/tomteland/issues/1266)).
- Ledtrådarna delas ut jämnt under hela spelet, olika för olika spelare. Det behövs många samtal för att lösa allt.
- Vem får gå att peka ut tidigare. Alla fyra ska vara svåra att få före slutet.
- Nissarnas egenheter i nivåer (hälften, fjärdedel, åttondel, helt egen), med förtjusningar, rädslor och allergier, är huvudvägen till vem och skiljer sig mellan mysterier ([#1270](https://github.com/zaida-wiss/tomteland/issues/1270), [#1269](https://github.com/zaida-wiss/tomteland/issues/1269)).
- Varje mysterium har en egen fast, rolig förklaring med bestämt föremål och motiv. Vem och var lottas. Förklaringen visas vid avslöjandet ([#1275](https://github.com/zaida-wiss/tomteland/issues/1275)).

## Sanna ledtrådar i första versionen (ägaren 2026-12-30)
Varje ledtråd, rykte, larm och köpt uppgift är sann. Några får ange sin källa (vem som såg eller hörde), så att man tänker till om källkritik, men ingen får bli vilseledd. Vad ovan säger om att skilja fakta från rykten gäller en senare version, [#1267](https://github.com/zaida-wiss/tomteland/issues/1267).

## Mysterierna (ägaren 2026-12-30, #1265)
Familjeläget har 23 mysterier: de två första och 21 till, däribland Hålet i isen. De står i `server/src/story-blocks.ts`. Ett mysterium är bara vad som har hänt: skyldig, föremål, plats och motiv lottas fritt. Därför nämner texten inget föremål, ingen plats, inget motiv och ingen nisse. Varje mysterium har ett eget inläst larm för var och en av de tre byborna. De nya räknas som stöld och visar den bilden. Tolkningar, ej bekräftade.

## Föremålen (ägaren 2026-12-27)
De åtta föremålen är lykta, bjällra, nyckel, pepparkaksform, rött band, vante, filt och strumpa. Tolkning: de gäller barnläget; vuxenlägets är öppet.

## Lösbarhet med de fria samtalen (ägaren 2026-12-26)
Alla får det anonyma samtalet gratis varje varv. Fler samtal kan köpas för tomtepengar. En spelares egna fria samtal räcker för att lösa mysteriet utan att någon berättar något, men först efter det sista varvets samtal; före det ger de flera möjliga lösningar.

Det sista samtalet kommer i detektivstugan före tionde minispelet. Det ersätter därför formuleringen att ingen entydig lösning får finnas före tionde minispelet: gränsen går vid det sista varvets samtal.

I dagens kod får alla samma ledtrådar i olika ordning (2026-12-26). Det är [ersatt](#beslutat-2026-12-30-men-inte-byggt): spelarna ska få olika ledtrådar.

Delade ledtrådar och köpta samtal ger inte alla fyra tidigare (tolkning 2026-12-30, ej bekräftad, samma som [Validator](MYSTERY_VALIDATOR_SPEC.md#progression)).

Tjuvkika ger en annan spelares ledtråd men aldrig den sista (samtal 9). Utan den finns alltid minst två möjliga föremål, hur många ledtrådar man än har samlat. Den räknas som köpt information i spridningsgränsen nedan (tolkning 2026-12-30, ej bekräftad, [#497](https://github.com/zaida-wiss/tomteland/issues/497)).

## Spridningsgräns för köpt information (2026-12-20, ändrad 2026-12-26)
Identisk köpt information får tilldelas högst två unika spelare vid 2–10 deltagare, fyra vid 11–20 och sex vid 21–30. Gränsen gäller inte de fria samtalen (ägaren 2026-12-26). Den gäller sammantaget över köpta samtal och köpta informationsfördelar, inklusive Alibikollen (verifierat giltigt alibi för en nisse). Samma sakuppgift räknas gemensamt även om formulering eller kanal skiljer sig. Upprepad visning eller uppläsning för samma mottagare ökar inte antalet unika mottagare. Muntlig informationsdelning mellan spelare omfattas inte. Acceptans: kontrollera gränserna vid 2, 10, 11, 20, 21 och 30 deltagare samt samma sakuppgift över flera privata kanaler. Öppet: hur deltagarantalet fastställs vid permanent utträde och hur Alibikollens nisse väljs.
