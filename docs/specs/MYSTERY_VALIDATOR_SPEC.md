# Mystery Validator
Status: kravspecifikation, baserad på GAME_SPEC.md och docs/DECISIONS.md.
## Syfte
Kontrollera att ett genererat mysterium är sammanhängande, rättvist och lösbart innan det används.
## Kontroller
Alla referenser och kompatibilitetsvillkor måste vara giltiga. Exakt en låst lösning ska överensstämma med verifierbara fakta. Rykten och chansningar får inte behandlas som säkra fakta. Berättelse, relationer och ledtrådar måste vara förenliga med lösningen. Nödvändig information får inte permanent förloras genom tävlingsresultat. Personlighetsantydningar får inte identifiera en unik spelare genom ett ensamt svar.
## Progression
Kontrollera möjliga lösningar efter varje runda, inklusive all information spelarna kan dela och möjliga köpta samtal. Före runda fem måste flera lösningar vara möjliga; runt runda tre ska lösningen kunna anas. Efter runda fem ska verifierbara, tillgängliga fakta räcka till exakt en lösning. Tidig korrekt chansgissning är tillåten. Individuella observationsmöjligheter ska fördelas rättvist. Kontrollera alternativa utfall och tillgängliga motsvarigheter till ljudledtrådar.
## Gränssnitt
Indata: genererat mysterium, katalog, sessionskonfiguration och ledtrådsplan. Utdata: godkänd/underkänd samt diagnostik med berörd regel, runda och innehålls-ID. Diagnostik får inte exponera lösningen för spelare.
## Acceptans
Tester ska underkänna motsägelse, saknad referens, för tidig entydighet, flera slutlösningar, oåtkomlig nödvändig ledtråd och orättvis fördelning. Godkänn giltiga fall för 2–4 spelare. Testa även vilseledande rykten och personlighetssvar utan delade mönster.
## Öppet
Exakt representation av fakta och logiska villkor, hur informationsvärde och rättvisa mäts, valideringsalgoritm och prestanda. Inga teknikval låsta.


## 2026-12-18 – Gissningsrespons och ledtrådsprogression
- Godkänt: Validator kontrollerar att ledtrådarna utan gissningsrespons inte ger entydig lösning före femte rundan. Gissningsrespons får taktiskt möjliggöra tidigare lösning. Efter tredje rundan får spelare gissa skyldig, föremål, plats och motiv; vid fel offentliggörs endast antalet rätt, aldrig vilka kategorier eller kombinationen.


## 2026-12-18 – Nisse kvar vid permanent utträde
När en spelare frivilligt lämnar försvinner spelarens privata ledtrådar, anteckningar, tomtepengar och fördelar ur det aktiva spelet. Nissekaraktären finns kvar i berättelsen och som misstänkt, med oförändrad roll och relationer. Mysteriets handling och låsta lösning får inte ändras. Validator ska beakta att utträde inte får göra mysteriet olösbart; hur nödvändig information säkras utan att återföra försvunna privata ledtrådar är ännu öppet.


## 2026-12-18 – Lösbarhet oberoende av privata ledtrådar
Alla avgörande ledtrådar ska även kunna upptäckas genom gemensamma spelmoment. Privata ledtrådar ger taktiskt försprång men får inte vara nödvändiga för lösningen. Creator ska säkerställa gemensamma vägar till nödvändig information och Validator ska verifiera entydig lösbarhet senast i runda fem utan privata ledtrådar, även vid frivilligt utträde. Tidigare krav på progression gäller fortfarande.
