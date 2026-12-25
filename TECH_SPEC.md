# Tomteland – teknisk specifikation
Status: första sammanställning 2026-12-18. Underlag: GAME_SPEC.md, docs/specs, docs/DECISIONS.md och AGENTS.md. Senaste godkända beslut gäller.

## Arkitektur
Gemensam installationsfri webbapp med React, TypeScript och Vite för TV och privata mobilvyer. Node.js, TypeScript och Socket.IO på central server. Monorepo med frontend, backend och delade typer. Servern är auktoritativ för speltillstånd, tomtepengar, gissningar och övergångar. Klienter får endast behörig information. Exakt katalogstruktur och protokollkontrakt fastställs vid implementation.

## Session och integritet
Kontofri anslutning via QR/länk, tillfällig identitet och automatisk återanslutning. Beständig extern databas med ett logiskt dokument per session. MongoDB Atlas är förstahandsval; TTL-index för utgångna sessioner. Sparade spel som inte avslutats finns kvar i 14 dagar, även vid serveromstart (beslut 2026-12-24). Ping förlänger inte sessionen. Spelarens egen bild skickas till servern, som bara håller den i minnet, och visas för alla. Den tas bort vid Avsluta, se [sessionen](docs/specs/SESSION_SPEC.md#spelarens-bild) (beslut 2026-12-24). Inga permanenta konton eller historik. Inga hemligheter eller verkliga foton i offentligt repo. Mysteriets låsta sanning stannar på servern.

## Drift
Render är förstahandskandidat för backend, MongoDB Atlas för databas. HTTPS och realtid krävs. Keep-alive upp till 72 timmar från senaste faktiska spelaktivitet medan minst en klient är ansluten, endast om tillåtet och kostnadsfritt. Ingen extern pingtjänst krävs som utgångspunkt. Gratisvillkor, kvoter, faktisk stabilitet, återanslutning, beständighet och preview måste verifieras. Inga betaltjänster utan nytt beslut.

## Kompatibilitet
Apple och Android, mobiler och surfplattor från 2015 som mål, inte garanti. Testa faktiska OS/webbläsare, JavaScript-bygge, kamera, ljud, rörelsesensorer och realtid tidigt. TV-webbläsare samt skärmspegling/ansluten dator verifieras. Anpassa teknikversioner efter resultat. Frivilligt foto och tillgängliga alternativ enligt spelspecifikation.

## Kvalitet och leverans
TDD. Vitest för enhets- och integrationstester, Playwright för flera samtidiga klienter och TV. GitHub Actions kör obligatoriska tester och kodkontroller vid varje PR mot `stage`, `dev` och `main`. Misslyckade kontroller blockerar merge. Codex får merga efter godkända kontroller utan manuellt mergegodkännande. Provspel på mobil sker i dev efter merge (se [drift](docs/DRIFT.md)). Fysiska enhetstester kompletterar automatiska tester.

## Projektstyrning
GitHub Issues som små vertikala testbara ärenden. Kolumner och statusetiketter står i [projekttavlan](docs/PROJECT_BOARD.md); arbetssättet i [AGENTS.md](AGENTS.md).

## Öppna tekniska detaljer
Exakta versioner, workspace, identitetsmekanism, validering av kommandon, samtidighetsstrategi, definition av spelaktivitet, lokal fotolagring, preview-miljö och testmatris. Kompatibilitet på fysiska enheter är inte verifierad. Testläget finns i [testmatrisen](docs/TEST_MATRIX.md).

## Utvecklingsläge

TV-skärmen i mitten med en mobilskärm på varje sida ([#244](https://github.com/zaida-wiss/tomteland/issues/244)). Finns bara lokalt, inte i driftsatta dev eller produktion. Varje skärm ser ut som spelaren upplever den. Mobilerna går att bläddra i som under spelet, även detektivboken. En hamburgermeny listar ställen i spelet att hoppa till ([#245](https://github.com/zaida-wiss/tomteland/issues/245)).

Starta med `npm run build` eller `npx tsc -p server`, sedan `npm run start:vy` och `npm run dev:vy` i två terminaler. Vyn ligger på `/dev/`. Servern lyssnar på hopp bara med `TOMTELAND_DEV=1` utanför Render och produktion.
