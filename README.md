# Tomteland

Ett julmysterium med gemensam TV och privata mobilvyer.

## Spela lokalt

Använd Node enligt .nvmrc och kör `npm ci` följt av `npm run build`.
Starta backend med `npm start` på port 3000 och kör
`npm run dev -- --host 0.0.0.0` i en annan terminal på ett betrott nätverk.
Öppna Vites nätverksadress på TV:n och välj Starta spel på kortet för Tomteland så att QR-koden pekar på en adress som
mobilerna når. Skanna med två mobiler och tryck på Ring i klockan på TV:n.
Antal klockslag ska ändras på alla tre skärmar. Varje mobil får en egen testkod.

## Hitta rätt

- [Spelregler](GAME_SPEC.md) · [Ordlista](GLOSSARY.md) · [Beslut och kända avvikelser](docs/DECISIONS.md)
- [Teknik](TECH_SPEC.md) · [Sessioner och lagring](docs/SESSIONER.md) · [Drift och provspel](docs/DRIFT.md)
- [Design](docs/design/DESIGN_SYSTEM.md) · [Delspecifikationer](docs/specs/) · [Tester](docs/TEST_MATRIX.md)
- [Arbetssätt](AGENTS.md) · [Projekttavla](docs/PROJECT_BOARD.md)
