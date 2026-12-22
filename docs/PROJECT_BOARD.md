# Projekttavlan Tomteland

Tavlan ligger på ägarens GitHub-konto. Ärendets status hålls som etikett i repot, och kortet följer etiketten. Se [hur du tar ett ärende](agents/issue-tracker.md).

## Kolumner (i ordning)
| Kolumn | Betyder | Etikett i repot |
|---|---|---|
| blockers | väntar på beslut, svar eller ett annat ärende | `status: blockers` |
| backlog | inte påbörjat eller inte redo | `status: backlog` |
| in progress | en agent arbetar på det (tilldelat, `upptagen`) | `status: in progress` |
| PR | öppen pull request, CI körs | `status: PR` |
| fail | bara en PR där CI har fallerat (aldrig en vanlig bugg) | `status: fail` |
| done | testerna har passerat och uppgiften är mergad | ärendet är stängt |

Ordningen i varje kolumn är prioordningen: det som bör tas först ligger högst.

Måste något provas på en riktig enhet får ärendet etiketten `testa på enhet`. Ett fel får etiketten `bug`.

## Buggar och saker att fixa
Ett känt fel eller något som ska rättas är inte `fail`. Det ligger i `backlog` (`status: backlog`) och märks med etiketten `bug`. Först när en PR för rättningen har fallerande CI hamnar ärendet i `fail`, och när CI är grön går det tillbaka till `PR`. Buggar utan fallerande CI blockerar inte kolumnen `fail`.

## När CI fallerar
1. Bara sessionen som äger PR:en rättar den, och innan den tar något nytt.
2. Läs felloggen först och rätta orsaken. Testet försvagas eller hoppas aldrig över.
3. Efter två misslyckade försök flyttas ärendet till `blockers`, med en kort förklaring till ägaren.

Kolumnen fail ska stämma med verkligheten. Ligger ett kort där utan att dess PR har fallerande CI, kör `node scripts/tavla.mjs`.

## Automatiska etiketter i repot
`.github/workflows/status-labels.yml` håller statusetiketten i takt med verkligheten (ett ärende får en statusetikett åt gången):
- Nytt eller återöppnat ärende → `status: backlog`.
- Stängt ärende → alla statusetiketter och `upptagen` tas bort (done).
- PR mergad till `stage` (eller `dev`/`main`) som skriver `Closes #N` (eller `Klart #N`) i titel eller beskrivning → ärendet stängs med kommentaren ”Klart i PR #N” och blir done. Nämner PR:en bara `#N` utan det ordet (en del av ett större ärende) stängs det inte.
- Grenen raderas på GitHub när PR:en mergats (inte `main`, `dev`, `stage` eller grenar från forkar).
- Öppen PR som arbetar med ärendet (gren `feature/N-...`, eller `Closes/Fixes/Klart/Delar av #N` i titel eller beskrivning) → `status: PR`. Vanliga omnämnanden som ”Blockeras av #N” räknas inte.
- PR mergad eller stängd utan att slutföra ärendet (`Delar av #N`) → tillbaka till `status: in progress`.
- Verify-körning på PR:en fallerar → `status: fail`; grön → tillbaka till `status: PR`.
Att flytta in ett ärende i `in progress` eller `blockers` gör agenten genom att byta etikett.

## Automatisk flytt av kort
Jobbet `tavla` kör [skriptet](../scripts/tavla.mjs) efter varje ändring. Det behöver hemligheten `TAVLA_TOKEN`, som ägaren lägger in en gång:
1. GitHub → Settings → Developer settings → Personal access tokens (classic): skapa en token med bara behörigheten `project` (repot är offentligt).
2. Repot → Settings → Secrets and variables → Actions: spara den som `TAVLA_TOKEN`.

Utan hemligheten, eller för att rätta för hand: `node scripts/tavla.mjs`. Ärendehändelser och CI-resultat använder arbetsflödet på `dev`, så de flyttar kort först när ändringen nått dit.

## Beroenden
Satta i GitHub (”blockeras av”) och visas på varje ärende.

| Ärende | Blockeras av |
|---|---|
| #5 CI-automation | #1 tavlan |
| #6 Orkestrering | #1, #5 |
| #18 Bybosamtal | #11 berättelsepaket, #12 anteckningsbok |
| #19 Komplett MVP | #11, #12, #13, #15, #16, #17, #18 |
| #123 Gissning 2/8 (rätt tidig gissning vinner) | #122 |
| #124 Gissning 3/8 (andra försöket) | #122 |
| #125 Gissning 4/8 (förseglad slutgissning) | #122, #124 |
| #126 Gissning 5/8 (vinnare i finalen) | #123, #125 |
| #127 Gissning 6/8 (utslagsminispel) | #126 |
| #128 Gissning 7/8 (finalens avslöjande) | #126 |
| #129 Gissning 8/8 (regler i förväg) | #122 |
| #141 Rensa mergade grenar | #140 |
| #143 dev och main glider isär från stage | #140 |
| #144 Uppdatera GAME_SPEC.md och specar | #140 |
| #138 Fingerstyrning utan reglage | #140 |
| #139 Skärmen tänd från QR-anslutningen | #140 |

## Rekommenderad ordning
0. Grenar och beslut (2026-12-20): #140 (merga PR #137 till `stage`) först. Därefter #141, #143 och #144, samt #138 och #139. #142 (fem bildgrenar) är fristående och kräver ägarens beslut.
1. ~~#90 Frånvarande nisse stoppar spelet~~ (klart, stängt).
2. Design: #82 (symboler) för sig, och #200 (utseendet, inklusive det som återstod i #81, #83, #84, #176 och #177) efter grillning.
3. #1 (ägaren: tavlans regler) → #5 → #6.
4. Spelinnehåll som inte hänger ihop och kan tas parallellt: #11, #12, #13, #16, #17, #15.
5. #18 när #11 och #12 är klara.
6. #19 sist.
7. Vilar hos ägaren: #4 (riktiga enheter), #52 (lyssna på rösten), #56 (bekräfta bildfrågan), #85 (målade tillgångar).

## Would you rather

Läs [spelreglerna #154](specs/minispel/would-you-rather.md), [frågebanken](specs/WYR_QUESTIONS.md) och [bildplanen #159](specs/WYR_BILDPLAN.md) i den ordningen. #173 kan använda platshållare medan #169 väntar på bildvalet. #184 gäller belöningen per träff.
