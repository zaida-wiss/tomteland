# Sessioner och lagring

[Till projektet](../README.md)

## Sessioner (#3 och #7)

Samma webbläsarprofil återansluter med en tillfällig identitet. Den som
öppnar samma rum i en ny flik tar över anslutningen. De fyra platserna
reserveras även under avbrott. Rummet löper ut efter 72 timmar utan
spelaktivitet och senast tio dygn efter att det skapades. Äldre rum som
saknar skapandetid behåller sin befintliga sista giltighetstid. Omladdning, ping och
återanslutning förlänger inte tiden. Blockerad webbläsarlagring begränsar
återanslutning till den öppna fliken.

## Lokal lagring och rensning (#178)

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
