# Spelordning

Källa: [beslut 2026-12-23] (gissningar: beslut samma dag, sjätte minispelet)(../DECISIONS.md) om slumpad ordning, fasta moment och att varje spel tar med alla minispel. Spelmotorn i [GAME_ENGINE_SPEC](GAME_ENGINE_SPEC.md) följer den här ordningen.

## Sekvens

Ett spel går alltid i den här ordningen. Platsen med `[Minispel]` är en plats som slumpas, och det finns en plats för varje minispel i MVP.

1. Introduktion.
2. Would you rather. Alltid först, alltid samma.
3. För varje minispelplats, i slumpad ordning bland de minispel som ingår:
   - `[Minispel]`, med tre minuters väntan före och efter (se [mobilspecen](MOBIL_SPEC.md)).
   - Auktion (fast).
   - Detektivstuga (fast).
   - Gissningar. Öppnas först efter det sjätte minispelet, se öppet.
4. Final. Alltid sist.

## Regler

- Varje spel tar med alla minispel i MVP, en gång vardera.
- Ordningen mellan `[Minispel]`-platserna slumpas vid spelstart och låses på servern, på samma sätt som mysteriet ([MYSTERY_SPEC](MYSTERY_SPEC.md)).
- Auktion och detektivstuga har alltid samma ordning efter varje minispel.
- Gissningar öppnas först efter det sjätte minispelet. Före dess är ikonen grå, efter det gul. Läget visas med form eller text, inte bara färg.
- Final kommer alltid sist.

## Placeholder

Tills minispelen är byggda används `[Minispel]` i stället för ett namn. Det gäller även för de sex platserna som inte är namngivna. Ett riktigt minispel byts in utan att ordningen ändras.

| Plats | Innehåll | Status |
|---|---|---|
| 1 | Would you rather | finns |
| 2–10 | `[Minispel]` (slumpas) | placeholder |

## Öppet

- Namnen på de platser som inte är bekräftade.
- Första fel efter sista minispelet, och utslagsminispel vid lika saldo (se GAME_ENGINE_SPEC).
