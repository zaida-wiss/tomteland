# Uppläsning: vilka vyer som går att få upplästa

Källa: [beslut 2026-12-23 om att all text ska gå att lyssna på](../DECISIONS.md) (ärende #604) och [beslut 2026-12-24 om att listan görs först](../DECISIONS.md) (ärende #735). Rösten är densamma som i minispelen.

Det här är en inventering, inte ett beslut om hur uppläsningen ska se ut. Ljudknappen och dess placering följer [designsystemet](../design/DESIGN_SYSTEM.md).

## Så kontrollerades det

Varje vykomponent i `web/src` har letats efter användning av `ReadAloud`, `WyrReadAloudButton` eller uppläsningsknapp. Det är en kodsökning, inte en test i webbläsare. Mobil- och TV-delen är ännu inte kontrollerad per fil.

## Komponenter

| Komponent | Vad den visar | Uppläsning finns | Ärende som löser det som saknas |
|---|---|---|---|
| Wyr | Would you rather | Ja | - |
| Charades | Julcharader, även bildkorten (#928, på korten bara för barn, #1194) | Ja | - |
| Ballongtavling | Ballongtävlingen | Ja | - |
| Sorteringskampen | Sorteringskampen | Ja | - |
| Uppdrag | Hemliga uppdrag | Ja | - |
| AnonymousCall | Anonyma samtal | Ja | - |
| Auktion | Auktionssalen | Nej | #604 (ingen egen uppläsning ännu) |
| Avslojande | Avslöjandet | Delvis: förklaringen (#1390) | #604 (resten) |
| Bokstavsgroten | Bokstavsgröten, instruktionen (aldrig orden) | Ja | - |
| BoughtCall | Köpta samtal | Ja | - |
| CharadeResult | Julcharader: de som gissat rätt | Nej | #604 |
| Drawing | Rita-gissa, ordet och orden i protesten | Ja | - |
| ElfPicker | Välj nisse | Nej | #604 |
| Fordelar | Fördelar | Nej | #604 |
| GissaTiden | Gissa tiden | Ja | - |
| Gissning | Gissningen | Nej | #604 |
| GissningsRegler | Gissningens regler | Nej | #604 |
| GissningsVal | Gissningens val | Nej | #604 |
| Misstankslista | Misstänkta | Nej | #604 |
| NameStep | Namn | Nej | #604 |
| Narrator | Berättaren | Nej | #604 |
| Preparation | Förberedelse | Nej | #604 |
| Reaktionsfoto | Reaktionsfoto, frasen på TV:n och i mobilen, och frågan under röstningen | Ja | - |
| Resultat | Resultat | Nej | #604 |
| SakerPaDet | Säker på det?, utmaningen och satsningsfrågan | Ja | - |
| Slutgissning | Slutgissning | Nej | #604 |
| Spelbok | Spelboken | Nej | #604 |
| Valslista | Valslistan | Nej | #604 |
| Wait | Väntar | Nej | #604 |

## Kvar i minispelen (#929)

TV:n läser av sig själv i Would you rather (frågan), Gissa tiden, Sorteringskampen, Ballongtävlingen, Säker på det? och Reaktionsfoto (#1407). Resten: [#1410](https://github.com/zaida-wiss/tomteland/issues/1410).

Saknar ljud: röstfrågan i Säker på det? på mobilen, satsningarnas tabell, väntevyer ("Titta på TV:n"), resultat, poäng och spelarnas namn.

## Öppet

- Det fanns inga ärenden per vy i tabellen. #604 är paraply för alla "Nej"-raderna. Om varje vy ska ha ett eget ärende krävs ägarens beslut först, eftersom det blir ett tjugotal nya ärenden.
- Mobil- och TV-skärm är inte uppdelade per komponent i tabellen. Det görs när respektive vy kontrolleras i webbläsare.
