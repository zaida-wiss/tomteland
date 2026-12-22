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
