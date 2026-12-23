# Överlämning 2026-12-23

Läs först: [AGENTS.md](../AGENTS.md), [beslut](DECISIONS.md) (senaste överst), [spelordningen](specs/SPELORDNING_SPEC.md).

## Läge

- **PR #463** (feature/451-dev-knappar-platser, mot stage): innehåller #451 (knapp för varje plats), besluten från grillningarna, AGENTS-regeln om lokala kontroller och layoutfixen för #429. Ej mergad. Branch-policyn blockerar merge tills CI är grön och stage är uppdaterat.
- **PR #460** (stage till dev): ägarens begäran, blockerad av checks. Rör inte.
- **PR #479** (fix/473-tvspelarlista): mergad till stage, och grenen är inslagen i feature/451 via review/463.
- **Ärenden:** #429 (layoutfix klar lokalt, väntar på merge), #472 (typsnitt, i #463), #452 (blockerad, saknar Sorteringskampen och Tvåminuterskänslan), #474 (mobilen vid 30 spelare, öppna frågor), #476 (spelordning), #477 (gissningsikon), #478 (bygg två minispel).
- **Ej pushad:** `feature/452-dev-knappar-minispel` har ett WIP-test (fa56c66). Ingen implementation ännu.

## Nästa steg

1. Merga #463 när CI är grön. Om push-körningen fallerar: kör igen, och rätta bara om orsaken är verklig.
2. Grilla #474 (hur listan ser ut när den skrollar på mobilen).
3. Bygg Rita-gissa-knappen och Sorteringskampen/Tvåminuterskänslan enligt #452 och #478.

## Öppet

- Gissningar efter sjätte minispelet (beslut klart, se #477).
- Namnen på de sex platserna som inte är bekräftade.
