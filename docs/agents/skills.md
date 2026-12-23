# Matt Pococks skills i Tomteland

Källa: https://github.com/mattpocock/skills. Läs alltid aktuell `SKILL.md` i källan före användning; skills ändras. Installera bara en gång per agent, annars dubbleras skills.

## Installation per agent
| Agent | Kommando |
|---|---|
| Claude Code | Påslagen för projektet i [.claude/settings.json](../../.claude/settings.json). Annars `claude plugin install mattpocock-skills@claude-plugins-official` |
| Codex | `codex plugin marketplace add mattpocock/skills` och `codex plugin add mattpocock-skills@mattpocock` |
| GitHub Copilot | `copilot plugin marketplace add mattpocock/skills` och `copilot plugin install mattpocock-skills@mattpocock` |
| Gemini CLI | `gemini skills install https://github.com/mattpocock/skills.git --path skills/engineering` (och `--path skills/productivity`) |
| Cursor, opencode, Windsurf m.fl. | `npx skills@latest add mattpocock/skills -a <agent>` (ta med `setup-matt-pocock-skills`) |

Saknas skills i miljön: fortsätt ändå enligt flödet nedan genom att läsa `SKILL.md` från källan och följa den för hand. Blockera inte arbetet.

## Konfiguration (redan gjord, kör inte `setup-matt-pocock-skills` igen)
- Ärendehantering: GitHub, se `docs/agents/issue-tracker.md`.
- Domändokument: ett sammanhang, se `docs/agents/domain.md`.
- Triage-etiketter: `triage` används inte i Tomteland. Projektets egna statusetiketter (`AGENTS.md`) gäller, plus [`ready-for-agent`](issue-tracker.md#ready-for-agent).

## Flöde
Samma för alla AI-modeller. Finns en skill med samma namn från ett annat håll gäller Matt Pococks.

1. Grilla (`grill-me`, eller `grill-with-docs` när ordlista och beslut ska uppdateras). En fråga i taget, med rekommenderat svar.
2. Dokumentera godkända beslut (`docs/DECISIONS.md`, `GLOSSARY.md`).
3. Specifikation (`to-spec`), därefter små vertikala ärenden (`to-tickets`) med blockerande beroenden.
4. Ta ärendet (`upptagen`). Känns något oklart före `implement`: rekommendera ägaren att grilla det först. Implementera sedan med `tdd`, ett beteende i taget.
5. Felsökning med `diagnosing-bugs`. Granskning med `code-review` mot både standarder och ursprungligt krav.
6. PR mot `stage`, merge först när obligatoriska kontroller är gröna.

Bygg inte på antaganden som ägaren inte godkänt.

### Grillsession: från fråga till ready-for-agent

Så går steg 1–3 till när ägaren vill grilla. Målet är ärenden som en AI kan bygga utan att fråga. Ingen kod byggs i sessionen.

Ta ett avgränsat område i taget och gör alla stegen klara för det innan nästa område börjar. Då blir så många ärenden som möjligt `ready-for-agent` tidigt.

1. **Grilla.** En fråga i taget, även om skillen ställer flera per runda. Spara varje svar innan nästa fråga. Fortsätt tills inga beslut är öppna och ägaren har bekräftat att ni är överens.
2. **Stäm av specen.** Skriv in besluten och kontrollera att specarna stämmer med grillärendet och alla ärenden som berörs, i [ordningen för beslut](issue-tracker.md#grillning-av-minispel). Lyft motsägelser till ägaren i stället för att gissa.
3. **Dela upp i små vertikala ärenden.** Varje ärende ger ett beteende som går att visa eller prova från början till slut, inte ett tekniskt lager. Sök dubbletter först och registrera beroenden.
4. **Förbered för TDD.** Varje ärende har klart-kriterier, ett beteende i taget, och anger vilket test som skrivs först och på vilken nivå. [Reglerna för TDD](../../AGENTS.md#implementera-och-granska) gäller när det byggs.
5. **Sätt `ready-for-agent`** på ärenden som uppfyller [kraven](issue-tracker.md#ready-for-agent). Berätta för ägaren vilka som inte gör det och vilket beslut som saknas.
