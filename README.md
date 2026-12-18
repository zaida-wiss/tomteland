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
