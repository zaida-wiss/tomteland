# Mystery Creator
Status: kravspecifikation, baserad på GAME_SPEC.md och docs/DECISIONS.md.
## Syfte
Skapa nya mysterier genom att kombinera strukturerade, förskrivna innehållsblock utan ändring av spelmotor eller AI-anrop. Format (exempelvis JSON) är inte låst.
## Datakontrakt (föreslagen logisk struktur)
Innehållskatalog med stabila ID:n: händelsetyper, karaktärer, platser, föremål, motiv, relationer, berättelseblock, dialoger och ledtrådsmallar. Block anger kompatibilitetsvillkor, jargong, referenser, tillgänglig runda, målgrupp och sanningsstatus där relevant. Separera innehåll från regler och sessionsdata.
## Generering
Välj kompatibel händelse, skyldig, motiv, föremål och plats; skapa en låst lösning vid sessionsstart. Välj kompatibla berättelseblock, sidoberättelser, bybo som larmar och ledtrådar. Gemensam neutral introduktion, avslöjande efter runda ett, motiv synliga efter runda tre, fem rundor och final. Anpassa efter jargong och deltagare. Personlighetsantydningar kräver delade svar; annars ersätts de. Återanvänd presentationsmallar i MVP. Ingen permanent historik.
## Gränssnitt
Indata: innehållskatalog, sessionskonfiguration och relevanta spelprofiler. Utdata: privat låst mysterium, planerade berättelsemoment och ledtrådar med åtkomstregler samt valideringsresultat. Spelare får endast behörig information. Validator måste godkänna mysteriet innan det används; vid fel ska inget ogiltigt mysterium startas.
## Acceptans
Nytt innehåll kan läggas till utan ändring av motor. Samma katalog kan ge olika giltiga kombinationer. Lösningen ändras aldrig under spel. Inga AI-anrop eller permanent historik. Testa 2–4 spelare och samtliga jargonger.
## Öppet
Exakt filformat, schema, urvalsalgoritm, felhantering och berättelseinnehåll. Konkreta historier och dialoger produceras senare. Föreslagen datastruktur ska granskas före implementation.


## 2026-12-18 – Lösbarhet oberoende av privata ledtrådar
Alla avgörande ledtrådar ska även kunna upptäckas genom gemensamma spelmoment. Privata ledtrådar ger taktiskt försprång men får inte vara nödvändiga för lösningen. Creator ska säkerställa gemensamma vägar till nödvändig information och Validator ska verifiera entydig lösbarhet senast i runda fem utan privata ledtrådar, även vid frivilligt utträde. Tidigare krav på progression gäller fortfarande.

## Testgränser för #9
- Serverns `play(game, command)` skapar ett privat mysterium när TV:n startar. `view(game, player?)` ska hålla lösningen borta från samtliga klienter. De testerna täcker spelregler och vyer, inte transporten.
- `createMystery(catalogue, config)` tar emot innehåll, jargong och spelarprofiler och ger ett godkänt mysterium eller en underkänd kontroll. Testa kompatibilitet, variation, ledtrådsvägar och byborelationer med fiktiva data. Ingen verklig lösning finns i repot.
