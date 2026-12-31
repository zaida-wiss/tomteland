# Mysteriet: regler
[Till spelreglerna](../../GAME_SPEC.md)

## Mysterium
Den som styr TV:n [väljer mysteriet](#välj-mysterium-ägaren-2026-12-30-1277); vid start låses [dess fasta lösning](#fast-lösning-ägaren-2026-12-30-1275). Förskrivna kombinerbara berättelseblock, ledtrådar och sidoberättelser. Mystery Creator och Validator specificeras separat. Verifierbara fakta skiljs från rykten. Nödvändig information får inte permanent förloras genom tävlingsresultat. Rättvist antal individuella observationsmöjligheter; ledtrådar bara i privata samtal på mobilen. Efter sjätte minispelet ska en tidig gissning vara en chansning på cirka 10 %. Vem får gå att lösa tidigare, men alla fyra tillsammans ska vara [svåra före slutet](#så-byggs-ledtrådarna-tolkningar-2026-12-30-ej-bekräftade). Återanvänd presentationsmallar i MVP; ingen permanent mysterihistorik. Finalen förklarar sambanden.

## Aldrig mord med barn
Ägaren 2026-12-28, [#1133](https://github.com/zaida-wiss/tomteland/issues/1133). Hårt krav: ”Mord får absolut inte vara mysteriet om det finns barn med och spelar.” Gäller oavsett vald ton. Övriga händelser i tonen får spelas.

- Vid start räknas alla spelare som har valt Barn, även den vars mobil är borta just då.
- Efter lottningen går det inte att ansluta eller byta till Barn. Vid ”Börja om” lottas mysteriet på nytt, även byborna (#1168).
- Ett sparat spel med mord och en spelare som är barn fortsätter inte: det öppnas i lobbyn, och mysteriet lottas om vid nästa start.

## Presentationer och ledtrådar (ägaren 2026-12-26)
Alla ledtrådar kommer i samtal på spelarens telefon, i [detektivstugan](MOBIL_SPEC.md#detektivstugan-beslut-2026-12-26-892), en egen ledtråd per spelare och samtal. Inga ledtrådar visas på TV:n. De gemensamma presentationerna av nissarna ger bara personlighet, karaktär och vad nissen gör; ledtrådarna går att koppla till olika nissar med den kunskapen. Mellan platserna står inga ledtrådar om nissarna på skärmen (beslut 2026-12-23, [#587](https://github.com/zaida-wiss/tomteland/issues/587)).

Varje samtals ledtråd ska antingen stärka eller minska misstanken mot minst ett möjligt svar: en eller flera nissar, platser, föremål eller motiv (beslut 2026-12-26). Bygget: [#904](https://github.com/zaida-wiss/tomteland/issues/904).

### Så byggs ledtrådarna (tolkningar 2026-12-30, ej bekräftade)
Koden står i `server/src/clues.ts`. **Texterna är utkast som ägaren inte har godkänt** (bara tonen och föremålens namn är godkända).

- Var och en får nio **egna** samtal, ett per plats ([#1266](https://github.com/zaida-wiss/tomteland/issues/1266)). Meningarna fördelas jämnt över samtalen. De tre sista misstänkta i vem, var och varför går bort i samtal 6–8 och det sista föremålet i samtal 9. De går bort för alla på samma ställe, så att delade ledtrådar aldrig ger alla fyra före sista samtalet. Vem får däremot gå att lösa tidigare.
- Varje mening utesluter något som ingen annan av ens egna meningar utesluter. Därför säger varje eget samtal något nytt.
- Den skyldige sållas på egenheter ([#1270](https://github.com/zaida-wiss/tomteland/issues/1270), [#1269](https://github.com/zaida-wiss/tomteland/issues/1269)): en delad med 15, några som inte stämmer bland de delade med 7–8 och 3–4, och sedan en helt egen i taget. Dessutom ett drag som syns ([tabellen](../design/NISSE_EGENSKAPER.md)) eller allergin. Ingen mening namnger en nisse. Vem som har vad är fast för varje mysterium (ägaren 2026-12-30), och när man har hört en egenhet står det i spelboken vilka som har den. Egenheterna står i `server/src/egenheter.ts`.
- Allergierna är också fasta för varje mysterium, i samma fördelning, och säger aldrig emot förklaringen. Vem som inte tål vad får man veta av nissen, eller när man har hört en sådan ledtråd.
- Ett samtal har en eller flera meningar och börjar ”Psst … jag har hört något.” Några säger varifrån uppgiften kommer. Alla är sanna.
- Varje mysterium har en **bank** med 71–77 sanna meningar (ägaren 2026-12-30: ”det ska vara väldigt många ledtrådar”, ”alla ska inte få alla ledtrådar”). En spelare får 19–37 av dem i sina nio samtal. Efter tre samtal finns tusentals möjliga lösningar, efter sex runt två hundra, efter åtta 8–12 och efter nio en.
- Ett köpt samtal ger en mening ur banken som spelaren inte får i något eget samtal, helst en som sållar bort något nytt. Meningar om lockkandidaterna säljs aldrig, så köp löser inte allt i förväg.
- En ledtråd som inte hunnit höras när spelet går till finalen ringer där, före gissningen.
- De åtta föremålen och de tio motiven gäller alla toner.

Ersätter ledtrådar på TV (även i minispel) och kravet 2026-12-18 att alla avgörande ledtrådar ska kunna upptäckas i gemensamma spelmoment. 
Allergin berättas när nissen presenteras, så att den går att använda i ledtrådar. Alla 30 nissar kan vara skyldiga (ägaren 2026-12-30).

## Välj mysterium (ägaren 2026-12-30, #1277)
**Hela spelet** visar de 30 mysterierna med bild och rubrik. Inget slumpas och inget är förvalt. Det valda visas för alla på TV:n med rubrik, bild och uppläst rubrik, och går att byta tills man trycker **Starta**. Listan säger vad som har hänt, aldrig vad som användes eller varför. Larmet kommer efter Would you rather. Ägarens startbild läggs som `web/public/mysterier/<namn>.webp` (960×600) och visas av sig själv; annars visas platshållaren `<namn>.svg`.

## Fast lösning (ägaren 2026-12-30, #1275)
Allt är förbestämt: varje mysterium har en fast **vem**, **vad**, **var** och **varför** och en rolig förklaring skriven för just den skyldige och dess karaktär (`server/src/losningar.ts`). Inget lottas i lösningen. Ledtrådarna sållar fortfarande alla fyra och delas olika mellan spelarna. Förklaringen visas på TV:n när någon har vunnit, och lämnar inte servern före det. Lösningarna står i det offentliga repot och är desamma när mysteriet spelas igen; ägaren godtar det. Mord och kidnappning, som inte visas i familjeläget, lottar allt som förut.

## Sanna ledtrådar i första versionen (ägaren 2026-12-30)
Varje ledtråd, rykte, larm och köpt uppgift är sann. Några får ange sin källa (vem som såg eller hörde), så att man tänker till om källkritik, men ingen får bli vilseledd. Vad ovan säger om att skilja fakta från rykten gäller en senare version, [#1267](https://github.com/zaida-wiss/tomteland/issues/1267).

## Mysterierna (ägaren 2026-12-30, #1265)
Familjeläget har 30 mysterier, så att varje nisse är skyldig i ett (ägaren 2026-12-30): de två första och 28 till, däribland Hålet i isen. De står i `server/src/story-blocks.ts`. Larmet säger vad som har hänt men nämner inte föremålet eller motivet, ingen nisse, och ingen plats utom sjön i Hålet i isen. Varje mysterium har ett eget inläst larm för var och en av de tre byborna. De nya räknas som stöld och visar den bilden. Tolkningar, ej bekräftade.

## Föremålen (ägaren 2026-12-27)
De åtta föremålen är lykta, bjällra, nyckel, pepparkaksform, rött band, vante, filt och strumpa. Tolkning: de gäller barnläget; vuxenlägets är öppet.

## Lösbarhet med de fria samtalen (ägaren 2026-12-26)
Alla får det anonyma samtalet gratis varje varv. Fler samtal kan köpas för tomtepengar. En spelares egna fria samtal räcker för att lösa mysteriet utan att någon berättar något, men först efter det sista varvets samtal; före det ger de flera möjliga lösningar.

Det sista samtalet kommer i detektivstugan före tionde minispelet. Det ersätter därför formuleringen att ingen entydig lösning får finnas före tionde minispelet: gränsen går vid det sista varvets samtal.

Spelarna får olika ledtrådar (ägaren 2026-12-30). Det ersätter att alla får samma i olika ordning (2026-12-26).

Delade ledtrådar och köpta samtal ger inte alla fyra tidigare (tolkning 2026-12-30, ej bekräftad, samma som [Validator](MYSTERY_VALIDATOR_SPEC.md#progression)).

Tjuvkika ger en annan spelares ledtråd men aldrig den sista (samtal 9). Utan den finns alltid minst två möjliga föremål, hur många ledtrådar man än har samlat. Den räknas som köpt information i spridningsgränsen nedan (tolkning 2026-12-30, ej bekräftad, [#497](https://github.com/zaida-wiss/tomteland/issues/497)).

## Aldrig samma ledtråd två gånger (ägaren 2026-12-31, #1364)
En spelare får aldrig höra eller se samma mening två gånger som ny ledtråd, varken i fria samtal, köpta samtal eller med Tjuvkika. Att själv spela upp den igen går bra. Tjuvkika ger bara det nya. Finns inget nytt står och läses ”Här fanns det inga nya ledtrådar att hämta tyvärr.”, och fördelen är kvar. Ett samtal utan nytt att ge säljs inte. Ett eget samtal där allt redan är hört säger en annan ny, sann mening (tolkning, ej bekräftad).

## Små och många ledtrådar (ägaren 2026-12-31, #1328, inte byggt)
En kort ledtråd per samtal eller meddelande, och många små ledtrådar. Det ska gå att lösa mysteriet helt själv, och att dela ledtrådar med andra är alltid frivilligt. I dag har ett samtal två till fem meningar.

Beslut (ägaren 2026-12-31): på varje plats kommer ett anonymt samtal gratis. Sedan får man i detektivstugan köpa så många samtal man hinner. Det ersätter förslaget om ett fast antal samtal. Det får krävas köp för att lösa själv: de fria samtalen behöver inte räcka (ersätter det under [lösbarhet](#lösbarhet-med-de-fria-samtalen-ägaren-2026-12-26)), och alla ledtrådar som behövs ska gå att köpa.

Beslut (ägaren 2026-12-31): gränsen för hur många spelare som får köpa samma uppgift tas bort. Man får köpa allt man har råd med, men aldrig samma ledtråd två gånger.

## Spridningsgräns för köpt information (2026-12-20, ändrad 2026-12-26)
(Upphävt 2026-12-31, #1328, gäller tills det är byggt.) Identisk köpt information får tilldelas högst två unika spelare vid 2–10 deltagare, fyra vid 11–20 och sex vid 21–30. Gränsen gäller inte de fria samtalen (ägaren 2026-12-26). Den gäller sammantaget över köpta samtal och köpta informationsfördelar, inklusive Alibikollen (verifierat giltigt alibi för en nisse). Samma sakuppgift räknas gemensamt även om formulering eller kanal skiljer sig. Upprepad visning eller uppläsning för samma mottagare ökar inte antalet unika mottagare. Muntlig informationsdelning mellan spelare omfattas inte. Acceptans: kontrollera gränserna vid 2, 10, 11, 20, 21 och 30 deltagare samt samma sakuppgift över flera privata kanaler. Öppet: hur deltagarantalet fastställs vid permanent utträde och hur Alibikollens nisse väljs.
