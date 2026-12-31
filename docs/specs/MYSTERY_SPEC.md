# Mysteriet: regler
[Till spelreglerna](../../GAME_SPEC.md)

## Mysterium
Den som styr TV:n [väljer mysteriet](#välj-mysterium-ägaren-2026-12-30-1277); vid start låses [dess fasta lösning](#fast-lösning-ägaren-2026-12-30-1275). Förskrivna kombinerbara berättelseblock, ledtrådar och sidoberättelser. Mystery Creator och Validator specificeras separat. Verifierbara fakta skiljs från rykten. Nödvändig information får inte permanent förloras genom tävlingsresultat. Rättvist antal individuella observationsmöjligheter; ledtrådar bara i privata samtal på mobilen. Efter sjätte minispelet ska en tidig gissning vara en chansning på cirka 10 %. Vem får gå att lösa tidigare, men med de fria samtalen ska alla fyra tillsammans vara [svåra före slutet](#så-byggs-ledtrådarna-tolkningar-2026-12-30-ej-bekräftade); [köpta samtal får lösa det tidigare](#lösbarhet-ägaren-2026-12-31-1328). Återanvänd presentationsmallar i MVP; ingen permanent mysterihistorik. Finalen förklarar sambanden.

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

- Var och en får nio **egna** gratis samtal, ett per plats ([#1266](https://github.com/zaida-wiss/tomteland/issues/1266)), med en kort ledtråd (en mening) i varje ([#1328](https://github.com/zaida-wiss/tomteland/issues/1328)). De nio är de meningar i spelarens egen väg till lösningen som sållar mest, i lottad ordning. De sållar aldrig bort lockkandidaterna (det mest lika svaret i varje fält), så de fria löser inte mysteriet, inte ens när alla delar med sig.
- Varje fri mening utesluter något som ingen annan av ens egna fria meningar utesluter. Därför säger varje eget samtal något nytt.
- Den skyldige sållas på egenheter ([#1270](https://github.com/zaida-wiss/tomteland/issues/1270), [#1269](https://github.com/zaida-wiss/tomteland/issues/1269)): en delad med 15, några som inte stämmer bland de delade med 7–8 och 3–4, och sedan en helt egen i taget. Dessutom ett drag som syns ([tabellen](../design/NISSE_EGENSKAPER.md)) eller allergin. Ingen mening namnger en nisse. Vem som har vad är fast för varje mysterium (ägaren 2026-12-30), och när man har hört en egenhet står det i spelboken vilka som har den. Egenheterna står i `server/src/egenheter.ts`.
- Allergierna är också fasta för varje mysterium, i samma fördelning, och säger aldrig emot förklaringen. Vem som inte tål vad får man veta av nissen, eller när man har hört en sådan ledtråd.
- En ledtråd får inte vara missvisande (ägaren 2026-12-31, [#1391](https://github.com/zaida-wiss/tomteland/issues/1391)): gäller den en grupp som går att tolka på flera sätt räknar den upp alternativen, en plats är ”inne” eller ”ute”, en utesluten plats sägs som ”Spåren leder inte dit”, och ingen text hittar på något som säger emot lösningen. Hörs ett drag som syns, till exempel hår eller luva, står det i spelboken vilka nissar som har det. Vaktas av `server/src/ledtradar-stammer.test.ts`.
- Ett samtal börjar ”Psst … jag har hört något.” och har sedan en mening. Några säger varifrån uppgiften kommer. Alla är sanna.
- Varje mysterium har en **bank** med omkring 80 sanna meningar (ägaren 2026-12-30: ”det ska vara väldigt många ledtrådar”, ”alla ska inte få alla ledtrådar”), även de om lockkandidaterna.
- Ett köpt samtal ger en mening ur banken som spelaren inte har och inte får i något eget samtal, och som sållar bort något nytt för hen. Vem annan som har köpt den spelar ingen roll. En ensam spelare behöver i mätningar 8–23 köp, oftast omkring 14 (700 tomtepengar).
- En ledtråd som inte hunnit höras när spelet går till finalen ringer där, före gissningen.
- De åtta föremålen och de tio motiven gäller alla toner.

Ersätter ledtrådar på TV (även i minispel) och kravet 2026-12-18 att alla avgörande ledtrådar ska kunna upptäckas i gemensamma spelmoment. 
Allergin berättas när nissen presenteras, så att den går att använda i ledtrådar. Alla 30 nissar kan vara skyldiga (ägaren 2026-12-30).

## Välj mysterium (ägaren 2026-12-30, #1277)
**Hela spelet** visar de 30 mysterierna med bild och rubrik. Inget slumpas och inget är förvalt. Det valda visas för alla på TV:n med rubrik, bild och uppläst rubrik, och går att byta tills man trycker **Starta**. Listan säger vad som har hänt, aldrig vad som användes eller varför. Larmet kommer efter Would you rather. Ägarens startbild läggs som `web/public/mysterier/<namn>.webp` (960×600) och visas av sig själv; annars visas platshållaren `<namn>.svg`.

## Fast lösning (ägaren 2026-12-30, #1275)
Allt är förbestämt: varje mysterium har en fast **vem**, **vad**, **var** och **varför** och en rolig förklaring skriven för just den skyldige och dess karaktär (`server/src/losningar.ts`). Inget lottas i lösningen. Ledtrådarna sållar fortfarande alla fyra och delas olika mellan spelarna. Förklaringen visas på TV:n när någon har vunnit, och lämnar inte servern före det. Berättaren läser upp den automatiskt, med en röst som är inspelad i förväg; ägaren godkänner texterna innan ändringen mergas (ägaren 2026-12-31, [#1390](https://github.com/zaida-wiss/tomteland/issues/1390), byggt). Lösningarna står i det offentliga repot och är desamma när mysteriet spelas igen; ägaren godtar det. Mord och kidnappning, som inte visas i familjeläget, lottar allt som förut.

### Så hänger ett mysterium ihop (förslag efter ägarens synpunkt 2026-12-31, [#1391](https://github.com/zaida-wiss/tomteland/issues/1391))
- **Platsen** är dit spåren leder: där saken, föremålet eller den skyldige hamnade. Den nämns aldrig i larmet.
- **Föremålet** är det som faktiskt användes, inte något som bara fanns i närheten.
- **Orsaken** står rakt ut i förklaringen, och varje steg följer av det förra.
- Något går fel på ett sätt som kan hända på riktigt, och slutet har en överraskning. Hålet i isen är förebilden.
- Förklaringen säger inte emot larmet, mysteriets bild, nissens karaktär eller någon ledtråd.

## Sanna ledtrådar i första versionen (ägaren 2026-12-30)
Varje ledtråd, rykte, larm och köpt uppgift är sann. Några får ange sin källa (vem som såg eller hörde), så att man tänker till om källkritik, men ingen får bli vilseledd. Vad ovan säger om att skilja fakta från rykten gäller en senare version, [#1267](https://github.com/zaida-wiss/tomteland/issues/1267).

## Mysterierna (ägaren 2026-12-30, #1265)
Familjeläget har 30 mysterier, så att varje nisse är skyldig i ett (ägaren 2026-12-30): de två första och 28 till, däribland Hålet i isen. De står i `server/src/story-blocks.ts`. Larmet säger vad som har hänt men nämner inte föremålet eller motivet, ingen nisse och ingen plats. Varje mysterium har ett eget inläst larm för var och en av de tre byborna. De nya räknas som stöld och visar den bilden. Tolkningar, ej bekräftade.

## Föremålen (ägaren 2026-12-27)
De åtta föremålen är lykta, bjällra, nyckel, pepparkaksform, rött band, vante, filt och strumpa. Tolkning: de gäller barnläget; vuxenlägets är öppet.

## Lösbarhet (ägaren 2026-12-31, #1328)
Varje spelare ska kunna lösa mysteriet helt själv. Det får krävas köp: de fria samtalen behöver inte räcka, och alla ledtrådar som behövs går att köpa. Att dela ledtrådar med andra är alltid frivilligt. Ersätter att de fria samtalen ensamma räcker (2026-12-26). Den som köper mycket kan därför lösa mysteriet före det sista varvet.

Spelarna får olika ledtrådar (ägaren 2026-12-30). Det ersätter att alla får samma i olika ordning (2026-12-26).

De fria samtalen ger aldrig alla fyra, inte ens delade mellan alla (tolkning, ej bekräftad, samma som [Validator](MYSTERY_VALIDATOR_SPEC.md#progression)).

Tjuvkika ger en annan spelares ledtråd men aldrig den sista (samtal 9) (tolkning 2026-12-30, ej bekräftad, [#497](https://github.com/zaida-wiss/tomteland/issues/497)).

## Aldrig samma ledtråd två gånger (ägaren 2026-12-31, #1364)
En spelare får aldrig höra eller se samma mening två gånger som ny ledtråd, varken i fria samtal, köpta samtal eller med Tjuvkika. Att själv spela upp den igen går bra. Tjuvkika ger bara det nya. Finns inget nytt står och läses ”Här fanns det inga nya ledtrådar att hämta tyvärr.”, och fördelen är kvar. Ett samtal utan nytt att ge säljs inte. Ett eget samtal där allt redan är hört säger en annan ny, sann mening (tolkning, ej bekräftad).

## Små och många ledtrådar (ägaren 2026-12-31, #1328)
En kort ledtråd per samtal, och många små ledtrådar. Ledtrådar kommer bara i samtal.

På varje plats kommer ett anonymt samtal gratis. Sedan får man i detektivstugan köpa så många samtal man hinner och har råd med, 50 tomtepengar styck ([köpta samtal](MOBIL_SPEC.md#köpta-samtal-beslut-2026-12-22)). Det ersätter förslaget om ett fast antal samtal.

Det finns ingen gräns för hur många spelare som får köpa samma ledtråd (spridningsgränsen 2026-12-20 och 2026-12-26 är borttagen). Samma spelare får [aldrig samma ledtråd två gånger](#aldrig-samma-ledtråd-två-gånger-ägaren-2026-12-31-1364).
