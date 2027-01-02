# Would you rather (WYR): specifikation

Status 2026-12-20. Samlar ägarens beslut (se `docs/DECISIONS.md`, posterna 2026-12-20) och skiljer **byggt** från **inte byggt** och **öppet**. **Frågebanken (40 frågor) är beslutad:** `docs/specs/WYR_QUESTIONS.md`. Bakgrund och förslag: `docs/specs/WYR_QUESTION_BANK_DRAFT.md`. Uppföljning: ärende #158.

Poängen följer [lika många poäng i alla spel](README.md#lika-många-poäng-i-alla-spel-ägaren-2026-12-30-1241-1242) (ägaren 2026-12-30). Äldre uppgifter här om pott, belopp eller summan av omgångarna är ersatta.

## Syfte
Åtta frågor ger en spelprofil som hjälper till att sätta ihop lag. Frågorna ska också fungera som ett socialt moment: man ser vem man väntar på och gissar var en annan nisse står.

## Beslutat (ägaren)
1. **Åtta frågor på torget i byn.** Would you rather är det första av tio minispel. Sedan följer auktionen där spelarna kan använda sina intjänade tomtepengar. De nio övriga platserna besöks i slumpad ordning.
2. **Fem svarsrutor**, en per Big Five-drag: Öppenhet, Plikttrogenhet, Extraversion, Vänlighet, Lugn. Varje val ger ett poäng åt rutans drag. Poängen är interna och syns aldrig för spelarna.
3. **Alla måste vara klara** före nästa fråga. En frånkopplad spelare stoppar inte de andra. Spelas från 2 spelare.
4. **TV-panelen** (spelarraden) visar vem som svarat och vem man väntar på (✓/⌛), aldrig vad någon valde.
5. **Alternativens rutor slumpas** på varje telefon och fråga. Symbolen följer alternativet. TV:n visar fast ordning.
6. **Mobilspelplan.** Bara frågan står överst. Under finns fem svar och en svart startplats för nissarna på en skärm. I startplatsen står instruktionen, ”Placera din nisse” och sedan ”Placera din nissekompis” med namnet, centrerad ovanför den centrerade nissen. Instruktionen är gul och fet, och frågan är ljus medan man väljer. Instruktionen och svarstexterna har luft ned och in i sina rutor (beslut 2026-12-24, #747). Svarets symbol står framför svarstexten, inte där nissen placeras. Se #173 nedan.
7. **Barn ska kunna förstå frågorna**, och röstuppläsningen (punkt 8) tar hand om dem som inte kan läsa. Därför inget strikt ordtak: ett svar är ungefär **en mening**, hellre roligt än kort. 
8. **Uppläsning** (korta inspelade klipp, ett per fråga och ett per svar, på varje telefon i telefonens egen visningsordning): en knapp spelar upp frågan och **alla alternativ**; texten **lyser på det som läses upp**. Alltid **vänster till höger och sedan neråt** i den ordning rutorna visas, oavsett blandning. Barnen kan lyssna hur många gånger de vill.
9. **Frågebank om 40 frågor** (ägaren 2026-12-20, ändrar 32 till 40): åtta frågetyper (grupper) med **fem varianter** var (A–E), fem svar per fråga; **en variant per grupp dras** per spel, alltså åtta frågor. Alla fem svar i en fråga testar ett drag var. Texterna står i `WYR_QUESTIONS.md`. Varje frågetyp mäter en viss sak. 
10. **Senare platser** får en annan frågetyp om misstankar: placera ut en spelare som har med misstankar att göra, ungefär som i Förrädarna.
11. **Bildstöd:** varje svarsalternativ har en **symbol som passar texten**, så att barn får bildstöd. Det är **inte en emoji** utan en **riktig, genererad bild som läggs in i spelet** (en bildfil per svar, alltså 200 bilder för 40 frågor med fem svar). Bilderna **väljs i designarbetet** enligt `docs/design/DESIGN_SYSTEM.md` (symboler gissas inte). Alla 40 frågorna (1A–8E) har sina bilder (beslut 2026-12-27, #919, #927, #933 och #939), ovanför svarstexten på TV och mobil. Formerna (▲ ● ■ ◆ ★) står kvar framför texten och följer svaret.
12. **Misstankar** i spelboken: grad 0–5, start 3 (se DECISIONS).

## Från svar till lag och roller

Alla väljer samtidigt och i hemlighet. Varje spelare placerar sin egen nisse och gissar var en slumpad nissekompis står. Ingen får sig själv och varje nisse blir gissad av exakt en annan spelare. Vid två spelare gissar de alltså på varandra. Vid tre eller fler får man en ny nissekompis varje fråga: alla andra en gång innan någon kommer igen, aldrig samma två frågor i rad (ägaren 2026-12-27, #934). Lämnar en spelare mitt i spelet undviks förra kompisen så långt det går; med tre kvar går det inte alltid för alla. Först när de deltagande spelarna svarat visas placeringar och träffar på TV:n. Det egna svaret ger profilpoäng även om gissningen är fel.

- Varje gång man spelar ska minst en fråga handla om att stå i centrum med allas blickar på sig (beslut 2026-12-23, #240). Det uppfylls av grupp 1 i [frågebanken](../WYR_QUESTIONS.md), eftersom en fråga ur varje grupp alltid dras. Ingen extra fråga läggs till.
- Bara Extraversion används ur profilen, för att skydda den som absolut inte vill uppträda, enligt [julcharader](julcharader.md#antal-charader-och-vem-som-visar) (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #164.
- Peka ut kan köpas för uppgifter som kräver socialt mod, och den utpekade kan passa vidare med Friköp ([auktionens utbud](../MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22)).

Källor i [beslutsloggen](../../DECISIONS.md) den 20 december 2026 är »Fast startplats återställd och granskningsprincip«, »Första minispelet är Would you rather«, »Would you rather: vad svaren ska användas till« och »Beslut: den utpekade kan pekas ut och passa vidare«. Den återställda startplatsen ersätter den äldre beskrivningen av frågorna före första minispelet. Fem svar och banken med 40 frågor ersätter tidigare omfattningar.

## Byggt vid #158 och #165
Åtta frågor med fem svar dras ur banken på 40, en per grupp. Alla får samma slumpade frågeordning även efter återanslutning. Vid omstart i samma rum undviks föregående varianter. I övrigt gäller val och gissning om en slumpad, unik nissekompis; avslöjande på TV:n med träffar; alla måste trycka "Redo" (ägaren 2026-12-28, #1075); panelstatus; "hoppa över" på TV:n; fem symbolrutor (▲ ● ■ ◆ ★); slumpade rutor på telefonen; tom sjätte ruta (bara reserverad); poäng per drag i motorn (`traits`); från 2 spelare. Uppläsning (#168): en knapp i marginalen till vänster om frågan, under Spelboken, läser frågan och svaren i rutornas ordning på telefonen, markerar det som läses, går att trycka om och avbryts när frågan byts. 240 förinspelade klipp i `web/public/audio/wyr-*`.

## Återstod efter #165
- Symboler som passar varje svar (designarbete, inte valda).
- En gemensam spelplan med dra och släpp (#173).
- Misstankefrågorna på senare platser.
- Telefonsamtal per plats.
- Tomtepengar (se [Förklaring på TV:n](#förklaring-på-tvn)), köp av nackdelar.

## Öppet (måste avgöras)
- Uppläsning (inte längre öppet): nissrösten från Julcharader, skapad i förväg med röstskriptet (beslut 2026-12-23). 240 korta klipp: 40 frågor och 200 svar. Beslutat: korta inspelade klipp, ett per fråga och ett per svar, som spelas upp **på telefonen i den ordning rutorna visas där** (punkt 8). TV:n läser frågan av sig själv (#1407).
- Eventuella variationer mellan mysterier utöver den beslutade dragningen ur samma bank, speltid och eventuell tidsgräns.
- Barnens ålder.
- Taket "upp till 30" spelare (koden tillåter 2–30 sedan #234; TV-panelen är inte provad över 4 än, se #435).
- **Big Five-kopplingen är inte validerad:** frågorna är egna, inte ur ett prövat test, och tvingat val ger relativa poäng. Behandla poängen som en spelprofil, inte som en mätning, tills den har validerats.

## Ärenden och återstående förslag
1. Frågebank och dragning #165.
2. [Bildplanering #159](../WYR_BILDPLAN.md) och bildstöd #169.
3. Uppläsning #168 är byggd (klippen är skapade med röstskriptet).
4. Bara Extraversion används ur profilen, enligt [julcharader](julcharader.md#antal-charader-och-vem-som-visar) (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #164.
5. Beslutad mobilspelplan med dra och släpp #173.
6. Misstankefrågor på senare platser. Blockeras av grillning.
7. Telefonsamtal per plats. Blockeras av grillning.
8. Belöning per träff #184 och efterföljande köp.

## Mobilspelplan #173
Två separata listor tvingar spelaren att skrolla och gör det svårt att se vilken nisse som ska flyttas.

### Beslutad mobilspelplan
1. Som spelare ser jag frågan en gång och alla fem svar samtidigt på en mobilskärm. Två kolumner ger raderna 2, 2 och 1 plus startplatsen. Samma ordning gäller för båda placeringarna.
2. Nissen visas som hel figur, två tredjedelar så hög som en svarsruta, och börjar i den svarta sjätte rutan nere till höger. Den är en startplats, aldrig ett svar. Markera aktiv nisse även med form eller kontur.
3. Jag drar först min egen nisse till ett svar. Innan dess syns varken kompisens nisse eller instruktionen om den (beslut 2026-12-22, #380). Om jag släpper utanför ett svar ändras inget.
4. Sedan kommer kompisens nisse fram på startplatsen med sin instruktion. Jag drar kompisens nisse till det svar jag tror att kompisen valde. Båda nissarna får stå på samma svar och ska då synas samtidigt. Så snart min egen nisse har placerats första gången får jag flytta valfri nisse fritt hur många gånger som helst fram till Klar. Den andra står kvar.
5. Jag kan rätta placeringarna innan jag trycker på Klar. Klar aktiveras först när båda är placerade. Vid nästa fråga står båda åter på startplatsen och min nisse är aktiv.
6. Jag kan även välja med tryck eller tangentbord på samma spelplan med samma låsning. Inga extra listor eller obligatoriska hjälpskärmar.
7. Varje svar visar motivet ovanför den fullständiga svenska svarstexten. Kvadratiska källbilder fyller bildytan ända ut i kanterna utan vita fält. Svarsrutorna kan vara rektangulära för att rymma text. Spelet sätter texten separat. Bild, text och svar hör ihop även vid blandning.

## Verifiering
Utöka e2e/wyr.spec.ts med två mobiler och TV. Kontrollera fem synliga svar utan skroll i normal textstorlek, även med långa svar, pekstyrning, låst kompis, släpp utanför, samma svar, omplacering, Klar, hemliga val och ny fråga. Behåll fungerande förstoring och tillgängliga namn. Prova även tangentbord.

## Omfattning
#173 kan byggas med befintliga platshållare. Bildplanering #159, slutliga bilder #169 och det uppskjutna barnprovet #172 hanteras separat.

## Resultat på TV:n efter varje fråga

Visa alla nissar samtidigt på de svar de själva valde. Markeringen gäller den enskilda nissen och räknas om för varje fråga. Två saker bedöms oberoende av varandra. Gissade spelaren rätt om sin nissekompis? Gissade den som fick spelaren som nissekompis rätt om spelarens eget val? Det kan vara olika personer.

| Egen gissning rätt | Någon gissade rätt om mig | Markering |
|---|---|---|
| Ja | Ja | Ljusgrön |
| Ja | Nej | Frostblå |
| Nej | Ja | Guldgul |
| Nej | Nej | Vit namntext på svart skylt |

Komplettera varje träffärg med en synlig symbol och ett tillgängligt namn så att resultatet går att förstå även utan färg. Att två spelare själva valde samma svar ger ingen träff i sig. Markeringen påverkar inte spelprofilens poäng.

Den som gissar rätt får 50 tomtepengar. Den som blev rätt gissad men själv gissade fel får 10. Är båda gissningarna rätt blir det 60 (ägaren 2026-12-23, ersätter 50 och 100, byggs i #578).

### Förklaring på TV:n

Visa förklaringen på samma skärm som spelplanen under hela resultatvisningen. Den ska gå att läsa från soffan utan att öppna en meny och får inte skymma nissar eller svar. Använd samma färg och symbol vid nissen och i förklaringen. Vid noll träffar visas enbart namnet i vit text på svart skylt utan symbol eller färgmarkering. Förklara bara de tre färgmarkerade träffutfallen på TV:n. Alla namnskyltar har svart bakgrund (#000000). Använd vit text (#FFFFFF) vid noll träffar och färgad namntext vid träff. Använd samma utförande i förklaringen. Följande färger är riktmärken. Anpassa nyanserna till spelets palett och kontrollera kontrasten mot bakgrunden.

| Färg | Föreslagen symbol | Text på TV:n | Mynt |
|---|---|---|---|
| Ljusgrön | Båda symbolerna | Jag gissade rätt och någon gissade rätt om mig | +60 |
| Frostblå | Förstoringsglas | Bara min gissning var rätt | +50 |
| Guldgul | Måltavla | Bara den andra gissade rätt om mig | +10 |

Verifiera att alla fyra utfall kan identifieras även i gråskala och att förklaringen ryms på TV:n tillsammans med hela spelplanen.
