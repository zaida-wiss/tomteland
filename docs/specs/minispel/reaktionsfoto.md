# Reaktionsfoto (arbetsnamn)
Status: ett av de tio minispelen (ägaren, 2026-12-23). Reglerna är beslutade i [#455](https://github.com/zaida-wiss/tomteland/issues/455). Byggt: foton och visning ([#529](https://github.com/zaida-wiss/tomteland/issues/529)), sex omgångar med röstning och pott ([#530](https://github.com/zaida-wiss/tomteland/issues/530)), collaget ([#531](https://github.com/zaida-wiss/tomteland/issues/531)) och ljudknappen vid frasen (#929). Bygget: [#528](https://github.com/zaida-wiss/tomteland/issues/528).
Gemensamma regler: [minispelsreglerna](README.md). Ärendehantering: [grillning av minispel](../../agents/issue-tracker.md#grillning-av-minispel).

Poängen följer [lika många poäng i alla spel](README.md#lika-många-poäng-i-alla-spel-ägaren-2026-12-30-1241-1242) (ägaren 2026-12-30). Äldre uppgifter här om pott, belopp eller summan av omgångarna är ersatta.

## Idé
Spelarna reagerar på en fras och tas i bild. Sedan röstar alla fram vem som hade bäst reaktion på bilden. Källa: ägarens röst 2026-12-23, transkriberad och otydlig i detaljer.

## Öppna frågor
Ska man kunna stå över bilden, så att de andra slipper vänta ([#1411](https://github.com/zaida-wiss/tomteland/issues/1411))?

## Beslut
- Reaktionsfoto är ett av de tio minispelen (2026-12-23).
- Bilderna tas bort så fort de inte längre behövs (2026-12-23). Tolkning: bilder som inte valts tas bort direkt, och de valda när frasens röstning är klar. Avbryts minispelet tas alla bort. De sparas aldrig på disk, i databasen eller i loggar, och finns bara i minnet medan spelet pågår.
- Alla tävlar samtidigt och var för sig. TV:n visar en rolig fras och räknar ner, och var och en tar bilder på sig själv med sin egen mobil (2026-12-23).
- Man spelar sex omgångar, en fras i varje (#1011, 2026-12-27; ersätter tre fraser, 2026-12-23). Tolkning, ej bekräftad: en omgång är en fras med bilder, visning, collage och röstning.
- Fraserna ska väcka samma väntade reaktion hos alla, så att man inte kan tycka olika om dem. De ska vara så roliga att man skrattar bara man hör dem (2026-12-23). Se [fraserna](REAKTIONSFOTO_FRASER.md).
- Man får ta hur många bilder man vill per fras, inom 40 sekunder (2026-12-23). Har alla anslutna skickat sin bild visas bilderna direkt (ägaren 2027-01-02, #1408). Tolkning: man väljer själv vilken bild som ska vara med. Väljer man ingen används den senaste.
- Ändrat 2026-12-26 (#833, ägaren): kameran är framme och man tar flera bilder. Varje bild blir en miniatyr i en rad under kamerabilden. Trycker man på en miniatyr visas den stort där kamerabilden syns, och från den stora vyn väljer man vilken bild som skickas. "Ta om bilden" visar kameran igen, och nästa bild läggs till i raden. Förhandsvisningen är större än tidigare.
- Det går att zooma in och ut medan kameran är igång, som [överallt där spelet använder kameran](../../design/DESIGN_SYSTEM.md) (2026-12-23).
- Först visar TV:n bilderna en i taget, så att varje spelare är i fokus i 2 sekunder. Därefter rullar alla bilder fram i ett kreativt, pampigt och juligt collage med klistermärken, glitter och pärlor, medan man röstar (2026-12-23). Med 30 spelare tar genomgången 1 minut per fras.
- Var och en röstar på sin egen mobil medan collaget visas på TV:n. Mobilen visar bara listan på spelare, inga foton, och man kan inte rösta på sig själv. Varje röst är ett poäng, och poängen från de sex omgångarna läggs ihop. Potten delas efter placering enligt de gemensamma reglerna (2026-12-23).
- Den som inte vill vara med på bild, eller vars kamera inte fungerar, visas inte alls i den frasen (2026-12-23). Tolkning: personen finns då inte i röstlistan men får rösta på de andra. Ingen text på TV:n pekar ut vem som saknas.
- Pyntet är färdigt i spelet, som en bakgrundsbild eller liknande. Spelarna pyntar inte själva (2026-12-23). Utseendet är godkänt av ägaren: mörkröd sammet med granris, pärlband och guldglitter i kanterna. Varje foto sitter i en guldram med ett klistermärke i ett hörn (tomteluva, pepparkaka, polkagris, snöflinga eller stjärna), aldrig över ansiktet. Ramarna slumpas så att två foton intill varandra ser olika ut.
- Bilderna tonas snyggt in och ut med mjuka, härliga övergångar (2026-12-23). Tolkning: den som har valt minskad rörelse på sin enhet får enkla toningar utan rullning.

## Så fungerar en omgång i bygget (#529)
- Tio sekunders nedräkning, sedan 40 sekunder eller tills alla anslutna har skickat (#1408). TV:n visar sedan varje foto i 2 sekunder och därefter collaget medan man röstar.
- Valet skickas av sig självt två sekunder innan tiden går ut, så att det hinner fram.
- Frasen går inte att pausa. TV:n kan hoppa över den, börja om eller avsluta, och då raderas fotona direkt.
- Röstningen slutar när alla anslutna har röstat, eller efter 40 sekunder (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #530.

## Så fungerar röstningen och collaget (#530, #531)
- Det röstas bara om minst två har en bild. Annars börjar nästa omgång direkt. Frasens foton raderas på servern och TV:n när röstningen är klar.
- Röstlistan ligger i blandad ordning på varje telefon (#592).
- Efter sista omgången visar TV:n plats, nissenamn, röster och tomtepengar. Ingen ställning syns före dess. Potten är 50 tomtepengar per deltagare och delas mellan dem som har haft en bild (tolkning, ej bekräftad). Lika röster delar platsernas tomtepengar.
- Collaget visar alla foton på en gång i högst tre rader. De rullar fram ett i taget, och tonar bara vid minskad rörelse (tolkning av ”rullar fram”, ej bekräftad). Allt pynt är ritat i spelet.
- Under röstningen visar TV:n frasen i liten text utan ljudknapp, så att 30 foton får plats.
- På mobilen får röstlistan rulla när namnen inte får plats.

## Grillhistorik
Inga.

## Uppläsning (ägaren 2026-12-27, #929)
Förinspelade klipp i nissrösten. TV:n läser av sig själv (ägaren 2027-01-02, #1407):

- nedräkningen: frasen
- när bilderna tas: ”Visa reaktionen. Ta en bild med mobilen.” och frasen en gång till
- röstningen: ”Rösta på mobilen. Vem reagerade bäst?”

TV:n har en ljudknapp vid frasen för att höra den igen, utom under röstningen. Mobilen visar frasen bredvid tiden under nedräkningen och medan bilderna tas (#1408), med en ljudknapp. Frågan under röstningen har också en. Mobilen läser aldrig av sig själv.
