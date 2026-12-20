# Tomteland – agentinstruktioner

Codex är huvudagent. Arbeta på svenska i dialog med projektägaren, främst via mobil och röst. Ställ en fråga i taget, erbjud tydliga alternativ vid behov och dokumentera uttryckligen godkända beslut. Senaste uttryckliga beslut gäller. Gissa inte vid konflikter.

## Läs först
Alla AI-verktyg ska läsa denna fil först. `CLAUDE.md`, `GEMINI.md` och `.github/copilot-instructions.md` pekar hit och får inte innehålla egna regler. Codex, Cursor och andra verktyg som läser `AGENTS.md` behöver ingen egen fil. Ändra regler bara här.

Innan något nytt byggs: grilla först. Läs vad projektet redan har beslutat (`docs/DECISIONS.md`), ställ en fråga i taget med rekommenderat svar, dokumentera godkända beslut och skapa ärende, och bygg därefter med TDD. Bygg inte på antaganden som ägaren inte uttryckligen godkänt.

## Ta ett ärende först – godkänt 2026-12-19
Flera agenter (till exempel Claude och ChatGPT/Codex) kan arbeta samtidigt. Det första en agent gör, före all kod, är att ta ärendet så att ingen annan gör samma sak:
1. Läs ärendet. Har det etiketten `upptagen`, eller en kommentar som börjar med `🔒 Upptaget`, är det taget. Ta ett annat ärende. Gissa inte och ta inte över.
2. Är det ledigt: lägg etiketten `upptagen` på ärendet och skriv en kommentar i formen `🔒 Upptaget: <agent> (<verktyg och session>) har tagit det här ärendet <datum>. Gren: <grennamn>.` Alla agenter kan dela samma GitHub-konto, så tilldelad person räcker inte; kommentaren visar vem.
3. Kontrollera direkt efter att ingen annan hann före: kommentaren från den som var först gäller. Är du inte först, ta bort din etikett och ta ett annat ärende.
4. När ärendet är klart eller släpps: ta bort `upptagen` och skriv en kort kommentar (”Klart i PR #N” eller ”Släppt”). Lämnar du ärendet halvfärdigt, skriv var arbetet står.
5. Tilldela dig ärendet (assignee) när du tar det, så att andra agenter och ägaren ser att det är påbörjat. Alla agenter delar GitHub-konto, så kommentaren i steg 2 visar vilken agent det är.

## Status, beroenden och städning – godkänt 2026-12-19
Projekttavlan heter Tomteland och har kolumnerna, i ordning: `blockers`, `backlog`, `in progress`, `PR`, `fail`, `done`. Tavlan ligger på ägarens konto och kan inte flyttas av agenter, så statusen hålls också som etiketter på ärendet i repot (`status: blockers`, `status: backlog`, `status: in progress`, `status: PR`, `status: fail`). `done` är ett stängt ärende. Flytta ärendet så här: tas det → `in progress` (och `upptagen`); öppen PR → `PR`; fallerande CI i en PR → `fail` (bara det; en känd bugg eller sak att fixa ligger i `backlog` med etiketten `bug`); väntar på beslut eller annat ärende → `blockers`; inte redo → `backlog`. Ett ärende får bara en statusetikett åt gången. Se `docs/PROJECT_BOARD.md`.
- **Klart:** när testerna har passerat och uppgiften är utförd är ärendet `done` (stängt), med en kommentar ”Klart i PR #N”. Statusetikett och `upptagen` tas bort.
- **Ta bort grenen – var noga med detta (godkänt 2026-12-20):** varje gren som är mergad till `stage` eller `dev` raderas, både på GitHub och lokalt. Kontrollera efter varje merge att grenen är borta på GitHub; är den kvar, radera den eller rapportera till ägaren att den inte gick. Lämna inga mergade grenar kvar. De långlivade grenarna `main`, `dev` och `stage` raderas aldrig.
- **Beroenden:** skriv `Blockeras av #N` i ärendet och sätt dem som beroenden i GitHub. Ett ärende vars blockerare inte är klara ligger i `blockers`. Föreslå ordning utifrån beroendena. Lista över beroenden och rekommenderad ordning står i `docs/PROJECT_BOARD.md`.
- **Städa:** håll ärendenas status i takt med verkligheten. Är det klart är det `done`, pågår det är det `in progress`, osv.

## Design är bindande – godkänt 2026-12-19
`docs/design/DESIGN_SYSTEM.md` är designspecen: stil, minimalism, informationsnivåer, färgroller, symboler och tillgänglighet. TV och mobil har var sin design i den. Alla ändringar som syns på TV eller mobil ska följa den. Läs den före arbetet, kryssa `docs/design/CHECKLIST.md` i PR-beskrivningen och låt de automatiska kontrollerna (`e2e/a11y.spec.ts`, `e2e/tvframe.spec.ts`) passera före merge. Vill en ändring avvika från specen krävs först ett beslut i `docs/DECISIONS.md`, och specen uppdateras. Gissa inte färg, symbol eller placering: slå upp den.

## Arbetsflöde
Utgå från GAME_SPEC.md när den finns. Läs befintliga dokument före ändringar. Använd Matt Pococks arbetsflöde: kravdialog (grill-me), domänordlista och ADR, specifikation, små vertikala GitHub-ärenden, implementation med TDD och granskning. Kontrollera tillgängliga skills och deras kompatibilitet innan installation. Använd specialiserade underagenter när miljön stöder det.

Projektet är i planeringsfas. Ingen spelkod eller tekniklåsning innan ägaren godkänt planeringen. Håll en beslutslogg och skilj beslut från förslag. Mystery Creator och Validator ska senare definieras separat. Mysteriets sanning låses vid spelstart; inga lösningar eller hemligheter ska exponeras för spelare eller i offentliga filer.

## Mobil och röst
Ge korta statusrapporter på svenska: vad som gjorts, vad som återstår och vilken fråga ägaren behöver besvara. Hantera filändringar och ärenden åt ägaren när behörighet finns. Begär godkännande vid viktiga beslut; påstå inte att tester eller ändringar lyckats utan verifiering. Repot är offentligt: lägg aldrig in privata uppgifter, autentiseringsuppgifter eller hemligheter.


## 2026-12-18 – Automatiserad merge och Testing
Godkänt: Backlog, Ready, In Progress, Testing, Done. Testing ersätter Review. Manuellt godkännande inför merge krävs inte; Codex får merga först när samtliga obligatoriska automatiska tester och kodkontroller passerat. Misslyckade kontroller blockerar merge. Done först efter lyckad merge. Mobilpreview behålls utan obligatoriskt manuellt godkännande. Detta ersätter tidigare krav på manuellt mergegodkännande, inte godkännande av planering eller viktiga designbeslut. Board och CI-konfiguration återstår att implementera och verifiera.


## Autonom agentorkestrering – godkänt 2026-12-18
Codex samordnar parallella agenter för spelmotor, mysterier, UI, minispel och infrastruktur. Välj oblockerade tickets automatiskt, isolera arbete i grenar/worktrees, samordna kontrakt och beroenden, kör tester, rätta fel, merga efter obligatoriska kontroller och uppdatera boarden. Fortsätt utan rutinmässiga frågor inom godkänd plan. Eskalera större designbeslut, kostnader, behörigheter och olösliga blockerare. Verifiera faktisk agentkapacitet före drift; inga påståenden om startade agenter utan bekräftelse.

## Grenar och test – godkänt 2026-12-18
Arbete görs i feature-grenar och mergas till `stage`. Grenen `stage` ligger före `dev`: när `stage` är grön och samlar färdigt arbete mergas den till `dev`, som är det enda som publiceras (Vercel och Render). `dev` mergas sedan vidare till `main` (produktion). Flödet är alltså: feature → `stage` → `dev` → `main`. Allt testas på `stage` och `dev`: lint, build, enhetstester och e2e enligt `.github/workflows/verify.yml`, som körs vid push till `dev`. Mergen sker först när kontrollerna ovan passerat, enligt avsnittet om automatiserad merge. Rapportera tydligt vilka kontroller som faktiskt kördes och vilka som inte gick att köra i miljön, till exempel tester som kräver MongoDB eller Chromium.

## Vad ”implementera” innebär i Tomteland
Följ alltid Matt Pococks metoder och relevanta [skills](https://github.com/mattpocock/skills) vid implementation och felrättning. Läs ordlistan, besluten och berörda krav. Följ [tdd](https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md) för varje beteende.

1. Dokumentera vilket överenskommet publikt gränssnitt som testas och vad testet täcker. Förankra nya testgränser innan testet skrivs.
2. Skriv ett beteendetest med förväntat resultat från kraven. Kör det och verifiera att det fallerar av rätt skäl.
3. Skriv minsta kod som uppfyller kravet. Kör samma test igen. Rätta implementationen tills det passerar. Ändra, försvaga eller hoppa inte över befintliga tester. Lyft verkliga kravkonflikter.
4. Fortsätt med ett beteende i taget. Skriv aldrig test och implementation för samma beteende parallellt. Refaktorera vid granskning med gröna tester och kör hela sviten igen.

## Vägledning genom hela Matt Pococks arbetsflöde
Tolka ägarens vanliga svenska och röstkommandon. Identifiera var arbetet står, rekommendera nästa relevanta skill och förklara kort varför. Läs aktuell SKILL.md i [Matt Pococks repo](https://github.com/mattpocock/skills/tree/main/skills) före användning. Återanvänd godkända beslut och färdiga underlag. Fortsätt självständigt inom godkänd plan.

- **Grilla** → productivity/grilling eller grill-me för att pröva en idé och reda ut vägval. Läs först vad projektet redan besvarar. Ställ en fråga i taget med rekommenderat svar.
- **Grilla med dokumentation** → engineering/grill-with-docs när samtalet ska uppdatera ordlista och arkitekturbeslut (ADR). Skilj förslag från beslut.
- **To spec** → engineering/to-spec för att sammanställa en förankrad diskussion till en specifikation i ärendehanteraren. Rekommendera grillning om viktiga vägval återstår.
- **To ticket** eller **to tickets** → engineering/to-tickets för små, vertikala, verifierbara GitHub-ärenden med uttryckliga blockerande beroenden. Kontrollera befintliga ärenden för att undvika dubbletter.
- **Implementera** → engineering/implement eller implement-spec utifrån underlaget, med engineering/tdd enligt ovan.
- **Granska** → engineering/code-review mot både projektets standarder och ursprungliga krav före merge.


## Från `stage` till `dev` – godkänt 2026-12-20
Merge till `stage` sker löpande. `stage` mergas till `dev` först när en hel funktion eller en tydlig förbättring är klar och märks i spelet på riktigt, inte efter varje merge till `stage`.

## Agent skills – godkänt 2026-12-20
Alla agenter, oavsett verktyg, följer samma arbetssätt och Matt Pococks skills. Konfigurationen står i `docs/agents/` (reglerna ändras bara här i `AGENTS.md`).

### Ärendehantering
GitHub-ärenden i `zaida-wiss/tomteland`, med projektets egna statusetiketter och regeln ”Ta ett ärende först”. Se `docs/agents/issue-tracker.md`.

### Domändokument
Ett sammanhang: `GLOSSARY.md` är ordlistan och `docs/DECISIONS.md` är beslutsloggen (ersätter `docs/adr/`). Se `docs/agents/domain.md`.

### Skills och flöde
Installation per agent och arbetsflödet grilla → spec → ärenden → TDD → granskning står i `docs/agents/skills.md`. Saknas en skill i miljön: läs `SKILL.md` från källan och följ den för hand. `triage` används inte.
