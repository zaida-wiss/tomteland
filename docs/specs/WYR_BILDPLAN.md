# Svarsbilder till Would you rather · #159

**Förslag för granskning.** [Motivlistan](WYR_MOTIV.csv) innehåller fråga, exakt svar och ett konkret bildförslag för samtliga 200 svar i [frågebanken](WYR_QUESTIONS.md). Inga bilder har beställts eller godkänts här. Ägaren har godkänt AI-bilder i förväg enligt [beslutet den 20 december](../DECISIONS.md). Spelet använder bara färdiga filer.

Vill du göra bilderna i ChatGPT finns färdiga [prompter per fråga](WYR_PROMPTAR.md), sex rutor i en bild.

## Varför 200 motiv?

Åtta grupper × fem varianter × fem svar ger 200 filer enligt [WYR-specifikationen, punkt 12](minispel/would-you-rather.md). Samma personlighetsdrag kan vara att bygga en rutschbana i 2A och att göra skuggdjur i 2C. En gemensam bild för draget skulle både dölja handlingen och ge en ledtråd till den interna profilen. Återanvänd figur, ljus och miljö inom frågan. Byt handling och rekvisita. Ett spel använder bara 40 av filerna.

## Prov innan produktion

1. Börja med hela 2C. De fem motiven visar skuggdjur, en låda med ficklampa, en grupp med ljus, en hand att hålla i och ett ensamt ljus. Dessa prövar likartad rekvisita i mörker. Lägg till 7D-1 och 7D-2 för att prova om vänlig påminnelse och bestämd protest kan särskiljas.
2. Använd [byn](../../web/public/bakgrunder/by.webp) som visuell referens för ljus och palett. Ladda endast upp referenser med klarerad rätt för tjänsten. Följ [designsystemets gemensamma Leonardo-prompt](../design/DESIGN_SYSTEM.md#gemensam-stilprompt-för-leonardo). Ersätt `[motif]` med motivet i frågans situation. För 2C-0 kan motivet vara “During a Christmas blackout, the child uses a flashlight and their hands to cast a large rabbit shadow on the wall.” Rita ansikten även där spelpjäser har fotohål. Håll text, siffror, ramar och vita kanter utanför bilden.
3. Visa ägaren hela provserien som kvadrater och i beskurna svarsrutor på mobil och TV. Välj en godkänd bild som stilreferens för återstoden. Invänta godkänd stil, metod, publiceringsrätt och budget före serieproduktion. Barnprovet #172 är ett separat senare steg.

## Metod, pris och rättigheter

**Rekommendation:** prova Leonardo med befintligt arbetssätt först. Lås modell, läge (Dynamic eller Creative), referens och inställningar efter provet. Vid godkänt resultat kan en separat lokal körning läsa CSV, välja en lista med id:n, infoga varje motiv i mallen och spara under motsvarande id. Kontrollera att API:t stöder samma modell och inställningar som provet. Om det saknas, använd samma manuella läge för att undvika stilbyte. Spara version, parametrar, eventuell seed, datum, rättighetsunderlag och vald fil i en privat produktionslogg. Samma inställningar garanterar inte identiska pixlar.

| Alternativ | Tidsåtgång och kostnad per bild | Publiceringskontroll |
|---|---|---|
| Leonardo i webbläsaren | Snabbt att prova, manuellt arbete för varje omtag. Fördela abonnemangets pris på tillgängliga krediter och multiplicera med krediter per bild. | Kontrollera [villkoren](https://leonardo.ai/terms-of-service/) för den aktuella planen, inklusive skillnader mellan fria och betalda bilder. |
| Leonardo API | Lämpligt för urval och omtag direkt från listan. Använd [API-priset](https://leonardo.ai/api-pricing/) för vald modell, upplösning och referensanvändning. Räkna separat från webbabonnemanget. | Kontrollera att API-avtalet tillåter både distribution i spel och publicering av fristående filer i öppet repo. |
| OpenAI Images API | Alternativ om Leonardo saknar önskat batchstöd. [Pris](https://openai.com/api/pricing/) för bildutdata plus indata inklusive referensbild. Kräver nytt stilprov. | [Tjänsteavtal](https://openai.com/policies/services-agreement/) om rätt till utdata, kontrollera även källmaterialet och tredje parts rättigheter. |

Leverantörernas aktuella pris och villkor kunde inte verifieras här. Som **räkneexempel**, vid 0,05 USD per generering inklusive indata kostar sju prov 0,35 USD och 200 bilder med 25 procent omtag 12,50 USD (0,0625 USD per godkänd bild). Ersätt exempelpriset med faktisk offert före köp. Räkna in eventuellt minsta köp. Publicera endast om villkoren medger öppen filspridning och avsedd återanvändning. Spara källa och licensuppgift för varje godkänd serie. Inga nycklar, privata länkar eller personfoton i repot.

## Rättigheter för 2C

`web/public/wyr/2C-0.webp` till `2C-4.webp` är AI-genererade i ChatGPT (OpenAI) av ägaren, med `by.webp` och `N01.webp` ur repot som referenser. De ska aldrig beskrivas som gjorda av en människa.

Källor lästa 2026-12-27:

- [OpenAI Europe Terms of Use](https://openai.com/policies/eu-terms-of-use/), uppdaterade 2026-01-16, avsnittet ”Content”: i den mån lagen tillåter äger användaren det som tjänsten skapar (”Output”), och OpenAI överlåter sina eventuella rättigheter till användaren. Andra kan få liknande bilder. Användaren ansvarar för innehållet. Det får inte påstås vara gjort av en människa eller användas för att bygga konkurrerande modeller. Ingen regel i avsnittet hindrar att bilderna sprids.
- [Sharing & Publication Policy](https://openai.com/policies/sharing-publication-policy/): granska varje bild före delning och var öppen med att den är AI-genererad. Det uppfylls här och i [beslutsloggen](../DECISIONS.md).

Villkoren för tredje parts rättigheter och för det som andra har skapat omfattas inte av överlåtelsen. Kontrollera villkoren igen före nästa serie.

## Rättigheter för 1A–1E

`web/public/wyr/1A-0.webp` till `1E-4.webp` (25 filer, inlagda 2026-12-27, #927) är AI-genererade i ChatGPT (OpenAI) av ägaren med repots [prompter](WYR_PROMPTAR.md). Samma villkor och krav som för [2C](#rättigheter-för-2c) gäller: de ska vara öppet märkta som AI-genererade och aldrig beskrivas som gjorda av en människa.

## Rättigheter för 2A, 2B, 2D och 2E

`web/public/wyr/2A-*.webp`, `2B-*.webp`, `2D-*.webp` och `2E-*.webp` (20 filer, inlagda 2026-12-27, #933) är AI-genererade i ChatGPT (OpenAI) av ägaren med repots [prompter](WYR_PROMPTAR.md). Samma villkor och krav som för [2C](#rättigheter-för-2c) gäller: de ska vara öppet märkta som AI-genererade och aldrig beskrivas som gjorda av en människa.

## Rättigheter för 3A–7E

`web/public/wyr/3A-0.webp` till `7E-4.webp`, utom 6C (120 filer, inlagda 2026-12-27, #939), är AI-genererade i ChatGPT (OpenAI) av ägaren med repots [prompter](WYR_PROMPTAR.md). Samma villkor och krav som för [2C](#rättigheter-för-2c) gäller: de ska vara öppet märkta som AI-genererade och aldrig beskrivas som gjorda av en människa.

## Rättigheter för 6C och 8A–8E

`web/public/wyr/6C-*.webp` och `8A-0.webp` till `8E-4.webp` (30 filer, inlagda 2026-12-27, #939) är AI-genererade i ChatGPT (OpenAI) av ägaren med repots [prompter](WYR_PROMPTAR.md). Samma villkor och krav som för [2C](#rättigheter-för-2c) gäller: de ska vara öppet märkta som AI-genererade och aldrig beskrivas som gjorda av en människa. Därmed finns alla 200 bilder.

## Leverans till #169

- Id är frågans id och svarets originalindex 0–4 i `server/src/wyrQuestions.ts`. Exempelvis hör `web/public/wyr/2C-0.webp` alltid till skuggdjuren, oberoende av rutans plats. Använd samma fil på TV och mobil.
- Förslag till budget är kvadratiskt original 1024 × 1024 och WebP 512 × 512 med högst 60 kB per levererad bild. Fem bilder ger högst 300 kB per fråga och 40 ger 2,4 MB per spel. Ladda aktuell fråga först, förbered sedan nästa.
- Granska varje femgrupp mot svaren, först utan text och sedan med text. Kontrollera att handlingarna går att skilja åt även i liten storlek, gråskala och rektangulär beskärning med två pjäser. Leta efter missvisande detaljer, stereotypa eller skrämmande inslag, oläsliga händer, text och vattenmärken. Vid tvekan byt bara berört id och granska gruppen på nytt.
- Visa hela svaret som text under bilden. Låt knappens tillgängliga namn innehålla svaret och använd `alt=""` när bilden upprepar texten. Bekräfta att tangentbord, skärmläsare, uppläsning och val fungerar med bilder avstängda och efter blandning.
