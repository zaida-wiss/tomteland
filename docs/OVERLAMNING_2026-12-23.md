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

## Uppdatering (senaste)

- Grenen är uppdaterad med stage och pushad. Lokalt passerar tvspelarlista 10 av 10 och mobil-runda 6 av 6.
- **CI:** pull_request-körningen är grön. Push-körningen fallerar på `tvspelarlista` (båda testen, "spelarkort täcker ett hörn"), på alla senaste commits. Samma test passerar på stage i push-körningar. Orsaken är inte utredd. Det är en CI-miljöskillnad eller ett flaky test, och inte en ändring i appkoden på grenen.
- **PR #463** är BLOCKED tills push-körningen är grön. Jag har inte använt `--admin`.
- Nästa steg: utred varför CI-körningen skiljer sig från lokal körning, eller fråga ägaren om merge trots rött test.
