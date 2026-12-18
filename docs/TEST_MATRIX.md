# Testmatris för TV och mobil

Förslag utifrån [teknik](../TECH_SPEC.md), [sessioner](specs/SESSION_SPEC.md) och [gränssnitt](specs/UI_SPEC.md). Samtliga fall är okörda.

## Första prototypen

Kör Playwright med tre isolerade webbläsarkontexter för TV, mobil A och mobil B. Använd HTTPS och fiktiva testdata. Upprepa P1–P3 på fysiska enheter.

| Fall | Gör så här | Förväntat resultat |
| --- | --- | --- |
| P1 | Starta på TV. Anslut A via QR och B via länk. | Båda kommer in utan konto eller kod. Alla tre ser samma deltagare. |
| P2 | Ändra ett gemensamt värde. Spara sedan en unik privat testtext på A. | Alla ser ändringen. Bara A får testtexten. Kontrollera även HTTP-svar och realtidsmeddelanden till B och TV. |
| P3 | Bryt A:s nät. Ändra gemensamt läge via B. Återställ nätet och ladda om TV och A. | A återfår sin identitet och privata text utan dubblett. Alla ser senaste gemensamma läget. |
| P4 | Öppna en andra session i nya kontexter. Upprepa P2 där. | Inga uppdateringar eller privata värden går mellan sessionerna. |

## När respektive funktion finns

| Fall | Nivå och test | Förväntat resultat |
| --- | --- | --- |
| S1 | Vitest, testa återstart efter paus med 2, 3 och 4 spelare, varav en frånkopplad. | Det krävs 2, 2 respektive 3 olika röster. Dubbeltryck ger en röst. |
| S2 | Integration, koppla ned en av fyra under ett minispel. Låt två trycka Starta. Låt sedan den fjärde spelaren lämna frivilligt i ett separat fall med tre kvarvarande. | Avbrott pausar alla. Två röster räcker vid tre kvarvarande, aldrig vid fyra. |
| S3 | Integration med styrd klocka, spara framsteg, stäng alla klienter och starta om servern. Testa separata sessioner efter 71 och 73 timmar från senaste spelaktivitet. Skicka bara ping i det senare fallet. | Framsteg kan återställas efter 71 timmar. Efter 73 timmar är sessionen otillgänglig trots ping. Kontrollera även rensning av session och testfoton. |
| S4 | Integration, avsluta först en delrunda och sedan hela spelet. | Fiktivt foto finns kvar efter delrundan och raderas vid spelets slut, även från separat fillagring. |

## Fysiska enheter

Prova Safari på iPhone och iPad, Chrome på Android-mobil och surfplatta samt TV-webbläsare och spegling från dator. Inkludera om möjligt modeller från 2015. Kontrollera tryckytor, läsbarhet, rotation, ljud och reducerad rörelse. Neka kamera och rörelsesensorer och prova alternativen utan foto och rörelse.

Logga datum, commit, fall, modell, OS, webbläsarversion, resultat och avvikelse per körning. Redovisa saknade enheter som oprövade. Utelämna personuppgifter, foton och sessionslänkar.
