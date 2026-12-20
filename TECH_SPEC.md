# Tomteland – teknisk specifikation
Status: första sammanställning 2026-12-18. Underlag: GAME_SPEC.md, docs/specs, docs/DECISIONS.md och AGENTS.md. Senaste godkända beslut gäller.

## Arkitektur
Gemensam installationsfri webbapp med React, TypeScript och Vite för TV och privata mobilvyer. Node.js, TypeScript och Socket.IO på central server. Monorepo med frontend, backend och delade typer. Servern är auktoritativ för speltillstånd, tomtepengar, gissningar och övergångar. Klienter får endast behörig information. Exakt katalogstruktur och protokollkontrakt fastställs vid implementation.

## Session och integritet
Kontofri anslutning via QR/länk, tillfällig identitet och automatisk återanslutning. Beständig extern databas med ett logiskt dokument per session. MongoDB Atlas är förstahandsval; TTL-index för utgångna sessioner. 72 timmar från senaste faktiska spelaktivitet, även vid serveromstart. Ping förlänger inte sessionen. Frivilliga foton endast i aktuell session, raderas vid hela spelets slut eller utgång; säkerställ även rensning av eventuella separata fotofiler. Inga permanenta konton eller historik. Inga hemligheter eller verkliga foton i offentligt repo. Mysteriets låsta sanning stannar på servern.

## Drift
Render är förstahandskandidat för backend, MongoDB Atlas för databas. HTTPS och realtid krävs. Keep-alive upp till 72 timmar från senaste faktiska spelaktivitet medan minst en klient är ansluten, endast om tillåtet och kostnadsfritt. Ingen extern pingtjänst krävs som utgångspunkt. Gratisvillkor, kvoter, faktisk stabilitet, återanslutning, beständighet och preview måste verifieras. Inga betaltjänster utan nytt beslut.

## Kompatibilitet
Apple och Android, mobiler och surfplattor från 2015 som mål, inte garanti. Testa faktiska OS/webbläsare, JavaScript-bygge, kamera, ljud, rörelsesensorer och realtid tidigt. TV-webbläsare samt skärmspegling/ansluten dator verifieras. Anpassa teknikversioner efter resultat. Frivilligt foto och tillgängliga alternativ enligt spelspecifikation.

## Kvalitet och leverans
TDD. Vitest för enhets- och integrationstester, Playwright för flera samtidiga klienter och TV. GitHub Actions kör obligatoriska tester och kodkontroller vid varje PR. Misslyckade kontroller blockerar merge. Codex får merga efter godkända kontroller utan manuellt mergegodkännande. Mobilpreview behålls; gratis hosting och automatisering verifieras. Fysiska enhetstester kompletterar automatiska tester.

## Projektstyrning
GitHub Issues som små vertikala testbara ärenden. Ny GitHub Projects-board med Backlog, Ready, In Progress, Testing, Done. Alla tickets läggs på boarden; Status styr kolumnen. Codex uppdaterar status; Done efter lyckad merge. Board och automation måste skapas med rätt behörigheter; nuvarande anslutning saknar direkt boardåtkomst.

## Första verifieringsärenden (förslag, ännu inte skapade)
- Projektboard och statusautomation.
- Minimal vertikal prototyp: TV och två mobiler ansluter, synkar och återansluter via HTTPS.
- Verifiera gratisnivåer, sessionens beständighet och rensning.
- Testa äldre enheter och TV-visning, dokumentera minsta fungerande versioner.
- CI, obligatoriska kontroller och mobilpreview.

## Öppna tekniska detaljer
Exakta versioner, workspace, identitetsmekanism, validering av kommandon, samtidighetsstrategi, definition av spelaktivitet, fotolagring, preview-miljö och testmatris. Inga praktiska drift- eller kompatibilitetstester har ännu verifierats. Ingen spelkod påbörjas före godkänd planering.


## Autonom agentorkestrering – godkänt 2026-12-18
Codex samordnar parallella agenter för spelmotor, mysterier, UI, minispel och infrastruktur. Välj oblockerade tickets automatiskt, isolera arbete i grenar/worktrees, samordna kontrakt och beroenden, kör tester, rätta fel, merga efter obligatoriska kontroller och uppdatera boarden. Fortsätt utan rutinmässiga frågor inom godkänd plan. Eskalera större designbeslut, kostnader, behörigheter och olösliga blockerare. Verifiera faktisk agentkapacitet före drift; inga påståenden om startade agenter utan bekräftelse.
