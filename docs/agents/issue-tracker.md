# Ärenden i [Tomteland](https://github.com/zaida-wiss/tomteland/issues)

Följ [arbetssättet](../../AGENTS.md) och använd exakt en [statusetikett](../PROJECT_BOARD.md) per öppet ärende. Kontrollera dubbletter innan du skapar ett ärende. Externa PR:er är inte funktionsönskemål.

## När ärendet skapas och ändras

- Varje ärende har ett överordnat ärende (GitHub sub-issue). Koppla nya till det som passar, och skapa det först om det saknas: `gh api repos/zaida-wiss/tomteland/issues/<överordnat>/sub_issues -F sub_issue_id=<underärendets id>`.
- Ett fel får etiketten `bug`.
- Måste något provas på en riktig enhet får ärendet etiketten `testa på enhet`.
- Lägg det på sin plats i kolumnen enligt [prioordningen](../PROJECT_BOARD.md).

## Ta och släpp

1. Läs etiketter och kommentarer. Avstå vid `upptagen` eller en kommentar som börjar med `🔒 Upptaget`.
2. Lägg till `upptagen`, tilldela dig ärendet och sätt `status: in progress`. Kommentera `🔒 Upptaget: <agent> (<verktyg och session>) har tagit det här ärendet <datum>. Gren: <grennamn>.`
3. Kontrollera genast igen. Första kommentaren gäller även vid delat konto. Ta bort din etikett och avstå om någon hann före.
4. Ange `Blockeras av #N` och registrera beroendet i GitHub. Föreslå ordning utifrån beroendena.
5. Vid avbrott, ta bort `upptagen`, kommentera ”Släppt” och ange var arbetet står. Efter godkända tester och merge, kontrollera att ärendet är stängt med ”Klart i PR #N” och att status och lås är borttagna.

## Grundkommandon
- Skapa: `gh issue create --title "..." --body "..."`
- Läsa: `gh issue view <nummer> --json number,title,body,labels,comments,assignees`
- Lista: `gh issue list --state open --json number,title,labels,assignees`
- Kommentera: `gh issue comment <nummer> --body "..."`
- Etiketter: `gh issue edit <nummer> --add-label "..."` / `--remove-label "..."`
- Stänga: kommentera ”Klart i PR #N” och stäng sedan ärendet.
