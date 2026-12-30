# Testmatris för TV och mobil

Förslag utifrån [teknik](../TECH_SPEC.md), [sessioner](specs/SESSION_SPEC.md) och [gränssnitt](specs/UI_SPEC.md). Samtliga fall är okörda.

## Första prototypen

Kör Playwright med tre isolerade webbläsarkontexter för TV, mobil A och mobil B. Använd HTTPS och fiktiva testdata. Upprepa P1–P3 på fysiska enheter.

| Fall | Gör så här | Förväntat resultat |
| --- | --- | --- |
| P1 | Starta på TV. Anslut A via QR och B via länk. | Båda kommer in utan konto eller kod. Alla tre ser samma deltagare. |
| P2 | Ring i klockan från TV:n. Läs av den privata koden på A. | Alla ser ändringen. Bara A får sin kod. Kontrollera även HTTP-svar och realtidsmeddelanden till B och TV. |
| P3 | Bryt A:s nät. Ring från TV:n. Återställ nätet och ladda om TV och A. | A återfår sin identitet och privata kod utan dubblett. Alla ser senaste gemensamma läget. |
| P4 | Öppna en andra session i nya kontexter. Upprepa P2 där. | Inga uppdateringar eller privata värden går mellan sessionerna. |

## När respektive funktion finns

| Fall | Nivå och test | Förväntat resultat |
| --- | --- | --- |
| S1 | Vitest, testa återstart efter paus med 2, 3 och 4 spelare, varav en frånkopplad. | Det krävs 2, 2 respektive 3 olika röster. Dubbeltryck ger en röst. |
| S2 | Integration, koppla ned en av fyra under ett minispel. Låt två trycka Starta. Låt sedan den fjärde spelaren lämna frivilligt i ett separat fall med tre kvarvarande. | Avbrott pausar alla. Två röster räcker vid tre kvarvarande, aldrig vid fyra. |
| S3 | Integration med styrd klocka, spara framsteg, stäng alla klienter och starta om servern. Testa separata sessioner efter 13 och 15 dagar från senaste spelaktivitet. Skicka bara ping i det senare fallet. | Framsteg kan återställas efter 13 dagar. Efter 15 dagar är sessionen otillgänglig trots ping. Kontrollera även rensning av sessionen. |
| S4 | Integration, avsluta först en delrunda och sedan hela spelet. | Spelarens egen bild finns kvar efter delrundan, skickas till servern, syns på TV:n och på vinnarvyn och tas bort vid Avsluta (beslut 2026-12-24, #700). |
| S5 | Integration, avsluta ett spel och lämna ett annat orört i över 14 dagar, kör sedan nattrensningen. | Bilder tas bort direkt vid Avsluta och senast vid midnatt för ett avslutat spel, och det orörda sparade spelets bilder och data tas bort i nattrensningen. Spel som lämnats eller pausats men är yngre än 14 dagar finns kvar (beslut 2026-12-24). |

## Fysiska enheter

Prova Safari på iPhone och iPad, Chrome på Android-mobil och surfplatta samt TV-webbläsare och spegling från dator. Inkludera om möjligt modeller från 2015. Kontrollera tryckytor, läsbarhet, rotation, ljud och reducerad rörelse. Neka kamera och rörelsesensorer och prova alternativen utan foto och rörelse.

Logga datum, commit, fall, modell, OS, webbläsarversion, resultat och avvikelse per körning. Redovisa saknade enheter som oprövade. Utelämna personuppgifter, foton och sessionslänkar.

## Mobil och TV under spel

- `e2e/mobileFit.spec.ts` mäter både sidan och inre paneler vid anslutning, namnbyte, foto, intro, förberedelse, spelbok, charad och omröstning. Testet använder 320 × 568 och 430 × 932 vid anslutning och simulerar 300 pixlars höjd vid textinmatning. Använd `expectMobileFit` från `e2e/mobileFit.ts` när nya privata vyer införs.
- `e2e/wyr.spec.ts` följer åtta frågor med TV och två mobiler, placering, omplacering, hemliga val, belöning och saldo. `e2e/responsiveFrame.spec.ts` mäter QR-kodens och startknappens placering vid 720p, 1080p och 1024 × 768.
- `e2e/readaloud.spec.ts` kontrollerar att charaden öppnas först efter ett eget tryck, skyddas igen vid omladdning och inte läses upp i högtalaren. Gemensamma övergångar har samma korta vibration.
- `e2e/expiration.spec.ts` och `e2e/cleanup.spec.ts` täcker återöppning, frånkoppling, bekräftat utträde och avslut över flikar. Serverns 14 dagar från senaste aktivitet provas i `server/src/session.test.ts`.
- `e2e/rita-gissa.spec.ts` följer en tur i Rita-gissa på 320 × 568: ordet syns bara för ritaren, strecket syns på TV:n, pennans knappar är minst 48 px och hela teckningen syns i 720p och 1080p. Samma test provar Rätt och Hoppa över (#504). Reglerna provas i `server/src/drawing.test.ts` och `engine-drawing.test.ts`. Lagspelet (#505) provas i `engine-drawing-match.test.ts` och `e2e/rita-gissa-lag.spec.ts`.

Även gissning och final mäts vid 320 × 568. Kvar att verifiera är fysiska tangentbord och skärmläsare, verkliga iOS- och Android-enheter samt installation som webbapp.
- `web/src/callVoice.test.ts`, `e2e/samtal.spec.ts` och `e2e/samtal-kop.spec.ts` täcker samtalsrösten (#1224): direkt efter luren, samtalsläge utan mikrofon och uppläsning igen. Att ljudet verkligen hörs i örat går bara att prova på iPhone och Android.
- `server/src/call.test.ts`, `web/src/BoughtCall.test.tsx`, `web/src/boughtCallSequence.test.ts` och `e2e/samtal-kop.spec.ts` täcker köpta samtal (#217): pris, saldo, ett köp per plats, bara köparen, väntetiderna och att det ryms på 320 × 568.
