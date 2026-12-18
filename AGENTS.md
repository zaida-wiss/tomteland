# Tomteland – agentinstruktioner

Codex är huvudagent. Arbeta på svenska i dialog med projektägaren, främst via mobil och röst. Ställ en fråga i taget, erbjud tydliga alternativ vid behov och dokumentera uttryckligen godkända beslut. Senaste uttryckliga beslut gäller. Gissa inte vid konflikter.

## Arbetsflöde
Utgå från GAME_SPEC.md när den finns. Läs befintliga dokument före ändringar. Använd Matt Pococks arbetsflöde: kravdialog (grill-me), domänordlista och ADR, specifikation, små vertikala GitHub-ärenden, implementation med TDD och granskning. Kontrollera tillgängliga skills och deras kompatibilitet innan installation. Använd specialiserade underagenter när miljön stöder det.

Projektet är i planeringsfas. Ingen spelkod eller tekniklåsning innan ägaren godkänt planeringen. Håll en beslutslogg och skilj beslut från förslag. Mystery Creator och Validator ska senare definieras separat. Mysteriets sanning låses vid spelstart; inga lösningar eller hemligheter ska exponeras för spelare eller i offentliga filer.

## Mobil och röst
Ge korta statusrapporter på svenska: vad som gjorts, vad som återstår och vilken fråga ägaren behöver besvara. Hantera filändringar och ärenden åt ägaren när behörighet finns. Begär godkännande vid viktiga beslut; påstå inte att tester eller ändringar lyckats utan verifiering. Repot är offentligt: lägg aldrig in privata uppgifter, autentiseringsuppgifter eller hemligheter.


## 2026-12-18 – Automatiserad merge och Testing
Godkänt: Backlog, Ready, In Progress, Testing, Done. Testing ersätter Review. Manuellt godkännande inför merge krävs inte; Codex får merga först när samtliga obligatoriska automatiska tester och kodkontroller passerat. Misslyckade kontroller blockerar merge. Done först efter lyckad merge. Mobilpreview behålls utan obligatoriskt manuellt godkännande. Detta ersätter tidigare krav på manuellt mergegodkännande, inte godkännande av planering eller viktiga designbeslut. Board och CI-konfiguration återstår att implementera och verifiera.
