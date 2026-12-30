# Mystery Validator
Status: kravspecifikation, baserad på GAME_SPEC.md och docs/DECISIONS.md.
## Syfte
Kontrollera att ett genererat mysterium är sammanhängande, rättvist och lösbart innan det används.
## Kontroller
Alla referenser och kompatibilitetsvillkor måste vara giltiga. Exakt en låst lösning ska överensstämma med verifierbara fakta. I första versionen är [alla ledtrådar sanna](MYSTERY_SPEC.md#sanna-ledtrådar-i-första-versionen-ägaren-2026-12-30); chansningar får inte behandlas som säkra fakta. Berättelse, relationer och ledtrådar måste vara förenliga med lösningen. Nödvändig information får inte permanent förloras genom tävlingsresultat. Personlighetsantydningar får inte identifiera en unik spelare genom ett ensamt svar.
## Progression
Kontrollera möjliga lösningar efter varje minispel, inklusive all delbar ledtrådsinformation och möjliga köpta samtal, men utan gissningsrespons. Före det sista varvets samtal måste flera kombinationer av alla fyra vara möjliga (vem får gå att lösa tidigare, ägaren 2026-12-30); efter sjätte ska en tidig gissning vara en chansning på cirka 10 %. Efter det sista varvets samtal ska verifierbara, tillgängliga fakta räcka till exakt en lösning. Tidig korrekt chansgissning är tillåten. Individuella observationsmöjligheter ska fördelas rättvist. Kontrollera alternativa utfall och tillgängliga motsvarigheter till ljudledtrådar.
Så mäts det (#904, tolkning ej bekräftad): varje mening utesluter kandidater. Antalet lösningar är produkten av det som står kvar per fält. Efter fem samtal ska minst tio vara möjliga. Regelnamnen är `reference`, `contradiction`, `unfair-distribution`, `early-solution` och `unsolvable`.

## Gränssnitt
Indata: genererat mysterium, katalog, sessionskonfiguration och ledtrådsplan. Utdata: godkänd/underkänd samt diagnostik med berörd regel, runda och innehålls-ID. Diagnostik får inte exponera lösningen för spelare.
## Acceptans
Tester ska underkänna motsägelse, saknad referens, för tidig entydighet, flera slutlösningar, oåtkomlig nödvändig ledtråd och orättvis fördelning. Godkänn giltiga fall för 2–30 spelare. Testa även personlighetssvar utan delade mönster.
## Öppet
Exakt representation av fakta och logiska villkor, hur informationsvärde och rättvisa mäts, valideringsalgoritm och prestanda. Inga teknikval låsta.


## 2026-12-18 – Gissningsrespons och ledtrådsprogression
- Ersatt 2026-12-30, se [mysteriet](MYSTERY_SPEC.md#så-byggs-ledtrådarna-tolkningar-2026-12-30-ej-bekräftade). Tidigare: Validator kontrollerar att ledtrådarna utan gissningsrespons inte ger entydig lösning före tionde minispelet (tidigare femte rundan). Gissningsrespons får taktiskt möjliggöra tidigare lösning. Efter sjätte minispelet (tidigare tredje rundan) får spelare gissa skyldig, föremål, plats och motiv; vid fel offentliggörs endast antalet rätt, aldrig vilka kategorier eller kombinationen.


## 2026-12-18 – Nisse kvar vid permanent utträde
När en spelare frivilligt lämnar försvinner spelarens privata ledtrådar, anteckningar, tomtepengar och fördelar ur det aktiva spelet. Nissekaraktären finns kvar i berättelsen och som misstänkt, med oförändrad roll och relationer. Mysteriets handling och låsta lösning får inte ändras. Validator ska beakta att utträde inte får göra mysteriet olösbart. Se lösbarheten nedan.


## Lösbarhet med privata ledtrådar (ägaren 2026-12-26)
Varje spelares fria samtal ger tillsammans exakt en lösning efter det sista varvets samtal, och flera före det. Regeln står i [mysteriet](MYSTERY_SPEC.md#lösbarhet-med-de-fria-samtalen-ägaren-2026-12-26).

## Testgränser för #10
- Publikt gränssnitt: `validateMystery(mystery, choices, context?)` i `server/src/mystery-validation.ts`. Det tar ett genererat mysterium, de möjliga valen per fält och valfritt `context` med personlighetsantydningar och spelarprofiler. Det ger `{ ok: true }` eller `{ ok: false, rule, round?, block? }`. `createMystery` får aldrig lämna ut ett mysterium som Validator underkänner. Testerna täcker spelregler, inte transport.
- Diagnostiken innehåller regel, runda och block-ID, aldrig lösningens värden. Det testas direkt.
- Regler som tillkommer i #10: `solution` (lösningen måste vara ett av de möjliga valen), `unfair-distribution` (alla deltagare får samma individuella observationer) och `personality-unique` (en personlighetsantydning måste delas av minst två spelare). Befintliga regler `reference`, `contradiction`, `early-solution` och `missing-shared-fact` testas nu direkt. Sedan #904 finns inga gemensamma ledtrådar, och `missing-shared-fact` heter `unsolvable`.
- Frivilligt utträde: Validator räknar bara gemensamma fakta, så ett utträde kan inte göra mysteriet olösbart. Det testas genom att alla privata ledtrådar tas bort.
- Utanför #10: att mäta informationsvärde och att anpassa svårighet runt sjätte minispelet, som specen lämnar öppet, samt ljudledtrådar som inte finns än.
