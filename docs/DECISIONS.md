# Beslut

Senaste uttryckliga godkännande gäller. Förslag och öppna frågor är inte beslut.
Lägg nya beslut överst här med datum och vad de ersätter. Uppdatera berörda specifikationer.

## Gällande regler

- [Spelregler](../GAME_SPEC.md) och [ordlista](../GLOSSARY.md)
- [Mysteriet](specs/MYSTERY_CREATOR_SPEC.md) och [validering](specs/MYSTERY_VALIDATOR_SPEC.md)
- [Minispel](specs/minispel/README.md) och [spelarantal](specs/SPELARANTAL_SPEC.md)
- [Design](design/DESIGN_SYSTEM.md), [teknik](../TECH_SPEC.md) och [arbetsflöde](../AGENTS.md)

## Kända skillnader i version 758c40e

| Beslut | Implementerat |
|---|---|
| 2–30 deltagare | [Spelmotorn](../server/src/engine.ts) tillåter 2–4. |
| Alla 30 nissar kan vara skyldiga | [Urvalet](../server/src/mystery.ts) och [gissningen](../server/src/server.ts) använder deltagarnas platser. |
| Spelarens bild stannar på telefonen | Bilden skickas till [servern](../server/src/server.ts) och visas för andra. |
| Gissningar är gratis | [Motorn](../server/src/engine.ts) tar 20 tomtepengar (`GUESS_FEE`). |
| En pott per minispel, utdelad efter hela spelet | [Julcharader](../server/src/charades.ts) delar ut efter varje charad. |
| Tio minispel, gissning efter det sjätte | [Motorn](../server/src/engine.ts) har fem rundor och öppnar gissning efter tre. |

## Senaste godkännanden

## 2026-12-22 – Kameraknapp och mus eller styrplatta för egen bild (godkänt av ägaren)
Egen bild får en knapp som öppnar kameran direkt, också i mobilläget på dator. Fotot flyttas, zoomas och vrids som en vald bild. Med mus eller styrplatta går det att zooma och vrida. Ersätter beslutet om att inte ha en separat ”ta bild”-knapp. Se [#255](https://github.com/zaida-wiss/tomteland/issues/255).

## 2026-12-22 – Inget sken bakom nissarna (godkänt av ägaren)
Det guldfärgade skenet bakom nissen tas bort på mobil och TV. Se [#254](https://github.com/zaida-wiss/tomteland/issues/254).

## 2026-12-22 – Tärningarna i en kolumn i mobilens lobby (godkänt av ägaren)
Båda tärningarna (nissefigur och nissenamn) ligger längst till höger i panelen, på samma kolumnlinje. Se [#254](https://github.com/zaida-wiss/tomteland/issues/254).

## 2026-12-22 – Fotovyn hör till Lovable-utseendet (godkänt av ägaren)
Fotovyn efter QR-skanningen och utseendet enligt Lovable-projektet är samma sak: vyn ska se ut och fungera som i Lovable-projektet. Lovable-nissarna används fortfarande inte. Se [#200](https://github.com/zaida-wiss/tomteland/issues/200) och [#247](https://github.com/zaida-wiss/tomteland/issues/247).

## 2026-12-22 – Vyerna liknar Lovable-projektet, men inte nissarna (godkänt av ägaren)
Mobilvyn och TV-vyn ska stämma ganska väl överens med bilderna i Lovable-projektet. Lovable-projektets nissar används inte; spelet använder de nissar som är på väg in. Se [#200](https://github.com/zaida-wiss/tomteland/issues/200).

## 2026-12-22 – Tärning för nissefiguren (godkänt av ägaren)
I lobbyn slumpar spelaren sin nissefigur (kläder och kropp, en och samma bild) med en tärning, på samma sätt som namnet. Ingen får samma bild som någon annan spelare. Se [nissar](specs/NISSAR_SPEC.md) och [#246](https://github.com/zaida-wiss/tomteland/issues/246).

## 2026-12-22 – Utvecklingsläge: en mobil på varje sida om TV:n (godkänt av ägaren)
I utvecklingsläget visas TV-skärmen och två mobilskärmar samtidigt, en mobil på varje sida om TV:n. Vyn finns bara vid lokal utveckling, inte i driftsatta dev eller produktion. Där upplever spelarna spelet som vanligt, med TV och mobil var för sig. Varje skärm i utvecklingsvyn ser ut som spelaren upplever den. Mobilerna i vyn går att bläddra i som spelarens telefon under spelet, även detektivboken. Ett hopp flyttar TV:n och båda mobilerna tillsammans. Ställen att hoppa till väljs i en hamburgermeny ([#245](https://github.com/zaida-wiss/tomteland/issues/245)). Se [teknik](../TECH_SPEC.md) och [#244](https://github.com/zaida-wiss/tomteland/issues/244).

## 2026-12-22 – Spelarens bild stannar på telefonen (godkänt av ägaren)
Spelarens egen bild stannar på spelarens telefon och skickas aldrig till servern (beslut 2026-12-22). TV:n och andras telefoner visar nissen utan foto. Ersätter tolkningen 2026-12-19 om att bilden får gå via servern.

## 2026-12-22 – 2–30 spelare överallt, upplägg efter antal (godkänt av ägaren)
Spelet ska ha olika upplägg för olika antal spelare, räknat i procent, med fler grupper när spelarna är fler. Se [spelarantal](specs/SPELARANTAL_SPEC.md). Gränserna är öppna.

## 2026-12-22 – Lätta md-filer i ett träd (godkänt av ägaren)
Det centrala ligger högst och kort, detaljer längre ner. Varje minispel har en egen fil.

## 2026-12-22 – Lovable-filerna på egen gren (godkänt av ägaren)
Lovable-filerna finns bara på grenen `lovable` och mergas aldrig till `stage`. De uppdateras när ägaren ber om det, utifrån hur projektet då ser ut.

## 2026-12-21 – Privat uppläsning i Julcharader (#177)

Ägaren vill att den som visar charaden ska kunna välja ”Läs upp” efter eget tryck. ”Jag är redo” visar enbart texten. Uppläsningen kräver ett separat tryck även efter återanslutning. Telefonen kan spela ljudet i högtalaren.

## 2026-12-21 – WYR: 50 tomtepengar per person vid träff (godkänt av ägaren)
Ersätter beslutet om 100 per person. Gissaren får 50 vid korrekt placering av medspelaren och den korrekt gissade får 50. Totalt 100 per träff; båda träffutfallen ger spelaren 100. Övriga minispels potter påverkas inte. Kod och tester ska verifieras mot detta beslut före release.

## 2026-12-21 – Tester vid ändrade beslut (godkänt av ägaren)
När ett befintligt test uttryckligen kräver ett äldre beteende som ersatts av ett godkänt beslut får just den förväntningen uppdateras. Behåll minst samma testtäckning. Det gäller bland annat mobilens saldo, skärmlåset, WYR-spelplanen och skyddet av hemliga uppdrag.

## Historik

Äldre beslut kan vara ersatta. Läs delarna i ordning inom samma datum.

- [16 december](DECISIONS_2026_01.md)
- [17 december](DECISIONS_2026_02.md)
- [18 december](DECISIONS_2026_03.md)
- [19 december](DECISIONS_2026_04.md)
- [20 december, del 1](DECISIONS_2026_05.md)
- [20 december, del 2](DECISIONS_2026_06.md)
- [20 december, del 3](DECISIONS_2026_07.md)
- [Fortsättning före 21 december](DECISIONS_2026_08.md)
