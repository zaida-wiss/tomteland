# Drift och provspel

[Till projektet](../README.md)

## Driftsättning från dev (#5)

Vercel bygger från repots rot med Node 24.x och publicerar web/dist.
VITE_SOCKET_URL sätts i byggmiljön till https://tomteland-dev.onrender.com.
Render använder Node enligt .nvmrc, bygger med
`npm ci --include=dev && npm run build` och kör `npm start`.
FRONTEND_ORIGIN är https://tomteland-dev.vercel.app utan avslutande snedstreck.
På Render-värden `tomteland-dev.onrender.com` låser servern ursprunget till
dev-adressen för både polling och WebSocket, även om FRONTEND_ORIGIN
förväxlats med produktion. Övriga värdar följer FRONTEND_ORIGIN.
Efter revisionskontrollen testar Verify att Socket.IO svarar 200 och
returnerar dev-adressen i Access-Control-Allow-Origin före Playwright. En tillfällig
Vercel-adress får därför inte ansluta till dev-servern.

Efter `npm ci --include=dev` och `npx playwright install chromium` körs
`npm run lint && npm run build && npm test && npm run e2e` lokalt.
`EXPECTED_SHA=$(git rev-parse HEAD) TEST_DEV=1 npm run e2e` testar de publicerade adresserna utan lokala servrar.
Kontrollera även att båda tjänsterna har driftsatt aktuell revision.
Ett grönt test mot en äldre dev-version verifierar inte PR-koden.

### Provspel i dev efter merge till dev

Det finns ingen separat förhandsmiljö. Varje ärende byggs på en egen gren
och mergas till `stage` när lint, build och enhetstester är gröna. E2e körs till `dev` och `main`. `stage` mergas till `dev` när en hel funktion är klar.
Vercel-projektet `tomteland-dev` följer grenen `dev` som Production, och
Render-tjänsten `tomteland-dev` är inställd på **On Commit** för `dev`.
Render-appen på GitHub behöver åtkomst till just `zaida-wiss/tomteland`.
Kontrollera att en ny driftsättning startar för rätt commit i Render innan
du startar en manuell driftsättning. En manuell start kan ge gröna tester
även när automatiken inte fungerar.

Efter merge
kontrollerar GitHub Actions att båda tjänsterna kör merge-commiten och kör
Playwright mot dev-adresserna. Provspel på mobil sker därefter på
https://tomteland-dev.vercel.app.

### Beständig lagring och verifiering

På Render behöver varje tjänst en hemlig `MONGODB_URI` med databasnamn.
Använd en egen databas och användare per miljö, med
`readWrite` enbart i respektive databas. Tillåt tjänsternas verifierade
utgående IP-intervall i Atlas. Lägg aldrig anslutningssträngar i Git.
Servern skapar index för unik ägare och automatisk rensning vid utgång.
Den vägrar starta på Render utan databasanslutning.

Utgångna data tas bort utan betald cron-tjänst: MongoDB:s TTL-index tar
utgångna spel även när servern sover, och servern kör själv en nattrensning
efter midnatt (svensk tid) samt vid start. Nattrensningen tar också bort spel
som avslutats före midnatt.

Lokalt används SQLite om `MONGODB_URI` saknas. Både SQLite och MongoDB
avvisar föråldrade uppdateringar via `Store.save`. Testet i
`server/src/store.test.ts` verifierar att den senast sparade versionen
går att läsa via `Store.find` efter en avvisad skrivning.

Kör `npm run build` före `TEST_MONGO=1 npm test` med en isolerad
MongoDB 8 på 127.0.0.1 port 27027. Då ingår även kontroll av Render-start
och återställning efter processbyte. Se [testmatrisen](TEST_MATRIX.md)
för kompletterande enhetstester på mobil och TV.
