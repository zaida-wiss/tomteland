# Skridskoåkning

Ärende [#1016](https://github.com/zaida-wiss/tomteland/issues/1016). Byggt 2026-12-27, finns bara i **Bara minispel**. Spelordningen i Hela spelet är oförändrad.

## Ägarens beslut (2026-12-27)
- ”En skridskoåkning för nissarna … man styr med kroppen. För att åka snabbt måste dina ben röra sig ut åt sidorna.”
- Det visas på TV:n, och ”bara nissarna ska synas på tv:n”.
- ”Stockar över isen där man måste hoppa, samt hål i isen där man måste hoppa eller svänga åt höger eller vänster”, ”samt någonting där man måste ducka.”
- ”Ja, bygg detta minispel så kan jag prova.”

## Val som ägaren inte har tagit ställning till
Det enklaste är valt. Ändra det ägaren vill.

- Sex omgångar (enligt [6 omgångar](../../DECISIONS.md)). Vilka som åker i varje omgång står under [heat](#heat-ägaren-2026-12-28-1052). En bana är 30 tag lång med fyra hinder, och alla tre sorterna finns på varje bana. Alla åker samma bana.
- Vid ett hinder står nissen kvar tills rätt rörelse kommer. En rörelse upp till 1,5 sekunder före räcker. Ingen åker ut.
- Hinder: stock = hoppa, hål = hoppa, vänster eller höger, snötung gren = ducka.
- En omgång slutar när alla anslutna är i mål, senast efter 60 sekunder. Den som inte är i mål får 60 sekunder.
- Kortast sammanlagd tid vinner. Potten är 50 tomtepengar per spelare, fördelad efter placering mellan dem som har kommit i mål någon gång.
- 30 sekunders nedräkning före första omgången, för att ställa upp mobilen, och 8 sekunder före de andra.
- Minst 2 spelare. På egen hand används provläget.
- Tappar TV:n anslutningen pausas spelet. En spelare som tappar anslutningen väntas inte in.

## Banan på TV:n (ägaren 2026-12-28, #1052)
Ägaren: ”det vore fantastiskt om det gick att göra en bana i vacker tomtelandsmiljö, med pilar på vart man ska svänga”, och det måste kännas att man rör sig.

- Banan ses snett bakifrån på ägarens bakgrundsbilder. Alla i heatet åker på samma is.
- Alla tre bakgrundsbilderna är med (ägarens beslut), så att man känner att man kommer i mål: start med kyrkan långt bort, halvvägs och framme vid kyrkan. Ägaren: ”mjuka övergångar mellan spelbilderna”. Varje bild zoomas sakta mot flyktpunkten och går över i nästa med en lång korstoning efter hur långt heatet har kommit, utan hopp eller klipp. Bilderna hämtas innan de behövs, så att inget blinkar. Resultatlistan tonas in över bilden framme. Med mindre rörelse tonar bilderna utan zoom.
- Stock, hål, grengren och mål är ägarens bilder. De kommer från horisonten och växer i perspektiv.
- En stor pil ligger på isen före varje hål och visar en väg förbi. Hålet ligger åt andra hållet.
- Fartkänslan: skär-spår och snö som far ut från flyktpunkten, gran, lykta och snödriva som sveper förbi i kanterna och ett gung på nissen. Bara när någon åker.
- Med mindre rörelse (`prefers-reduced-motion`) flyttar sig hindren men dekoren står still.

Tolkningar, inte bekräftade: kameran följer mitten av klungan. Pilen visar bara en väg; hopp och båda sidorna klarar hålet som förut.

## Heat (ägaren 2026-12-28, #1052)
Ägaren: skridskoåkningen ska ha 6 omgångar, och alla spelare måste få åka.

- Alltid 6 omgångar, och en omgång är ett heat.
- 2–5 spelare: alla åker i alla 6 omgångar.
- 6–30 spelare: 6 heat om 2–5. Alla åker lika många gånger, så att de sammanlagda tiderna går att jämföra. Ingen åker ensam.
- Den som väntar ser på mobilen vilken omgång den åker i, och kan [öva](#öva-medan-man-väntar-ägaren-2026-12-28-1071). Den som har åkt klart tittar på TV:n.

Tolkning, inte bekräftad: så få åk per spelare som går, så att heaten blir små: två åk för 6–11 spelare, ett för 12–30.

## Öva medan man väntar (ägaren 2026-12-28, #1071)
Ägaren: ”spelare som väntar på sin tur ska kunna öva sig att testa skridskoåkningen, precis så som jag testat inför sepelet”.

- Den som väntar har en enda diskret knapp, ”Öva”. Den visar samma sak som [provläget](#provläget): kameran med guiden och räknarna.
- Övningen skickar ingenting och påverkar inte heatet som åks.
- När det blir ens tur går samma kamera över till åket, utan ny fråga. Räknarna försvinner.
- Den som inte övar får kameran först när det är ens tur.

## Så känns rörelserna igen
Mobilen ställs upp stående så att hela kroppen syns, med framkameran. Ingen AI-modell och ingen tjänst: bilden läses i liten upplösning (64 punkter bred, i färg, så att mörka kläder syns mot en mörk vägg) i mobilen och jämförs med en bild av det tomma rummet.

1. Gå ur bild i fem sekunder. Bakgrunden tas först när bilden har varit stilla i en sekund, senast efter 8,5 sekunder.
2. Ställ dig så att hela du syns och stå still. I helkroppsläget godtas utgångsläget bara när huvud och fötter ryms med luft över och under, kroppen är mycket högre än bred, stor nog och mitt i bilden. Annars står det vad man ska göra: backa, gå närmare eller ställ dig i mitten. Det gäller både en stående mobil och en liggande datorkamera.
3. Ett ben ut åt sidan = ett tag. Ett litet hopp (omkring en tjugondel av kroppens höjd) = hopp. Ett grunt knäböj = duckning. Fötterna måste synas. Ett steg i sidled = sväng.

En rörelse räknas inte igen förrän den har släppts ordentligt (halvvägs tillbaka, i två bilder). Bakgrunden och utgångsläget följer sakta med, så att kamerans exponering inte stör. Syns inte fötterna längre räknas inga rörelser förrän man har backat.

Ingen bild sparas eller skickas. Servern får bara ord som `push` och `jump`, och räknar själv var nisserna är. Högst ett tag per 250 ms räknas. ↻ börjar om med kameran.

## Guiden i kamerabilden (ägaren 2026-12-28, #1057)
Ägaren: ”det måste visa tydligt hur man ska stå i kanmeran, hur mycket man ska synas och hur utzoomad man ska vara”.

- Ovanpå kamerabilden ligger en ljus, stående figur. Huvudet börjar en tiondel ned och fötterna slutar en tiondel upp, så att man ser hur stor man ska vara.
- Båda lägena visas tills man passar in: hela kroppen (streckad) och bara överkroppen (prickad), med text. Sedan står den som gäller kvar, heldragen med en bock. Aldrig bara färg.
- En kort mening i taget: Gå ur bild, Ställ dig i figuren, Backa, Gå närmare, Ställ dig i mitten, Stå still, Redo (med vilket läge som gäller).
- Kamerans vidaste vinkel (minsta zoom) väljs när webbläsaren stödjer det.
- Samma i spelet och i provläget. Ingen annan text på mobilen utöver varningen om golvet.
- Rutan följer kamerans form, stående eller liggande.

## Läget för litet utrymme (ägaren 2026-12-28)
Ägaren: ”man vill ju ha telefonen stående, men i webcam blir det liggande och jag får inte plats med hela kroppen i rummet” och ”ja, lägg till läget för litet utrymme”.

| Rörelse | Hela kroppen | Bara överkroppen |
| --- | --- | --- |
| Vänster, höger | steg i sidled | luta åt sidan |
| Hoppa | litet hopp | res eller sträck upp dig snabbt |
| Ducka | grunt knäböj | huka |
| Ta fart | ett ben ut åt sidan | armarna ut åt sidorna |

- Spelet väljer själv. Överkroppsläget tas när huvud och axlar har synts stilla i 2,5 sekunder och resten av kroppen är utanför bildens nederkant, även sittande. Ett ansikte som fyller bilden godtas inte.
- Hela kroppen går före: så fort den ryms och står stilla byter spelet tillbaka.
- En nickning eller huvudvridning räknas inte. Axlarna måste följa med.
- Tolkning, inte bekräftad: gränserna räknas som andelar av axelbredden (luta en femtedel, sträcka upp en tiondel, huka en sjundedel).

## Tillgänglighet och säkerhet
- Små knappar under kameran gör samma sak som rörelserna, för den som inte kan eller vill röra sig. Det går att spela helt utan kamera.
- TV och mobil säger före start att golvet ska vara fritt från saker.
- Vad man ska göra sägs med symbol och ord, aldrig bara färg.

## Provläget
`/?prova=skridskor` visar kameran med siluetten och kroppens ruta ovanpå (heldragen när den godtas, streckad annars), vad som känns igen och hur många gånger. Ingen TV, inget rum och ingen anslutning.

## Testgränser
- Igenkänningen (`web/src/skridsko/motion.ts`): påhittade gråskale- och färgbilder in, rörelser ut. Förhandsvisningen och siluetten speglas, så spelarens höger är till höger på skärmen.
- Reglerna: spelmotorns `play` och `view`. Socket.IO för att mobilens rörelser når TV:n. Playwright med låtsaskamera.
- **Inte provat:** igenkänningen på en riktig mobil, med verkligt ljus och verkliga rörelser. Trösklarna i `motion.ts` kan behöva justeras.
