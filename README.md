# tomteland
spela med dina vänner

## TV och två mobiler (#2)

Använd Node enligt .nvmrc och kör `npm ci` följt av `npm run build`.
Starta backend med `npm start` på port 3000 och kör
`npm run dev -- --host 0.0.0.0` i en annan terminal på ett betrott nätverk.
Öppna Vites nätverksadress på TV:n så att QR-koden pekar på en adress som
mobilerna når. Skanna med två mobiler och tryck på Ring i klockan på TV:n.
Antal klockslag ska ändras på alla tre skärmar. Varje mobil får en egen testkod.

### Sessioner (#3 och #7)

Samma webbläsarprofil återansluter med en tillfällig identitet. Den som
öppnar samma rum i en ny flik tar över anslutningen. De fyra platserna
reserveras även under avbrott. Rummet löper ut 72 timmar efter att det
skapats eller efter senaste klocksignalen. Omladdning, ping och
återanslutning förlänger inte tiden. Blockerad webbläsarlagring begränsar
återanslutning till den öppna fliken.

Render kräver MONGODB_URI i respektive tjänsts Environment. Ange separata
databasnamn i URI för preview och dev. Ge åtkomst till rätt databas och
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
Render tillåter det ursprunget för både polling och WebSocket. En tillfällig
Vercel-adress får därför inte ansluta till dev-servern.

Efter `npm ci --include=dev` och `npx playwright install chromium` körs
`npm run lint && npm run build && npm test && npm run e2e` lokalt.
`EXPECTED_SHA=$(git rev-parse HEAD) TEST_DEV=1 npm run e2e` testar de publicerade adresserna utan lokala servrar.
Kontrollera även att båda tjänsterna har driftsatt aktuell revision.
Ett grönt test mot en äldre dev-version verifierar inte PR-koden.

### Förhandsmiljö före merge

Vercel och Render har separata projekt för den gemensamma grenen
`preview`. Publicera den granskade PR-grenens senaste commit med
`git push origin HEAD:refs/heads/preview`. Publicera bara betrodd kod.
Samordna en PR i taget. Kontrollera att föregående PR är klar före byte.
Om Vercel inte automatiskt publicerar preview-grenen, driftsätt samma
commit i projektet tomteland-preview-zw. GitHub Actions kontrollerar
revisionerna och kör Playwright mot förhandsmiljön. Efter merge körs
hela drifttestet igen på dev-adresserna med merge-commitens SHA.

### Beständig lagring och verifiering

På Render behöver varje tjänst en hemlig `MONGODB_URI` med databasnamn.
Använd separata databaser och användare för preview och dev, med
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
