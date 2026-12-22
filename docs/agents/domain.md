# Domändokument

Så här läser skills (`grill-with-docs`, `domain-modeling`, `improve-codebase-architecture`, `diagnosing-bugs`, `tdd` med flera) projektets domändokumentation. Tomteland har ett sammanhang (single-context).

## Läs före utforskning
- **`GLOSSARY.md`** i roten: domänordlistan. Använd termerna exakt som de är definierade.
- **`docs/DECISIONS.md`**: projektets beslutslogg. Den fyller ADR-rollen i Tomteland; vi har ingen `docs/adr/`-mapp. Senaste uttryckliga beslut gäller. Skilj beslut från förslag.
- Berörd specifikation i `docs/specs/` samt `GAME_SPEC.md` och `TECH_SPEC.md`.
- Vid UI-arbete: `docs/design/DESIGN_SYSTEM.md` (bindande) och `docs/design/CHECKLIST.md`.

Saknas något av ovanstående, gå vidare tyst.

## Skriva
- Nya eller ändrade begrepp läggs i `GLOSSARY.md`.
- Nya beslut läggs i `docs/DECISIONS.md` först när ägaren uttryckligen godkänt dem, med datum. Skapa inte `docs/adr/`.
- Ändra aldrig regler i `CLAUDE.md`, `GEMINI.md` eller `.github/copilot-instructions.md`; de pekar bara till `AGENTS.md`.

## Flagga ADR-konflikter
Motsäger ditt förslag ett beslut i `docs/DECISIONS.md`, säg det uttryckligen i stället för att tyst åsidosätta det, och fråga ägaren.

## Hemligheter
Mysteriets lösning låses vid spelstart. Lägg aldrig lösningar eller hemligheter i offentliga filer.
