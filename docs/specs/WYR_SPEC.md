# Would you rather (WYR): specifikation

Status 2026-12-20. Samlar ägarens beslut (se `docs/DECISIONS.md`, posterna 2026-12-20) och skiljer **byggt** från **inte byggt** och **öppet**. **Frågebanken (40 frågor: 32 beslutade i `docs/specs/WYR_QUESTIONS.md`, variant E tillkommer)**. Bakgrund och förslag: `docs/specs/WYR_QUESTION_BANK_DRAFT.md`. Uppföljning: ärende #158.

## Syfte
Ta reda på spelarnas personlighet så bredd som möjligt på åtta frågor, för att kunna bygga bra lag och mäta det. Frågorna ska också fungera som ett socialt moment: man ser vem man väntar på och gissar var en annan nisse står.

## Beslutat (ägaren)
1. **Åtta frågor**, före första minispelet, så bred personlighetsprofil som möjligt.
2. **Fem svarsrutor**, en per Big Five-drag: Öppenhet, Plikttrogenhet, Extraversion, Vänlighet, Lugn. Varje val ger ett poäng åt rutans drag. Poängen är internt och syns aldrig för spelarna.
3. **Alla måste vara klara** före nästa fråga. En frånkopplad spelare stoppar inte de andra. Spelas från 2 spelare.
4. **TV-panelen** (spelarraden) visar vem som svarat och vem man väntar på (✓/⌛), aldrig vad någon valde.
5. **Alternativens rutor slumpas** på varje telefon och fråga. Symbolen följer alternativet. TV:n visar fast ordning.
6. **Layout på telefonen:** två kolumner, fem svar i rader om 2, 2 och 1, och en **tom sjätte ruta** där nissarna ska placeras ut.
7. **Barn ska kunna förstå frågorna**, och röstuppläsningen (punkt 8) tar hand om dem som inte kan läsa. Därför inget strikt ordtak: ett svar är ungefär **en mening**, hellre roligt än kort. 
8. **Uppläsning** (korta inspelade klipp, ett per fråga och ett per svar, på varje telefon i telefonens egen visningsordning): en knapp spelar upp frågan och **alla alternativ**; texten **lyser på det som läses upp**. Alltid **vänster till höger och sedan neråt** i den ordning rutorna visas, oavsett blandning. Barnen kan lyssna hur många gånger de vill.
9. **Frågebank om 40 frågor** (ägaren 2026-12-20, ändrar 32 till 40): åtta frågetyper (grupper) med **fem varianter** var (A–E), fem svar per fråga; **en variant per grupp dras** per spel, alltså åtta frågor. Alla fem svar i en fråga testar ett drag var. (Texterna i `WYR_QUESTIONS.md` är beslutade för varianterna A–D; variant E skrivs och läggs in när frågedokumentet är klart.) Varje frågetyp mäter en viss sak. 
10. **Ett telefonsamtal per plats**, alla samtidigt, med tid att utbyta information efteråt.
11. **Senare platser** får en annan frågetyp om misstankar: placera ut en spelare som har med misstankar att göra, ungefär som i Förrädarna.
12. **Bildstöd:** varje svarsalternativ har en **symbol som passar texten**, så att barn får bildstöd. Det är **inte en emoji** utan en **riktig, genererad bild som läggs in i spelet** (en bildfil per svar, alltså 200 bilder för 40 frågor med fem svar). Bilderna **väljs i designarbetet** enligt `docs/design/DESIGN_SYSTEM.md` (symboler gissas inte) och är inte valda än. Dagens former (▲ ● ■ ◆ ★) är tillfälliga platshållare som följer rutan, inte svaret.
13. **Misstankar** i spelboken: grad 0–5, start 3 (se DECISIONS).

## Byggt (PR #157)
Åtta tillfälliga frågor med fem svar; val och gissning om en slumpad, unik nissekompis; avslöjande på TV:n med träffar; alla måste trycka "Nästa fråga"; panelstatus; "hoppa över" på TV:n; fem symbolrutor (▲ ● ■ ◆ ★); slumpade rutor på telefonen; tom sjätte ruta (bara reserverad); poäng per drag i motorn (`traits`); från 2 spelare.

## Inte byggt
- De beslutade frågorna (variant A–D, 32 st; variant E tillkommer, totalt 40) är inte inlagda i koden: koden har åtta tillfälliga frågor. Dragningen av en variant per grupp är inte byggd.
- Symboler som passar varje svar (designarbete, inte valda).
- Hur poängen används: lagbygge, roller, skydd för den som uppträder. Förslag: räkna per drag (0–8) och blanda lag efter skillnad. **Kräver bekräftelse.**
- Uppläsning: knapp, markering av texten som läses, ordning enligt punkt 8.
- Utplacering av nissar i sjätte rutan (dra och släpp?).
- Misstankefrågorna på senare platser.
- Telefonsamtal per plats.
- Tomtepengar (50 till båda vid träff), köp av nackdelar.

## Öppet (måste avgöras)
- Vad den sjätte rutan gör: dras nissen dit eller därifrån, ersätter det tryckknapparna? (Tidigare beslut: tryckknappar tills ägaren väljer annat.)
- Uppläsning: vems röst och hur klippen spelas in (240 korta klipp: 40 frågor och 200 svar). Beslutat: korta inspelade klipp, ett per fråga och ett per svar, som spelas upp **på telefonen i den ordning rutorna visas där** (punkt 8). TV:n kan läsa frågan.
- Barnens ålder.
- Taket "upp till 30" spelare (spelstart tillåter 2–4 i MVP; TV-panelen är inte provad över 4).
- **Big Five-kopplingen är inte validerad:** frågorna är egna, inte ur ett prövat test, och tvingat val ger relativa poäng. Behandla poängen som en spelprofil, inte som en mätning, tills den har validerats.

## Förslag till vertikala ärenden (ej skapade)
1. Lägg in de 40 frågorna (`WYR_QUESTIONS.md`, när variant E är klar) i motorn och dra en variant per grupp. Blockeras av att variant E är skriven.
2. Genererade bilder som bildstöd för varje svar, valda i designarbetet. Blockeras av #1:s texter.
3. Uppläsning av frågan och alternativen med markering, vänster–höger–neråt. Blockeras av valet klipp eller syntes.
4. Lagbygge från poängen. Blockeras av bekräftelse av regeln och av #1.
5. Utplacering av nissar i sjätte rutan. Blockeras av grillning.
6. Misstankefrågor på senare platser. Blockeras av grillning.
7. Telefonsamtal per plats. Blockeras av grillning.
8. Tomtepengar och köp efter WYR (hör ihop med beslutet om 50 tomtepengar).
