[Gemensamma regler](README.md)

# Rita-gissa (Pictionary)
Status: byggt med bildkort ([#1046](https://github.com/zaida-wiss/tomteland/issues/1046)). Alla 316 ord har bild. Finns bara i Bara minispel (ägaren 2026-12-30, [#1231](https://github.com/zaida-wiss/tomteland/issues/1231)).

Poängen följer [lika många poäng i alla spel](README.md#lika-många-poäng-i-alla-spel-ägaren-2026-12-30-1241-1242) (ägaren 2026-12-30). Äldre uppgifter här om pott, belopp eller summan av omgångarna är ersatta.

## Beslutat
Ägaren 2026-12-27 ([#1046](https://github.com/zaida-wiss/tomteland/issues/1046)):

- Varje ord har en bild ([bildprompterna](RITA_GISSA_BILDPROMPTAR.md)). De andra gissar genom att trycka på bilden.
- Den som ritar ser först ordet med en stor bild under. När klockan går ligger ordet och bilden som miniatyr ovanför ritytan (ägaren 2026-12-28).
- Per teckning ser alla vuxna gissare samma 50 bilder och alla barn samma 25, ur de vuxnas. Bilderna är så olika som möjligt och barnens är lätta motiv (ägaren 2026-12-28, [#1189](https://github.com/zaida-wiss/tomteland/issues/1189); antalet 50 och 25 sedan 2026-12-30, [#1290](https://github.com/zaida-wiss/tomteland/issues/1290), förut 40 och 20).
- Bilderna står tre i bredd, också på 320 px. Bara bildrutnätet skrollar, så att frågan och tiden syns (ägaren 2026-12-28).
- Upp till 10 spelare finns inga lag. Fler än 10 blir två lag och fler än 20 tre. Lagen ritar samtidigt, och TV:n visar alla teckningarna bredvid varandra.

Tolkningar som ägaren inte har bekräftat, efter förebild i [Julcharader](julcharader.md):

- Från två spelare. Minst sex omgångar, och fler när det behövs för att alla ska få rita ([alla får köra](README.md#alla-får-köra-ägaren-2026-12-30-1288)), en ritare per lag och omgång. Upp till sex i laget turas om i fast ordning; fler lottas, så att ingen ritar två gånger före någon annan.
- Varje lag har ett eget ord, slumpas en gång när spelet börjar och gissar bara på sitt eget lags bild. Lagen är så lika stora som möjligt.
- Rätt kort ger [poäng efter tiden](README.md#poäng-på-tid-ägaren-2026-12-30-1218): 80 direkt när klockan går, ett poäng mindre varannan sekund och 20 när tiden är slut ([#1218](https://github.com/zaida-wiss/tomteland/issues/1218), ersätter ordningspoängen). Fel kort låser i 10 sekunder. Turen tar slut när alla anslutna gissare har rätt, eller när tiden är ute.
- Ritaren får hälften av bästa gissarens poäng i den omgången. Efter sista omgången läggs allt ihop och delas på det man hade chansen till, där en teckning man ritar räknas som en halv. Högst 80 ([#1397](https://github.com/zaida-wiss/tomteland/issues/1397), 2027-01-01).
- Nästa omgång börjar 10 sekunder efter att alla lag är klara.

Sedan tidigare beslut:

- Man ritar med fingret på sin egen mobil. Teckningen syns stort på TV:n medan den växer fram (2026-12-23).
- Pennan har tre tjocklekar och femton färger i en rad som skrollas i sidled: svart, rött, orange, gult, ljusgrönt, grönt, ljusblått, blått, lila, rosa, brunt, ljusbrunt, beige, grått och vitt (ägaren 2026-12-28). Man kan ångra senaste strecket och börja om. Svart mellantjock penna är förvald, och varje färg har ett namn för skärmläsare.
- Den som ritar har 10 sekunder att läsa ordet. Därefter går klockan i 2 minuter.
- Ordet får bytas en gång per tur, så länge ingen har gissat rätt.
- Ljudknappen läser upp ordet för den som ritar, med påminnelsen om hörlurar, och varje kort har en egen ljudknapp. Från 2026-12-30 visas kortens knapp bara för den som spelar som barn ([#1194](https://github.com/zaida-wiss/tomteland/issues/1194)).
- TV:n visar ordet, bilden och vilka som gissade rätt när turen är slut.
- Ord: 216 vardagsord och 100 julord ([orden](RITA_GISSA_ORD.md)). Samma ord kommer bara en gång per spel. Finns det bilder till minst 50 ord slumpas bara bland dem.

## Så väljs alternativen (tolkning)
- Ord som liknar varandra i form och färg men går att skilja åt står parvis i `SIMILAR` ([drawingAlike.ts](../../../server/src/drawingAlike.ts)). De vuxna får alltid med det rätta ordets par bland sina kort (ägaren 2026-12-30: ”fler ord som är lite mer lik någon annan i form och färg”, [#1291](https://github.com/zaida-wiss/tomteland/issues/1291)). Barnens lätta motiv är oförändrade.
- Ord som går att förväxla ligger i grupper i [drawingAlike.ts](../../../server/src/drawingAlike.ts). Två ord ur samma grupp hamnar aldrig på samma hand, så ett fel svar kan aldrig vara ”helt rätt”.
- Ordlistan är delad i tolv kategorier (djur, mat, hemmet, fordon, natur, kroppen, kläder, saker och fyra julkategorier). Nästa kort tas ur den kategori som har minst på handen.
- Lätta motiv står i [drawingKinds.ts](../../../server/src/drawingKinds.ts). Barnens alternativ tas därifrån, och ett barn som ritar får ett ord därifrån.

## Streck och anslutning
Strecket syns på TV:n medan man ritar, inte först när fingret lyfts (#732). Klockan pausar när den som ritar tappar anslutningen (#733). Beslut enligt rekommendation, delegerat av ägaren 2026-12-24.

## Så är verktygen byggda
- Det pågående strecket skickas bara till TV:n, ungefär tio gånger i sekunden, och sparas inte. Det har samma gränser som ett färdigt streck (#732).
- När ritaren är frånkopplad står klockan still, och TV:n visar ⏳ och ”Väntar på att ritaren ansluter igen” (#733).
- Ångra och Börja om är symboler bredvid pennan. Borttagna punkter räknas inte mot turens gräns (#507).
- Medan ritaren ritar, och medan gissaren har korten framme, döljs det egna kortet, rundans rubrik, lådorna längst ned och symbolerna uppe till vänster. Korten får minst två tredjedelar av skärmen. Paus och Lämna ligger kvar.

## Öppna frågor
Inga. [Orden](RITA_GISSA_ORD.md) är godkända av ägaren (2026-12-23).

## Storlek och ordet (beslut 2026-12-23)
En teckning får högst 500 punkter per streck och 10 000 per tur. Ritaren ser ordet hela turen. När ritaren avbryter visas ordet för alla. Se [beslutet](../../DECISIONS.md).
