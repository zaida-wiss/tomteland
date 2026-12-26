# Spelordning

Källa: [beslut 2026-12-23](../DECISIONS.md) om slumpad ordning, fasta moment och att varje spel tar med alla minispel. Spelmotorn i [GAME_ENGINE_SPEC](GAME_ENGINE_SPEC.md) följer den här ordningen.

## Sekvens

Ett spel går alltid i den här ordningen. Platsen med `[Minispel]` är en plats som slumpas, och det finns en plats för varje minispel i MVP.

1. Introduktion.
2. Would you rather. Alltid först, alltid samma.
3. För varje minispelplats, i slumpad ordning bland de minispel som ingår:
   - `[Minispel]`, med [tre minuter efter](MOBIL_SPEC.md#tre-minuter-efter-varje-minispel-beslut-2026-12-22).
   - Avslöjanden från platsen (fast).
   - Auktion (fast), vid förflyttningen till nästa plats.
   - Detektivläge i tre minuter (fast), efter auktionen. Detektivstugan i [mobilspecen](MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22).
   - Gissningar. Öppnas först efter det sjätte minispelet, se öppet.
4. Efter sista platsen: avslöjanden och tre minuters detektivläge, men ingen auktion ([beslut 2026-12-22](MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22)).
5. Final. Alltid sist.

## Regler

- Varje spel tar med alla minispel i MVP, en gång vardera.
- Ordningen mellan `[Minispel]`-platserna slumpas vid spelstart och låses på servern, på samma sätt som mysteriet ([MYSTERY_SPEC](MYSTERY_SPEC.md)).
- Auktion och detektivstuga har alltid samma ordning efter varje minispel.
- Gissningar öppnas först efter det sjätte minispelet. Före dess är ikonen grå, efter det gul. Läget visas med form eller text, inte bara färg.
- Final kommer alltid sist.

## Placeholder

Tills minispelen är byggda används `[Minispel]` i stället för ett namn. Platsernas namn är bekräftade och står i [gissning och final](GISSNING_FINAL_SPEC.md). Ett riktigt minispel byts in utan att ordningen ändras.

| Plats | Innehåll | Status |
|---|---|---|
| 1 | Would you rather | finns |
| 2–10 | `[Minispel]` (slumpas) | placeholder |

Varje minispel har en platshållare på sin plats i spelordningen, med minispelets namn och en kort ram. Den visas bara i utvecklingsvyn (beslut enligt rekommendation, delegerat av ägaren 2026-12-26, #843).

## I koden (#476)

Ordningen lottas när spelet startar och sparas med spelet på servern ([playOrder.ts](../../server/src/playOrder.ts)). Den visas aldrig för TV:n eller mobilerna. Alla nio minispel har en plats redan nu. Ett minispel läggs till på en rad i `BUILT` så fort det går att spela klart utan utvecklingsvyn: det startar på sin plats, tar slut av sig självt (eller med TV:ns hoppa över) och ger ett resultat. Lag, finslipning och ljud kan komma efteråt. Varje inkoppling är ett eget ärende, #723–#730 (godkänt av ägaren 2026-12-24, #720).

Inkopplade: julcharader, Gissa tiden, Sorteringskampen, Ballongtävlingen, Reaktionsfoto, Säker på det? Muntligt, Bokstavsgröten och Rita-gissa (lagspel från fyra spelare). Säker på det? Fysiskt (#728) och Rita-gissa för två eller tre spelare är inte byggda, så där spelas julcharader. Auktionen säljs bara i utvecklingsläget tills fördelarna går att använda (#491). Webbläsartesterna spelar julcharader på alla platser (TV:n ber om det när den ansluter), så att de går likadant varje gång; inkopplingarna testas mot spelmotorn.

## Två lägen efter portalen (beslut 2026-12-25, #816)
- Efter portalen, när alla har skannat koden eller kommit in utan PIN, väljer den som styr TV:n ett av två lägen. Valet låses för kvällen.
- **A, långt spel:** minispelen blandas i ett mysterium, som i dag.
- **B, bara minispel:** korta rundor utan mysterium.
- I läge B räknas tomtepengar från minispelen separat och inte in i mysteriet.
- Spelas bara enstaka minispel räknas poäng och pott bara inom det minispelet. Turordningen inom minispelet lottas som vanligt (beslut enligt rekommendation, delegerat av ägaren 2026-12-26).
- Efter varje runda kommer man tillbaka till menyn, där den som styr TV:n väljer nästa minispel (ägaren 2026-12-25).
- Hur läge B byggs in i spelordningen och i skärmarna är inte beslutat än. Se ärende [#816](https://github.com/zaida-wiss/tomteland/issues/816).

## Öppet

- Första fel efter sista minispelet, och utslagsminispel vid lika saldo (se GAME_ENGINE_SPEC).
