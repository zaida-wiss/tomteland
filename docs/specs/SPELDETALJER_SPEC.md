# Detektivbok, samtal, pengar, sessioner och design
[Till spelreglerna](../../GAME_SPEC.md)

## Privat detektivbok och socialt spel
Boken nås via en diskret ikon uppe till vänster på mobilen. I finalen görs slutgissningen i boken (beslut 2026-12-22, #330). Boken sparar allt berättaren sagt, så att spelaren kan bläddra bakåt (beslut 2026-12-22, #346).

Separata kartor för geografi och relationer, karaktärer, bevis och anteckningar. Det finns ingen separat ledtrådslogg: anteckningarna räcker och skrivs som en punktlista, en punkt per rad (ägaren 2026-12-26, #847). Kartan visar upptäckta platser och aktuell position. Markera misstankar på graderna 0–5, där 0 betyder fri från misstanke (nissan blir grå). Alla nissar börjar på grad 3 och flera kan ha samma grad. Listan sorteras med högst grad överst och alfabetiskt inom graden (ägaren 2026-12-20, se docs/DECISIONS.md). Samma system och samma design gäller för alla fyra kategorier: vem, föremål, plats och motiv. Varje kategori är en lista med liten bild, namn och misstankegraden bredvid, och den som inte är misstänkt (grad 0) blir utgråad längst ner i listan. Alla alternativ finns med från början (ägaren 2026-12-23, #565). Egen sammanvägd misstankemätare uppdateras i realtid utan mekanisk effekt. Ingen gemensam anklagelse. Muntlig informationsdelning och vilseledning tillåts utom i tysta moment; visa inte egen skärm. Privat data endast till behörig spelare. Varje spelarnisse har minst en byborelation. Relationer skiljs även utan färgseende.

## Personlighet och samtal
Quizsvar är dolda tills alla har svarat och visas sedan på TV:n; poängen per personlighetsdrag är hemliga; fiktiv profil dold även för spelaren fram till gemensam final. Antydningar baserade på delade svar får inte ensamma identifiera en spelare; ersätt olämpliga ledtrådar. Profilbaserade par kan presenteras lekfullt utan enskilda svar. Bybor har konsekvent pratstil och kan ringa endast avsedd mobil; uppgifter kan vara sanna eller falska. Samtalet går att [lyssna på hur många gånger som helst](MOBIL_SPEC.md#så-hörs-ett-samtal-beslut-2026-12-30-1224) (beslut 2026-12-30). Frivillig privat anteckning. Ett köpt utgående samtal per spelare och session är en Chansning, inte garanterad fördel. Privat lyssning ska stödjas, metod behöver verifieras.

## Tomtepengar och minispel
Tomtepengar tjänas genom prestation och samarbete, inte personlighetsbeteende. Vinnare belönas med pengar. Bud på tävlingsföremål efter antydan om nästa tävling, inte full instruktion. Köpta mekaniska effekter ska fungera som utlovat; inga oväntade extra kostnader. Det finns inget sabotage mot minispel ([beslut 2026-12-22](MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22)). Rita-gissa och julcharader ingår; rörelsestyrt Nisserace på skridskor är stretch goal, inte i MVP (beslut 2026-12-23). Rena nöjesmoment tillåts. Opinionskollen sammanställer aktiva misstankar per kategori, inte strykningar, utan namn eller rätt svar; kan sakna majoritet.

## Tillstånd och robusthet
Sparade spel som inte avslutats finns kvar i 14 dagar, även när alla enheter stängts av (beslut 2026-12-24). Återanslut automatiskt med identitet och framsteg. Manuell paus och återupptagning efter timmar. Vid nätavbrott i tävling pausas alla; återstart kräver att en strikt majoritet av samtliga kvarvarande spelare väljer Starta, inklusive frånkopplade i totalen. Återvändare kan följa pågående tävling som åskådare och återinträda efteråt, undantag per minispel om rättvist. Medspelare berättar missad gemensam information, ingen automatisk sammanfattning. Fysisk förflyttning är inte frånkoppling. Ingen permanent historik, minimera lagring.

## Design och tillgänglighet
Gemensam TV-spelpanel med progression, plats, gemensamma moment och gruppens förflyttning. Mobil privat och responsiv. Tecknad verklighetstrogen stil (beslut 2026-12-19), 30 permanenta nissar, tre karaktärsblad, gemensamma proportioner och ansiktsplacering. Palett och komponenter enligt beslutslogg och docs/design/CHARACTERS.md. Återanvändbart bildbibliotek och DESIGN_SYSTEM.md. NPF-vänligt, stora tryckytor, reducerade animationer. Förinspelade röster, textning, repeterbara instruktioner utan återvisning av tillfälliga ledtrådar i vuxenläge. Separata volymer; TV gemensamt ljud, mobil berättarröst av som standard. Egen traditionellt klingande julsång, säkrade rättigheter och tillgängliga alternativ till ljudledtrådar. Återkommande miljöer enligt beslutsloggen.

## Verifierbara acceptanskriterier
- Två till 30 spelare kan ansluta och spela en hel session från introduktion till avslöjande.
- Testa tidig korrekt gissning, fel tidig gissning följd av finalgissning, samtidig final, lika saldo och ingen vinnare.
- Validator visar flera möjliga lösningar före tionde minispelet och exakt en efter det tionde, för alla giltiga kombinationer.
- Testa privat dataisolering, rättvis ledtrådsfördelning, transaktioner med tomtepengar och att köpta fördelar inte ändrar mysteriet.
- Testa återanslutning, paus, sparad session och tävlingsavbrott på iOS/Android och surfplatta; rörelsesensorer verifieras separat.
- Obligatoriska automatiska kontroller före merge (inget manuellt mergegodkännande), provspel på mobil i dev efter merge; TDD och code review.

## Öppna frågor – inga nya beslut
Hosting, gratisnivåer, preview, sessionsidentitet, aktivitetsdefinition/utgång för sparade spel, missade belöningar, inaktivitet, sensorstöd, äldre enheters testmatris. Fotobeskärning och teknisk lagring/radering; aldrig verkliga foton i offentligt repo. Exakt innehåll och jargongurval, morgon/kväll, berättarens ledtrådsroll, detaljregler för minispelen, Creator/Validator-modell, relationers upplåsning, matchning, samtalsavbrott, priser, auktioner, lika bud, UI-navigering, grafiska resurser, kartlayout, ljudlicenser. Fullständig historik och övriga öppna detaljfrågor finns i beslutsloggen; lös endast blockerande frågor inför respektive vertikalt ärende.
