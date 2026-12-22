# Mystery Creator
Status: kravspecifikation, baserad på GAME_SPEC.md och docs/DECISIONS.md.
## Syfte
Skapa nya mysterier genom att kombinera strukturerade, förskrivna innehållsblock utan ändring av spelmotor eller AI-anrop. Format (exempelvis JSON) är inte låst.
## Datakontrakt (föreslagen logisk struktur)
Innehållskatalog med stabila ID:n: händelsetyper, karaktärer, platser, föremål, motiv, relationer, berättelseblock, dialoger och ledtrådsmallar. Block anger kompatibilitetsvillkor, jargong, referenser, tillgänglig runda, målgrupp och sanningsstatus där relevant. Separera innehåll från regler och sessionsdata.
## Generering
Välj kompatibel händelse, skyldig, motiv, föremål och plats; skapa en låst lösning vid sessionsstart. Välj kompatibla berättelseblock, sidoberättelser, bybo som larmar och ledtrådar. Gemensam introduktion med berättaren, larmet om händelsen efter första minispelet, motiv och gissning öppnas efter sjätte minispelet, tio minispel och final. Anpassa efter jargong och deltagare. Personlighetsantydningar kräver delade svar; annars ersätts de. Återanvänd presentationsmallar i MVP. Ingen permanent historik.
## Gränssnitt
Indata: innehållskatalog, sessionskonfiguration och relevanta spelprofiler. Utdata: privat låst mysterium, planerade berättelsemoment och ledtrådar med åtkomstregler samt valideringsresultat. Spelare får endast behörig information. Validator måste godkänna mysteriet innan det används; vid fel ska inget ogiltigt mysterium startas.
## Acceptans
Nytt innehåll kan läggas till utan ändring av motor. Samma katalog kan ge olika giltiga kombinationer. Lösningen ändras aldrig under spel. Inga AI-anrop eller permanent historik. Testa 2–30 spelare och samtliga jargonger.
## Öppet
Exakt filformat, schema, urvalsalgoritm, felhantering och berättelseinnehåll. Konkreta historier och dialoger produceras senare. Föreslagen datastruktur ska granskas före implementation.


## 2026-12-18 – Lösbarhet oberoende av privata ledtrådar
Alla avgörande ledtrådar ska även kunna upptäckas genom gemensamma spelmoment. Privata ledtrådar ger taktiskt försprång men får inte vara nödvändiga för lösningen. Creator ska säkerställa gemensamma vägar till nödvändig information och Validator ska verifiera entydig lösbarhet efter tionde minispelet utan privata ledtrådar, även vid frivilligt utträde. Tidigare krav på progression gäller fortfarande.

## Testgränser för #9
- Serverns `play(game, command)` skapar ett privat mysterium när TV:n startar. `view(game, player?)` ska hålla lösningen borta från samtliga klienter. De testerna täcker spelregler och vyer, inte transporten.
- `createMystery(catalogue, config)` tar emot innehåll, jargong och spelarprofiler och ger ett godkänt mysterium eller en underkänd kontroll. Testa kompatibilitet, variation, ledtrådsvägar och byborelationer med fiktiva data. Ingen verklig lösning finns i repot.

## Provkatalog och avgränsning
I `server/src/story-blocks.ts` beskriver varje paket en grupp kompatibla alternativ som går att kombinera fritt inom paketet. Nya villkor kan uttryckas genom separata paket. Provmaterialet begränsar den barnvänliga jargongen till försvinnande och stöld och ger färre motivalternativ. Detta är testvärden i väntan på det redaktionella urvalet i #11.

Spelstart sparar valda block, relationer, ledtrådar och lösning i sessionsdokumentet. Individuella mallar ger alla samma antal observationer. En profil kan ange ett block-ID som antydan, aldrig råa quizsvar. Saknas en match mellan minst två olika spelare väljs ett neutralt sidoblock. Den första kontrollen i `mystery-validation.ts` gäller direkta fakta om oberoende alternativ. Rykten saknar bevisvärde. Före sista momentet (runda fem i dagens kod, tionde minispelet enligt specen) måste minst ett val fortfarande vara öppet även om alla delar information. Gemensamma fakta måste därefter räcka för att bestämma alla val. Den bredare Validator-uppgiften #10 omfattar även framtida innehåll och alternativa utfall.

## Urval av skyldig
Välj bland både spelade och ospelade nissar enligt GAME_SPEC.md. Avslöja inte för någon spelare om den skyldiga nissen är spelad.

Alla 30 bybor är nissar med varsin roll. Utgå från samma 30 individer för spelade nissar, ospelade nissar, relationer och möjliga skyldiga.

## Nissarna ringer under spelet

En spelad nisse får bara ringa andra spelare. När spelet väljer mottagare ska det alltid utesluta spelaren som gestaltar den uppringande nissen.

Spelet låter både spelade och ospelade nissar ringa spelarnas mobiler och lämna information. Samtalet sker i rollfigurens namn utan att spelaren som gestaltar nissen behöver medverka. Mottagaren kan få uppgifter som väcker misstankar om den som ringer. Den spelare som gestaltar nissen får ingen automatisk förhandsinformation om samtalet, misstankarna eller sin eventuella skuld. Spelaren kan själv upptäcka detta genom ledtrådarna precis som alla andra.

En nisse kan ringa oavsett om den är skyldig eller oskyldig. Samtalen följer spelets regler för privata besked, signaler och ”Jag är redo”.
