# Tomteland – agentinstruktioner

Codex är huvudagent. Arbeta på svenska i dialog med projektägaren, främst via mobil och röst. Ställ en fråga i taget, erbjud tydliga alternativ vid behov och dokumentera uttryckligen godkända beslut. Senaste uttryckliga beslut gäller. Gissa inte vid konflikter.

## Arbetsflöde
Utgå från GAME_SPEC.md när den finns. Läs befintliga dokument före ändringar. Använd Matt Pococks arbetsflöde: kravdialog (grill-me), domänordlista och ADR, specifikation, små vertikala GitHub-ärenden, implementation med TDD och granskning. Kontrollera tillgängliga skills och deras kompatibilitet innan installation. Använd specialiserade underagenter när miljön stöder det.

Projektet är i planeringsfas. Ingen spelkod eller tekniklåsning innan ägaren godkänt planeringen. Håll en beslutslogg och skilj beslut från förslag. Mystery Creator och Validator ska senare definieras separat. Mysteriets sanning låses vid spelstart; inga lösningar eller hemligheter ska exponeras för spelare eller i offentliga filer.

## Mobil och röst
Ge korta statusrapporter på svenska: vad som gjorts, vad som återstår och vilken fråga ägaren behöver besvara. Hantera filändringar och ärenden åt ägaren när behörighet finns. Begär godkännande vid viktiga beslut; påstå inte att tester eller ändringar lyckats utan verifiering. Repot är offentligt: lägg aldrig in privata uppgifter, autentiseringsuppgifter eller hemligheter.


## 2026-12-18 – Automatiserad merge och Testing
Godkänt: Backlog, Ready, In Progress, Testing, Done. Testing ersätter Review. Manuellt godkännande inför merge krävs inte; Codex får merga först när samtliga obligatoriska automatiska tester och kodkontroller passerat. Misslyckade kontroller blockerar merge. Done först efter lyckad merge. Mobilpreview behålls utan obligatoriskt manuellt godkännande. Detta ersätter tidigare krav på manuellt mergegodkännande, inte godkännande av planering eller viktiga designbeslut. Board och CI-konfiguration återstår att implementera och verifiera.


## Autonom agentorkestrering – godkänt 2026-12-18
Codex samordnar parallella agenter för spelmotor, mysterier, UI, minispel och infrastruktur. Välj oblockerade tickets automatiskt, isolera arbete i grenar/worktrees, samordna kontrakt och beroenden, kör tester, rätta fel, merga efter obligatoriska kontroller och uppdatera boarden. Fortsätt utan rutinmässiga frågor inom godkänd plan. Eskalera större designbeslut, kostnader, behörigheter och olösliga blockerare. Verifiera faktisk agentkapacitet före drift; inga påståenden om startade agenter utan bekräftelse.

## Vad ”implementera” innebär i Tomteland
Följ alltid Matt Pococks metoder och relevanta [skills](https://github.com/mattpocock/skills) vid implementation och felrättning. Läs ordlistan, besluten och berörda krav. Följ [tdd](https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md) för varje beteende.

1. Dokumentera vilket överenskommet publikt gränssnitt som testas och vad testet täcker. Förankra nya testgränser innan testet skrivs.
2. Skriv ett beteendetest med förväntat resultat från kraven. Kör det och verifiera att det fallerar av rätt skäl.
3. Skriv minsta kod som uppfyller kravet. Kör samma test igen. Rätta implementationen tills det passerar. Ändra, försvaga eller hoppa inte över befintliga tester. Lyft verkliga kravkonflikter.
4. Fortsätt med ett beteende i taget. Skriv aldrig test och implementation för samma beteende parallellt. Refaktorera vid granskning med gröna tester och kör hela sviten igen.
