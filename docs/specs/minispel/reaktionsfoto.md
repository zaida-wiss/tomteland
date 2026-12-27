# Reaktionsfoto (arbetsnamn)
Status: ett av de tio minispelen (ägaren, 2026-12-23). Reglerna är beslutade i [#455](https://github.com/zaida-wiss/tomteland/issues/455). En fras med foton och visning är byggd ([#529](https://github.com/zaida-wiss/tomteland/issues/529)); röstning, tre fraser, collage och uppläsning saknas. Bygget: [#528](https://github.com/zaida-wiss/tomteland/issues/528).
Gemensamma regler: [minispelsreglerna](README.md). Ärendehantering: [grillning av minispel](../../agents/issue-tracker.md#grillning-av-minispel).

## Idé
Spelarna reagerar på en fras och tas i bild. Sedan röstar alla fram vem som hade bäst reaktion på bilden. Källa: ägarens röst 2026-12-23, transkriberad och otydlig i detaljer.

## Öppna frågor
Inga om reglerna.

## Beslut
- Reaktionsfoto är ett av de tio minispelen (2026-12-23).
- Bilderna tas bort så fort de inte längre behövs (2026-12-23). Tolkning: bilder som inte valts tas bort direkt, och de valda när frasens röstning är klar. Avbryts minispelet tas alla bort. De sparas aldrig på disk, i databasen eller i loggar, och finns bara i minnet medan spelet pågår.
- Alla tävlar samtidigt och var för sig. TV:n visar en rolig fras och räknar ner, och var och en tar bilder på sig själv med sin egen mobil (2026-12-23).
- Man spelar tre fraser. Varje fras är ett varv med bilder, visning, collage och röstning (2026-12-23).
- Fraserna ska väcka samma väntade reaktion hos alla, så att man inte kan tycka olika om dem. De ska vara så roliga att man skrattar bara man hör dem (2026-12-23). Se [fraserna](REAKTIONSFOTO_FRASER.md).
- Man får ta hur många bilder man vill per fras, inom 40 sekunder (2026-12-23). Tolkning: man väljer själv vilken bild som ska vara med. Väljer man ingen används den senaste.
- Ändrat 2026-12-26 (#833, ägaren): kameran är framme och man tar flera bilder. Varje bild blir en miniatyr i en rad under kamerabilden. Trycker man på en miniatyr visas den stort där kamerabilden syns, och från den stora vyn väljer man vilken bild som skickas. "Ta om bilden" visar kameran igen, och nästa bild läggs till i raden. Förhandsvisningen är större än tidigare.
- Det går att zooma in och ut medan kameran är igång, som [överallt där spelet använder kameran](../../design/DESIGN_SYSTEM.md) (2026-12-23).
- Först visar TV:n bilderna en i taget, så att varje spelare är i fokus i 2 sekunder. Därefter rullar alla bilder fram i ett kreativt, pampigt och juligt collage med klistermärken, glitter och pärlor, medan man röstar (2026-12-23). Med 30 spelare tar genomgången 1 minut per fras.
- Var och en röstar på sin egen mobil medan collaget visas på TV:n. Mobilen visar bara listan på spelare, inga foton, och man kan inte rösta på sig själv. Varje röst är ett poäng, och poängen från de tre fraserna läggs ihop. Potten delas efter placering enligt de gemensamma reglerna (2026-12-23).
- Den som inte vill vara med på bild, eller vars kamera inte fungerar, visas inte alls i den frasen (2026-12-23). Tolkning: personen finns då inte i röstlistan men får rösta på de andra. Ingen text på TV:n pekar ut vem som saknas.
- Pyntet är färdigt i spelet, som en bakgrundsbild eller liknande. Spelarna pyntar inte själva (2026-12-23). Utseendet är godkänt av ägaren: mörkröd sammet med granris, pärlband och guldglitter i kanterna. Varje foto sitter i en guldram med ett klistermärke i ett hörn (tomteluva, pepparkaka, polkagris, snöflinga eller stjärna), aldrig över ansiktet. Ramarna slumpas så att två foton intill varandra ser olika ut.
- Bilderna tonas snyggt in och ut med mjuka, härliga övergångar (2026-12-23). Tolkning: den som har valt minskad rörelse på sin enhet får enkla toningar utan rullning.

## Så fungerar en fras i bygget (#529)
- Tio sekunders nedräkning, sedan 40 sekunder. TV:n visar sedan varje foto i 2 sekunder och raderar dem. Röstningen (#530) ska flytta raderingen till efter rösterna.
- Valet skickas av sig självt två sekunder innan tiden går ut, så att det hinner fram.
- Frasen går inte att pausa. TV:n kan hoppa över den, börja om eller avsluta, och då raderas fotona direkt.
- Spelet startas bara med utvecklingsknappen. Det läggs i spelordningen (#476) när hela minispelet är klart.
- Röstningen slutar när alla anslutna har röstat, eller efter 40 sekunder (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #530.

## Grillhistorik
Inga.

## Uppläsning (ägaren 2026-12-27, #929)
Frasen har en ljudknapp på TV:n, med förinspelat klipp i nissrösten.
