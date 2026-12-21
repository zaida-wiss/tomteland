# tomteland
spela med dina vänner

## TV och två mobiler (#2)

Använd Node enligt .nvmrc och kör `npm ci` följt av `npm run build`.
Starta backend med `npm start` på port 3000 och kör
`npm run dev -- --host 0.0.0.0` i en annan terminal på ett betrott nätverk.
Öppna Vites nätverksadress på TV:n och välj Starta spel på kortet för Tomteland så att QR-koden pekar på en adress som
mobilerna når. Skanna med två mobiler och tryck på Ring i klockan på TV:n.
Antal klockslag ska ändras på alla tre skärmar. Varje mobil får en egen testkod.

### Sessioner (#3 och #7)

Samma webbläsarprofil återansluter med en tillfällig identitet. Den som
öppnar samma rum i en ny flik tar över anslutningen. De fyra platserna
reserveras även under avbrott. Rummet löper ut efter 72 timmar utan
spelaktivitet och senast tio dygn efter att det skapades. Äldre rum som
saknar skapandetid behåller sin befintliga sista giltighetstid. Omladdning, ping och
återanslutning förlänger inte tiden. Blockerad webbläsarlagring begränsar
återanslutning till den öppna fliken.

### Lokal lagring och rensning (#178)

Tomteland använder localStorage för mobilens tillfälliga identitet,
giltighet per rum, privata anteckningar och misstankar samt för TV:ns
identitet per spel och genvägen till det senaste spelet. Samma mobil kan
delta i flera rum. Mobilen använder en SHA-256-summa av rummets slumpade id för att hitta rätt spelbok utan att lagra inbjudningsadressen. Identiteten behövs tills sista rummet är borta.
SessionStorage, IndexedDB, Cache Storage, egna cookies (inklusive HttpOnly)
och service workers används inte. Det finns ingen separat PWA-klient.
Fotots objekt-URL är tillfällig. Ljud och video hör till den öppna vyn.

När TV:n avslutar spelet eller servern bekräftar att en spelare har lämnat
tas berörda lokala uppgifter bort. Övriga spel och inställningar bevaras.
En stängd eller fryst webbläsare kan inte garantera rensning på ett exakt
klockslag. Appen kontrollerar tiden igen när den öppnas eller återupptas.
Vanlig HTTP-cache hanteras av webbläsaren och kan inte tömmas godtyckligt
av appen.

Render kräver MONGODB_URI i respektive tjänsts Environment. Ange ett eget
databasnamn i URI för varje miljö. Ge åtkomst till rätt databas och
tillåt Render-tjänstens utgående IP-adresser i Atlas. Dela aldrig URI:n
med klienten eller i loggar. Servern skapar ett unikt ägarindex och ett
TTL-index i sessions. Servern nekar åtkomst direkt vid utgång även om
MongoDB raderar dokumentet senare. Använd en serverinstans per miljö.

Lokalt utan MONGODB_URI används SQLite i .data. Testa processbyte genom att
starta en tom MongoDB 8 på 127.0.0.1:27027 och köra
`npm run build && TEST_MONGO=1 npm test`. CI startar en separat MongoDB.
Provet startar två serverprocesser i följd utan gemensam lokal disk.

Kör `npm test` för Socket.IO-testerna. Kör `npx playwright install chromium`
en gång eller sätt CHROMIUM_PATH till en installerad Chromium.
Kör sedan `npm run build && npm run e2e` med portarna 3000 och 4173 lediga.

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

### Provspel i dev efter merge

Det finns ingen separat förhandsmiljö. Varje ärende byggs på en egen gren
och mergas till `dev` när lint, build, enhetstester och e2e är gröna.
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

Lokalt används SQLite om `MONGODB_URI` saknas. Både SQLite och MongoDB
avvisar föråldrade uppdateringar via `Store.save`. Testet i
`server/src/store.test.ts` verifierar att den senast sparade versionen
går att läsa via `Store.find` efter en avvisad skrivning.

Kör `npm run build` före `TEST_MONGO=1 npm test` med en isolerad
MongoDB 8 på 127.0.0.1 port 27027. Då ingår även kontroll av Render-start
och återställning efter processbyte. Se [testmatrisen](docs/TEST_MATRIX.md)
för kompletterande enhetstester på mobil och TV.
