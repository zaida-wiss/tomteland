# Tomteland – arbetssätt

Codex samordnar arbetet. Svara kort på svenska för mobil och röst. Ställ en fråga i taget med rekommenderat svar. Rapportera resultat, återstående arbete och beslut som behövs. Håll privata uppgifter, nycklar och lösningar utanför det offentliga repot. Mysteriets sanning låses vid start och stannar på servern.

## Läs först

- [Spelregler](GAME_SPEC.md), [ordlista](GLOSSARY.md), [beslut](docs/DECISIONS.md) och [berörda specifikationer](docs/specs/). Börja i spelreglernas tabell ”Var står vad” och läs bara den gren uppgiften gäller. Senaste uttryckliga godkännande gäller. Skilj förslag från beslut.
- Dokumentationen är ett träd: det alla behöver ligger högst och kort, detaljer längre ner. Skriv varje regel på ett ställe och länka dit. Varje minispel har en egen fil i `docs/specs/minispel/`.
- Följ [Matt Pococks arbetsflöde](docs/agents/skills.md) och [domänguiden](docs/agents/domain.md). Kontrollera kompatibilitet före installation. Övriga agentfiler pekar hit utan egna regler.
- För nya funktioner, grilla först. Dokumentera godkända beslut, uppdatera specifikationen och skapa små verifierbara ärenden utan dubbletter. Gissa inte vid konflikter. Lyft viktiga designval, kostnader, behörigheter och blockerare.

## Spara det ägaren säger

Gäller alla AI-modeller. Chatten sparas inte i projektet, så skriv in innan sessionen går vidare:

- Varje nytt önskemål blir ett eget ärende och en rad i [kommande saker](docs/KOMMANDE.md). Sök först efter dubbletter och följ [ärendehanteringen](docs/agents/issue-tracker.md).
- Varje godkänt beslut skrivs in i [beslut](docs/DECISIONS.md) och berörd specifikation.
- Säg till ägaren vad som sparades och var.

## Spara tokens och guida ägaren

Gäller alla AI-modeller. Ägaren vill lära sig arbetsgången, så visa den medan ni jobbar:

1. **Ett ärende per session.** Säg var ni är (önskemål → grilla → ärende → test och kod → PR → klart) och vad nästa steg är.
2. **Läs smalt.** Sök först, läs bara de delar uppgiften gäller och filtrera långa utskrifter.
3. **Billigaste vägen.** En sak du kan göra själv med några anrop delegeras inte. Räcker en mindre modell till nästa steg, säg det.
4. **Byt session vid klart.** Spara först (se ovan) och föreslå sedan en ny session, med en mening ägaren kan klistra in för att fortsätta.
5. **Säg till när något kostar i onödan**, i en mening med det billigare sättet. Ägaren väljer.

## Lösa trådar

Ägaren får ofta nya idéer mitt i något annat. Gäller grillning och alla andra samtal:

1. Samla i [lösa trådar](docs/LOSA_TRADAR.md) det som inte hör till den pågående frågan, och det som påbörjats men avbrutits. Börja inte bygga det.
2. Under en grillning: läs igenom det samlade innan nästa fråga, säg kort om något ändrar frågan och ställ den igen.
3. När ägaren vill: bena ut trådarna, en i taget. Varje tråd blir ett ärende (se ovan), ett beslut eller stryks.

## Lovable-filerna

Filerna till Lovable-projektet finns bara på den långlivade grenen `lovable`. Merga den aldrig och radera den aldrig. När ägaren ber om en uppdatering av Lovable-filerna, följ `docs/lovable/README.md` på den grenen. Uppdatera dem inte annars.

## Ta ett ärende först

Följ [ärendehanteringen](docs/agents/issue-tracker.md) före kodändringar och håll [tavlans status](docs/PROJECT_BOARD.md) aktuell. Välj lediga, oblockerade ärenden inom godkänd plan. Använd specialiserade underagenter när arbetet är brett eller går att köra parallellt och miljön stöder det. Verifiera kapaciteten, isolera parallellt arbete i egna grenar eller arbetskataloger och samordna gränssnitt.

## Implementera och granska

1. Dokumentera publikt gränssnitt och testets omfattning. Förankra nya testgränser.
2. För varje nytt beteende, skriv ett test från kraven. Verifiera att det fallerar av rätt skäl. Skriv minsta kod som gör det grönt. Skriv aldrig test och implementation parallellt för samma beteende.
3. Försvaga eller hoppa aldrig över tester. Bara en förväntning som uttryckligen ersatts av ett godkänt beslut får ändras. Behåll minst samma täckning.
4. Refaktorera med gröna tester. Granska mot krav och standarder. Kör hela sviten före merge till `dev` och redovisa vad som kördes och vad som saknades.
5. Vid synliga ändringar, läs [designsystemet](docs/design/DESIGN_SYSTEM.md), kryssa [checklistan](docs/design/CHECKLIST.md) i PR och kör tillgänglighets- och TV-ramstester. Avvikelser kräver först beslut och uppdaterad spec.

## Leverera

- Varje ny gren utgår från `stage`, inte från standardgrenen `dev`.
- Flytta `stage` vidare till `dev` först när ägaren ber om det.
- Egen gren → `stage` → `dev` → `main`. Till `stage` ska det gå fort: lint, bygge och enhetstester, plus lokalt bara de webbläsartester som ändringen berör. Hela e2e körs till `dev` och `main`, enligt [Verify](.github/workflows/verify.yml). Merga självständigt först när obligatoriska kontroller passerat. Provspel på mobil sker i dev.
- Samla en hel funktion eller märkbar förbättring före merge till `dev`. Se [drift](docs/DRIFT.md).
- Kontrollera efter merge till `stage` eller `dev` att arbetsgrenen raderats lokalt och på GitHub. Radera kvarvarande mergade arbetsgrenar eller rapportera hinder. Skydda alltid `main`, `dev`, `stage` och `lovable`.
