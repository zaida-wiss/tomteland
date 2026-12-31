# Spelordning

Källa: [beslut 2026-12-26](../DECISIONS.md) om varvets ordning (#892) och [beslut 2026-12-30](../DECISIONS.md) om fast minispel per plats (#1231). Spelmotorn i [GAME_ENGINE_SPEC](GAME_ENGINE_SPEC.md) följer den här ordningen.

## Sekvens

Ett spel går alltid i den här ordningen. Platserna 2–10 har [sitt eget minispel](#fast-minispel-per-plats-ägaren-2026-12-30-1231) var.

1. [Anslutningen](NISSAR_SPEC.md#anslutningen-beslut-2026-12-26-892) och portalen.
2. Introduktion. Berättaren hälsar välkommen, ingen presenteras (beslut 2026-12-28, [#1135](https://github.com/zaida-wiss/tomteland/issues/1135)).
3. Would you rather på torget, plats 1. Alltid först, alltid samma.
4. Resultatlistan efter Would you rather, sedan [vad som har hänt](#vad-som-har-hänt-beslut-2026-12-27-946), var sin skärm.
5. [Auktionssalen](MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22), före den första platsen efter torget. Här hålls ingen detektivstuga (#897).
6. Ett varv för varje plats 2–10:
   1. Ny plats: [rummet där 5 nissar presenterar sig](MOBIL_SPEC.md#rummet-på-platsen-beslut-2026-12-26-892).
   2. På platsen aktiverar man [fördelar och uppdrag](MOBIL_SPEC.md#på-platsen-och-efter-minispelet-beslut-2026-12-26-892).
   3. Platsens minispel.
   4. Utfallet och sedan [resultatlistan](minispel/README.md#resultat-och-poäng-beslut-2026-12-24), var för sig: hur det gick, hur uppdragen gick och vilka som klarade sig.
   5. [Detektivstugan](MOBIL_SPEC.md#detektivstugan-beslut-2026-12-26-892): samtal med ledtrådar. Högst 5 minuter, eller tills alla tryckt Klar.
   6. Auktionssalen, utom efter sista platsen. Sedan går man till nästa plats.
7. Final, efter sista platsen. Alltid sist.

Detektivstugan och auktionssalen är egna centrala platser mellan två platser, i den ordningen. De hör varken till platsen man lämnar eller till den man går till, och kommer aldrig mitt i ett minispel (ägaren 2026-12-30, [#1231](https://github.com/zaida-wiss/tomteland/issues/1231)).

Gissningar öppnas efter sjätte minispelet.

## Fast minispel per plats (ägaren 2026-12-30, #1231)

Varje plats har alltid sitt minispel. Ägaren sa ”Ja” till listan ([#1231](https://github.com/zaida-wiss/tomteland/issues/1231)). Ersätter den slumpade ordningen mellan minispelen. Platsernas ordning får fortfarande variera, torget är alltid först.

| Plats | Minispel |
|---|---|
| Torget | [Would you rather](minispel/would-you-rather.md) |
| Gamla biblioteket | [Bokstavsgröten](minispel/bokstavsgroten.md) |
| Skogsstigen | [Säker på det?](minispel/ska-vi-sla-vad.md) |
| Verkstaden | [Sorteringskampen](minispel/sorteringskampen.md) |
| Frusna sjön | [Skridskoloppet](minispel/skridskolopp.md) |
| Kyrkan | [Reaktionsfoto](minispel/reaktionsfoto.md) |
| Bastun | [Gissa tiden](minispel/tvaminuterskanslan.md) |
| Pepparkaksbageriet | [Ballongtävlingen](minispel/ballongtavling.md) |
| Stallet | [Julcharader](minispel/julcharader.md) |
| Julpostkontoret | [Paketet som sprängs](minispel/paketet.md) |

[Rita-gissa](minispel/rita-gissa.md) och [skridskoåkningen med hinder](minispel/skridskoakning.md) finns bara i Bara minispel.

Tolkning, ej bekräftad: frusna sjöns skridskospel är det färdiga Skridskoloppet (rakt fram till mål).

## Vad som har hänt (beslut 2026-12-27, #946)

TV:n visar bara händelsen, till exempel ”Postbudet slår larm! …”, och berättaren läser upp samma text med ett förinspelat klipp per text. Texten står inte också i berättarens ruta. Mobilen har knappen Klar. När alla anslutna har tryckt, eller TV:n går vidare, börjar auktionen. Ingen tidsgräns. Larmet visas och sägs inte igen.

Skärmen visar händelsens bild i helskärm, utan ruta, med texten gul och stor längst ner i bildens mörka del (beslut 2026-12-28, #1122). Bilderna finns per sorts händelse i `web/public/handelser/` (`theft`, `disappearance`, `murder`, `kidnapping`). Mobilen visar samma bild beskuren. Servern skickar bara händelsens sort, som redan framgår av larmet. Vilka som har tryckt Klar syns i spelarlistan, inte som ett antal.

Under auktionen visar TV och mobil bara auktionen: ingen händelsetext, inga ledtrådar, inget minispelsresultat, och berättaren är tyst.

Larmet går sedan att läsa igen överst i spelboken under hela spelet, med mysteriets egen bild och en ljudknapp för samma klipp, för alla och på alla mobiler (beslut 2026-12-28, [#1126](https://github.com/zaida-wiss/tomteland/issues/1126), och 2026-12-31, [#1394](https://github.com/zaida-wiss/tomteland/issues/1394)). På fliken Misstankar visas det inte, så att listan får två tredjedelar av mobilskärmen (tolkning, ej bekräftad, [#1237](https://github.com/zaida-wiss/tomteland/issues/1237)).

## Slutbilden (beslut 2026-12-28, #1136)

När mysteriet är löst fyller händelsens slutbild TV:n. Först står vinnaren längst ner, sedan visas [avslöjandet](MYSTERY_SPEC.md) på glas över bilden. Bilden väljs av händelsens sort, som servern skickar först tillsammans med lösningen. Berättarens slutord kommer först när avslöjandets sista steg syns, så att textrutan aldrig täcker Nästa (rekommenderat i [#1383](https://github.com/zaida-wiss/tomteland/issues/1383), ej bekräftat).

## Regler

- Varje spel tar med de nio platsernas minispel, ett var. Julcharader spelas bara i stallet.
- Loppet och paketet kräver två anslutna. Är de färre får platsen ett annat minispel än julcharader (tolkning, ej bekräftad). Alla nio går med 2–30 spelare.
- Platsernas ordning slumpas vid spelstart och låses på servern, på samma sätt som mysteriet ([MYSTERY_SPEC](MYSTERY_SPEC.md)). Minispelen följer platserna.
- Varvets ordning är alltid densamma.
- Man kommer alltid till auktionssalen, en gång på varje plats (ägaren 2026-12-30, [#1231](https://github.com/zaida-wiss/tomteland/issues/1231)): efter Would you rather och sedan efter varje plats minispel till och med plats 9, aldrig mitt i ett minispel. Alla saker som går att använda säljs varje gång, även Peka ut när julcharaderna är spelade, så att man inte vet i förväg vad som blir bra att ha. Det gäller oavsett vad som köpts tidigare och om någon har råd.
- Före det sjätte minispelet är gissningsikonen grå, efter det gul. Läget visas med form eller text, inte bara färg.
- Final kommer alltid sist. Efter sista platsen hålls ingen auktion.

## En sak i taget (beslut 2026-12-28, #1132)

- Varje minispel, även Would you rather, presenteras först på TV:n, utan nedräkning. Det börjar när alla visat Redo (Starta ändå och TV:ns Sluta vänta på Redo gäller).
- Från presentationen till resultatet visas och hörs inga ledtrådar, anonyma eller köpta samtal, tips om mysteriet eller presentationer av byns invånare. Berättarens spelskämt och speltips får finnas.
- Vyerna kommer en i taget: presentation, minispel, utfall, resultatlista, sedan väntan, auktion och nästa plats.
- Ett nytt talklipp tystar det förra.

## Placeholder

Varje minispel har en platshållare i utvecklingsvyn, med namn och kort ram (beslut enligt rekommendation, delegerat av ägaren 2026-12-26, #843). Platsernas namn står i [gissning och final](GISSNING_FINAL_SPEC.md).

## I koden (#476)

Platsernas ordning lottas när spelet startar, minispelen följer platserna (`PLACE_MINIGAME`) och båda sparas med spelet på servern ([playOrder.ts](../../server/src/playOrder.ts)). Den visas aldrig för TV:n eller mobilerna. Ett minispel läggs till på en rad i `BUILT` så fort det går att spela klart utan utvecklingsvyn: det startar på sin plats, tar slut av sig självt (eller med TV:ns hoppa över) och ger ett resultat. Lag, finslipning och ljud kan komma efteråt. Varje inkoppling är ett eget ärende, #723–#730 (godkänt av ägaren 2026-12-24, #720).

Inkopplade: alla nio platsers spel. Rita-gissa ligger kvar inkopplad för spel som sparades före #1231, men lottas inte längre till någon plats. Säker på det? Fysiskt (#728) är inte byggt och har ingen plats. Det extra minispelet efter en final utan rätt svar är inte heller julcharader, och inte samma som på sista platsen. Auktionen hålls i spelet, med alla fem fördelarna ([Fördelar](FORDELAR_SPEC.md#beslutat-för-alla-fördelar), ägaren 2026-12-30). Utvecklingsläget säljer alla fem (#491). Auktionen efter Would you rather hålls vid ankomsten till plats 2; efter Klar och Nästa, eller direkt när TV:n hoppar över, börjar väntan före minispelet, och larmet hörs först då (#897). Webbläsartesterna spelar julcharader på alla platser (TV:n ber om det när den ansluter), så att de går likadant varje gång; inkopplingarna testas mot spelmotorn.

Platsernas ordning (nio platser utan torget, [#1116](https://github.com/zaida-wiss/tomteland/issues/1116)) lottas skilt från lösningen och låses på servern. Vyn visar bara den aktuella platsen, och bakgrunden följer den ([scenes.ts](../../web/src/scenes.ts)).

## Två lägen efter portalen (beslut 2026-12-25, #816)
- Efter portalen, när alla har skannat koden eller kommit in utan PIN, väljer den som styr TV:n ett av två lägen. Valet låses för kvällen.
- **A, långt spel:** minispelen blandas i ett mysterium, som i dag.
- **B, bara minispel:** korta rundor utan mysterium.
- I läge B räknas tomtepengar från minispelen separat och inte in i mysteriet.
- Spelas bara enstaka minispel räknas poäng och pott bara inom det minispelet. Turordningen inom minispelet lottas som vanligt (beslut enligt rekommendation, delegerat av ägaren 2026-12-26).
- Efter varje runda kommer man tillbaka till menyn, där den som styr TV:n väljer nästa minispel (ägaren 2026-12-25).

### Skärmarna (beslut 2026-12-27, #816)

1. I lobbyn har TV:n två stora knappar, **Hela spelet** och **Bara minispel**, i stället för Starta spelet. Hela spelet visar först [valet av mysterium](MYSTERY_SPEC.md#välj-mysterium-ägaren-2026-12-30-1277). Valet låses för kvällen: efter Börja om spelet finns bara det valda kvar. Avsluta spelet låser upp.
2. **Bara minispel** visar en meny med en ruta för varje byggt minispel, med symbol och namn. Ett spel som kräver fler spelare än som är med går inte att välja, och rutan säger hur många som behövs (Rita-gissa: 4).
3. Ett valt spel börjar med Snart minispel och Redo, även Would you rather (beslut 2026-12-28, #1132). Därefter spelet, utfallet, [resultatlistan](minispel/README.md#resultat-och-poäng-beslut-2026-12-24) och menyn igen. Vissa spel spelas ett varv till före menyn, så att [alla får köra](minispel/README.md#alla-får-köra-ägaren-2026-12-30-1288) (#1288).
4. Poängen börjar om i varje minispel, på 100 tomtepengar var, så att det går att satsa direkt (ägaren 2026-12-27, [#1021](https://github.com/zaida-wiss/tomteland/issues/1021)). Startpengarna räknas inte som intjänade. Hela spelet har inga startpengar. Inget mysterium, inga ledtrådar, ingen auktion och inga nissesamtal, och därför varken spelbok eller gissningar.

Tolkningar: fel val ångras med en diskret bakåtsymbol på TV:n så länge spelet inte har börjat. Mobilen visar bara att nästa spel väljs på TV:n. Berättaren förklarar bara julcharader, eftersom det förinspelade klippet beskriver charader. I hela spelet säger berättaren före övriga minispel ett klipp som inte nämner något spel (#968).

### Röstning om nästa minispel (beslut 2026-12-28, [#1090](https://github.com/zaida-wiss/tomteland/issues/1090), inte byggt)

I Bara minispel röstar spelarna i sina telefoner om nästa minispel, och det med flest röster startar. Vad som händer vid lika är inte beslutat.

## Öppet

- Vilka som presenterar sig när, se [rummet på platsen](MOBIL_SPEC.md#rummet-på-platsen-beslut-2026-12-26-892).
- Första fel efter sista minispelet, och utslagsminispel vid lika saldo (se GAME_ENGINE_SPEC).
