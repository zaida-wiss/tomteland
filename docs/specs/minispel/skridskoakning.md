# Skridskoåkning

Ärende [#1016](https://github.com/zaida-wiss/tomteland/issues/1016). Byggt 2026-12-27, finns bara i **Bara minispel**. Spelordningen i Hela spelet är oförändrad.

## Ägarens beslut (2026-12-27)
- ”En skridskoåkning för nissarna … man styr med kroppen. För att åka snabbt måste dina ben röra sig ut åt sidorna.”
- Det visas på TV:n, och ”bara nissarna ska synas på tv:n”.
- ”Stockar över isen där man måste hoppa, samt hål i isen där man måste hoppa eller svänga åt höger eller vänster”, ”samt någonting där man måste ducka.”
- ”Ja, bygg detta minispel så kan jag prova.”

## Val som ägaren inte har tagit ställning till
Det enklaste är valt. Ändra det ägaren vill.

- Sex omgångar (enligt [6 omgångar](../../DECISIONS.md)). En bana är 30 tag lång med fyra hinder, och alla tre sorterna finns på varje bana. Alla åker samma bana.
- Vid ett hinder står nissen kvar tills rätt rörelse kommer. En rörelse upp till 1,5 sekunder före räcker. Ingen åker ut.
- Hinder: stock = hoppa, hål = hoppa, vänster eller höger, snötung gren = ducka.
- En omgång slutar när alla anslutna är i mål, senast efter 60 sekunder. Den som inte är i mål får 60 sekunder.
- Kortast sammanlagd tid vinner. Potten är 50 tomtepengar per spelare, fördelad efter placering mellan dem som har kommit i mål någon gång.
- 30 sekunders nedräkning före första omgången, för att ställa upp mobilen, och 8 sekunder före de andra.
- Minst 2 spelare. På egen hand används provläget.
- Tappar TV:n anslutningen pausas spelet. En spelare som tappar anslutningen väntas inte in.

## Så känns rörelserna igen
Mobilen ställs upp stående så att hela kroppen syns, med framkameran. Ingen AI-modell och ingen tjänst: bilden läses i liten gråskala i mobilen och jämförs med en bild av det tomma rummet.

1. Gå ur bild i fem sekunder.
2. Ställ dig så att hela du syns och stå still.
3. Ett ben ut åt sidan = ett tag. Upp med hela kroppen = hopp. Ned med överkroppen = duckning. Ett steg i sidled = sväng.

Ingen bild sparas eller skickas. Servern får bara ord som `push` och `jump`, och räknar själv var nisserna är. Högst ett tag per 250 ms räknas. ↻ börjar om med kameran.

## Tillgänglighet och säkerhet
- Små knappar under kameran gör samma sak som rörelserna, för den som inte kan eller vill röra sig. Det går att spela helt utan kamera.
- TV och mobil säger före start att golvet ska vara fritt från saker.
- Vad man ska göra sägs med symbol och ord, aldrig bara färg.

## Provläget
`/?prova=skridskor` visar kameran, vad som känns igen och hur många gånger. Ingen TV, inget rum och ingen anslutning.

## Testgränser
- Igenkänningen (`web/src/skridsko/motion.ts`): påhittade gråskalebilder in, rörelser ut.
- Reglerna: spelmotorns `play` och `view`. Socket.IO för att mobilens rörelser når TV:n. Playwright med låtsaskamera.
- **Inte provat:** igenkänningen på en riktig mobil, med verkligt ljus och verkliga rörelser. Trösklarna i `motion.ts` kan behöva justeras.
