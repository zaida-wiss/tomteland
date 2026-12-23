# Ärenden i [Tomteland](https://github.com/zaida-wiss/tomteland/issues)

Följ [arbetssättet](../../AGENTS.md) och använd exakt en [statusetikett](../PROJECT_BOARD.md) per öppet ärende. Kontrollera dubbletter innan du skapar ett ärende. Externa PR:er är inte funktionsönskemål.

## När ärendet skapas och ändras

- Varje ärende har ett överordnat ärende (GitHub sub-issue). Koppla nya till det som passar, och skapa det först om det saknas: `gh api repos/zaida-wiss/tomteland/issues/<överordnat>/sub_issues -F sub_issue_id=<underärendets id>`.
- Ett fel får etiketten `bug`.
- Måste något provas på en riktig enhet får ärendet etiketten `testa på enhet`.
- Lägg det på sin plats i kolumnen enligt [prioordningen](../PROJECT_BOARD.md).

## Sett och saknas

| Punkten är | Gör så här |
|---|---|
| redan ett ärende | kommentera om något nytt har kommit fram |
| tydlig och går att bygga | skapa ärende, med `ready-for-agent` om kraven nedan är uppfyllda |
| beroende av ägarens beslut | skapa ”Grilla: …” |
| något som måste provas på en riktig enhet | skapa ärende med `testa på enhet` |
| inte värd att göra | stryk den och säg varför |

Ett grillärende har etiketterna `question` och `status: blockers` och aldrig `ready-for-agent`. Registrera det som ”blockeras av” bara på de byggen som inte går att göra utan svaret, och ta bort deras `ready-for-agent`. Att något kommer sent i spelet är inget skäl. Ägaren startar med ”grilla #N”. Efter svaren: spara beslutet, stäng grillärendet och släpp byggena.

## Hjälp att prioritera

Ordningen i [tavlans kolumner](../PROJECT_BOARD.md) är prioordningen, och ägaren bestämmer den. När en session har skapat ärenden, eller ägaren frågar vad som är näst:

1. Föreslå högst tre ärenden i ordning, med en mening om varför. Väg i denna ordning: fel som spelarna märker, det som andra ärenden väntar på (även grillningar), sådant som behövs för en spelbar helhet och sist förbättringar.
2. Ställ en fråga, med rekommenderat svar.
3. Flytta korten efter svaret, inte före.

## Rapportera ärenden

När en AI listar eller rapporterar ärenden (förslag, slutrapporter, nattkörningar) följs varje ärende av en kort mening om vad det gör för projektet. Det gäller alla AI-modeller. Ägaren ska förstå nyttan utan att slå upp ärendet.

## Ready-for-agent

Etiketten `ready-for-agent` sitter utöver statusetiketten och betyder att en AI kan ta och slutföra ärendet utan att fråga ägaren. Sätt den bara när allt detta stämmer:

- klart-kriterierna går att kontrollera
- inga öppna beslut och inga olösta beroenden
- kräver inte ägaren, en riktig enhet eller konton som agenten saknar
- är inte ett överordnat ärende

Gå igenom det när ett ärende skapas eller ändras, och när ett beroende blir klart.

Så betas de av, lika för alla AI-modeller:

1. Ta det högst liggande i [tavlans backlog](../PROJECT_BOARD.md) med etiketten och utan `upptagen`: `gh issue list --label ready-for-agent --state open`.
2. Ett ärende per session: [ta det](#ta-och-släpp), test före kod, PR mot `stage`, merga när kontrollerna är gröna, [radera grenen](../../AGENTS.md#radera-grenen-efter-merge).
3. Visar det sig kräva ett beslut: ta bort etiketten, sätt `status: blockers`, skriv frågan med rekommenderat svar i en kommentar och släpp ärendet.

Flytten från `stage` till `dev` gör ägaren.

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
