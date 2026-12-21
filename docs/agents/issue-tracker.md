# Ärendehantering: GitHub

Ärenden och specifikationer ligger som GitHub-ärenden i `zaida-wiss/tomteland`. Använd `gh api` (REST) eller `gh issue`, beroende på vad miljön tillåter. Projektets egna regler för att ta ärenden, statusetiketter och beroenden står i `AGENTS.md` och `docs/PROJECT_BOARD.md` och gäller före allt annat här.

## Grundkommandon
- Skapa: `gh issue create --title "..." --body "..."`
- Läsa: `gh issue view <nummer> --json number,title,body,labels,comments,assignees`
- Lista: `gh issue list --state open --json number,title,labels,assignees`
- Kommentera: `gh issue comment <nummer> --body "..."`
- Etiketter: `gh issue edit <nummer> --add-label "..."` / `--remove-label "..."`
- Stänga: kommentera ”Klart i PR #N” och stäng sedan ärendet.

## Tomtelands egna tillägg
- **Ta ärendet först:** läs `AGENTS.md` ("Ta ett ärende först"). Etiketten `upptagen` eller en kommentar `🔒 Upptaget` betyder att det är taget. Ta aldrig över.
- **Status:** exakt en etikett av `status: blockers`, `status: backlog`, `status: in progress`, `status: PR`, `status: fail`. Stängt ärende är `done`.
- **Beroenden:** skriv `Blockeras av #N` i ärendet och sätt det som beroende i GitHub. Ett ärende är startbart först när alla blockerare är stängda.
- **Buggar:** etiketten `bug` i `backlog`. `fail` är bara för fallerande CI i en PR.
- **Pull requests är inte en önskemålskanal:** externa PR:er hanteras inte som funktionsönskemål.

## När en skill säger ”publicera i ärendehanteraren”
Skapa ett GitHub-ärende (liten, vertikal och verifierbar bit, med beroenden uttryckligen utsatta). Kontrollera först att det inte redan finns ett likadant ärende.

## När en skill säger ”hämta ärendet”
Läs ärendet som ovan, inklusive kommentarer, så att du ser om någon redan tagit det.

Repot är offentligt: skriv aldrig hemligheter eller privata uppgifter i ärenden.
