# tomteland
spela med dina vänner

## TV och två mobiler (#2)

Använd Node enligt .nvmrc och kör `npm ci` följt av `npm run build`.
Starta backend med `npm start` på port 3000 och kör
`npm run dev -- --host 0.0.0.0` i en annan terminal på ett betrott nätverk.
Öppna Vites nätverksadress på TV:n så att QR-koden pekar på en adress som
mobilerna når. Skanna med två mobiler och tryck på Ring i klockan på TV:n.
Antal klockslag ska ändras på alla tre skärmar. Varje mobil får en egen testkod.

Prototypen lagrar rummen i minnet. När TV:n kopplas från upphör rummet.
En återansluten mobil får en ny kod. Fasta identiteter och beständighet ingår
i senare ärenden.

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
