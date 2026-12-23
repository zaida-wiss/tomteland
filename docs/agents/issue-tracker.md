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

Ett grillärende har etiketterna `question`, `grill` och `status: blockers` och aldrig `ready-for-agent`. Varje ärende som ska grillas får `grill`, även om det inte är ett ”Grilla: …”-ärende. Registrera det som ”blockeras av” bara på de byggen som inte går att göra utan svaret, och ta bort deras `ready-for-agent`. Att något kommer sent i spelet är inget skäl. Ägaren startar med ”grilla #N”. Efter svaren: spara beslutet, stäng grillärendet och släpp byggena.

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

Tavlan ska alltid ha minst 20 öppna, oblockerade ärenden med `ready-for-agent` i `backlog`, så att det finns något att ta när en session startar. Färre än 20: ta fram nya ur grillade beslut, inte ur gissningar. Att köra dem i bakgrunden kräver ägarens ja per omgång.

## Ta och släpp

1. Läs etiketter och kommentarer. Avstå vid `upptagen` eller en kommentar som börjar med `🔒 Upptaget`.
2. Lägg till `upptagen`, tilldela dig ärendet och sätt `status: in progress`. Kommentera `🔒 Upptaget: <agent> (<verktyg och session>) har tagit det här ärendet <datum>. Gren: <grennamn>.`
3. Kontrollera genast igen. Första kommentaren gäller även vid delat konto. Ta bort din etikett och avstå om någon hann före.
4. Ange `Blockeras av #N` och registrera beroendet i GitHub. Föreslå ordning utifrån beroendena.
5. Vid avbrott, ta bort `upptagen`, kommentera ”Släppt” och ange var arbetet står. Efter godkända tester och merge, kontrollera att ärendet är stängt med ”Klart i PR #N” och att status och lås är borttagna.

## Grillning av minispel

Varje grillning om ett minispel börjar med kopplingarna, innan första frågan:

1. Länken till de gemensamma reglerna för alla minispel: [minispelsreglerna](../specs/minispel/README.md).
2. Länken till minispelets egen spec: en fil i [docs/specs/minispel/](../specs/minispel/), till exempel [reaktionsfoto](../specs/minispel/reaktionsfoto.md). Finns ingen fil ännu skapas den som idé innan grillningen.
3. Grillärendet står i `Grilla: …` och länkar till specen med en rad: ”Spec: docs/specs/minispel/<fil>.md”.

Svaren skrivs in i minispelets spec innan nästa fråga.

När en grillning ger beslut, i den här ordningen:
1. Uppdatera alla berörda specer. Gammal information som beslutet ersätter tas bort, inte bara läggs till bredvid. Gå igenom alla specer, inte bara den närmaste.
2. Gå igenom alla öppna ärenden som kan beröras, och kommentera eller rätta dem.
3. Skapa nya ärenden för det som beslutet ger, med dubblettkontroll.

Sista steget görs inte förrän 1 och 2 är klara. Specen är den enda källan för vad som är beslutat om det minispelet; grillärendet är bara frågorna.

## Grundkommandon
- Skapa: `gh issue create --title "..." --body "..."`
- Läsa: `gh issue view <nummer> --json number,title,body,labels,comments,assignees`
- Lista: `gh issue list --state open --json number,title,labels,assignees`
- Kommentera: `gh issue comment <nummer> --body "..."`
- Etiketter: `gh issue edit <nummer> --add-label "..."` / `--remove-label "..."`
- Stänga: kommentera ”Klart i PR #N” och stäng sedan ärendet.
