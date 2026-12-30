# Ballongtävling (arbetsnamn)
Status: ett av de tio minispelen (ägaren, 2026-12-23). Reglerna är beslutade i [#457](https://github.com/zaida-wiss/tomteland/issues/457). Tidtagningen och TV:ns förberedelsevy är byggda (#525, #526) och nås från utvecklingsvyn. Resultatlistan finns, och poängen går [på tiden](README.md#poäng-på-tid-ägaren-2026-12-30-1218) (#1218). Bygget: [#524](https://github.com/zaida-wiss/tomteland/issues/524).
Gemensamma regler: [minispelsreglerna](README.md). Ärendehantering: [grillning av minispel](../../agents/issue-tracker.md#grillning-av-minispel).

I Bara minispel spelas det en gång till så att alla får köra två gånger ([alla får köra](README.md#alla-får-köra-ägaren-2026-12-30-1288), ägaren 2026-12-30).

## Idé
Spelarna blåser upp en ballong i en mugg för att flytta ett antal muggar från en plats till en annan. Källa: ägarens röst 2026-12-23, transkriberad och otydlig i detaljer.

## Öppna frågor
Inga om reglerna.

## Beslut
- Ballongtävlingen är ett av de tio minispelen (2026-12-23).
- Alla flyttar 5 muggar var från ett ställe till ett annat, bara med ballongen. Snabbast vinner och trycker själv på Stopp, med samma tidtagning som i [Sorteringskampen](sorteringskampen.md) (2026-12-23), även [knapparna](README.md#tidtagningens-knappar-ägaren-2026-12-30-1262) (#1262).
- Tappar man en mugg på vägen fortsätter man där den hamnade (2026-12-23).
- Tidsgräns, resultat, poäng på tid och offline-mobil följer Sorteringskampen. Lag används inte (tolkning).
- Spelansvarig bestämmer banan. Den ska vara likadan för alla som tävlar (2026-12-23). TV:n påminner om det före start.
- Gruppen får komma överens om lättare regler för barnen, till exempel att de bara flyttar hälften av muggarna (2026-12-23). Tolkning: ni kommer överens muntligt och spelet behöver ingen inställning. TV:n tipsar om det före start.
- Barnen är också med och blåser upp ballongen själva (2026-12-23).
- Tolkning, inte bekräftad: alla har varsin ballong, och TV:n påminner före start om att barn under 8 år behöver ha en vuxen bredvid sig och att trasiga ballonger ska plockas bort direkt. Skälet är kvävningsrisken, som ballonger säljs med varning för i EU. Kontrollera ordalydelsen mot varningstexten på förpackningen före bygget.

## Säkerhetstextens källa
EU-kommissionen återger varningen för latexballonger: ”Warning! Children under eight years can choke or suffocate on uninflated or broken balloons. Adult supervision required. Keep uninflated balloons from children. Discard broken balloons at once.” ([källa](https://ec.europa.eu/newsroom/growth/items/45486/), läst 2026-12-24). Den svenska texten på TV:n är vår egen översättning och är inte jämförd med en förpackning. Texten står i `web/src/Ballongtavling.tsx` och läses upp av klippet `berattare-ballong`; ändras den ska klippet tas bort och skapas på nytt.

## Grillhistorik
Inga.
