Bygg designen för ett webbspel som heter **Tomteland**: ett socialt julmysterium med en gemensam TV-skärm och privata mobiler. Allt på svenska. Jag vill se hur du designar spelet så att vi kan hämta det bästa därifrån. Gör en klickbar prototyp med de viktigaste vyerna på **TV (16:9, liggande)** och **mobil (stående)**, med påhittade men fiktiva nissar och texter. Använd inga riktiga personer eller foton.

**Gör i första hand:** (1) TV: startsida, lobby med QR, "lär känna nissarna", ett minispel (Would you rather), Nisseauktionen, final. (2) Mobil: anslut och ta foto (flytta, zooma och vrid fotot med fingrarna i nissens ansiktshål), "Du är … Jag är redo", tyst mobil medan TV:n berättar, Would you rather-placering, detektivboken (kartor, strykning, misstankeskala), gissning. Håll ramen på TV:n identisk mellan vyerna.

**Viktigast att få rätt, i ordning:** känslan och stilen · minimalism, ett fokus per skärm · samspelet TV + mobil · detektivboken · tillgänglighet.

**Absolut krav:** allt som går att styra med fingrar ska göras med gester direkt på skärmen (zooma, flytta, vrida, dra och släppa), aldrig med reglage eller skjutreglage. Det ska alltid finnas ett alternativ med tryck.

Nedan kommer allt vi har bestämt. Det som står under "Öppet" är inte bestämt: hitta gärna på förslag där, men märk dem tydligt som förslag.

---

## UX i korthet (översikt, i prioritetsordning)

1. **Ett fokus per skärm, en huvudknapp.** Stora ytor, få ord, symboler före text. Tre informationsnivåer: kräver uppmärksamhet nu (stor, guld), behövs för att följa spelet (fast plats), diskret (liten, dämpad).
2. **Fingrar före reglage.** Zooma, flytta, vrida och dra och släppa direkt på skärmen, till exempel fotot i starten. Aldrig skjutreglage. Alltid ett tryckalternativ.
3. **TV och mobil har olika roller.** TV:n är gemensam och berättar. Mobilen är privat och blir nästan tom medan TV:n talar: bara löpande textning, plus små symbolknappar för Pausa och Lämna.
4. **Samma ram på TV:n hela spelet.** Rundmärke uppe till vänster, spelarkort uppe i mitten, TV-val uppe till höger, berättaren nere till vänster, innehåll i mitten.
5. **Ingen stress.** Vanliga val har ingen tidsgräns. Alla måste vara klara innan det går vidare. Paus är alltid möjlig.
6. **Hemligt först, avslöjande tillsammans.** Alla placerar och bjuder samtidigt och privat. TV:n avslöjar sedan för alla på en gång.
7. **Tillgängligt.** Färg aldrig ensam, stora tryckytor (minst 48 px), tydlig kontrast, reducerad rörelse, textning på allt som sägs.
8. **Mysigt och lekfullt.** Varm vinternatt, berättarens humor, glada nissar. Aldrig läskigt.

# Tomteland – underlag till Lovable

Sammanställt 2026-12-20 ur `GAME_SPEC.md`, `docs/DECISIONS.md`, `docs/design/DESIGN_SYSTEM.md`, `docs/design/CHARACTERS.md`, `docs/design/BAKGRUNDER.md`, `GLOSSARY.md` och ägarens referensbilder i `docs/design/referens/`. Där äldre text och senare beslut står emot varandra gäller det senaste beslutet. Det som är öppet står sist och är inte beslutat.

---

## 1. Vad spelet är

Ett **kontofritt, socialt julmysterium i webbläsaren**. En **gemensam TV** visar berättelse och gemensamma moment. Varje spelare har en **privat mobil** (eller surfplatta). Mys, humor, glädje och detektivkänsla. **2–30 spelare**, **30 färdiga spelarnissar**. Gratis drift, inga AI-anrop under spelet. Svenska. Tre jargonglägen: barnvänligt, traditionellt, busigt. Det finns också barnläge och vuxenläge för föremål och motiv (se avsnitt 5).

Ägarens mål: tecknad, verklighetstrogen, mysig julstil. Skärmen ska vara **minimalistisk**: stora fina ytor för spelet, få knappar, lite text. Hellre symboler än ord.

---

## 2. Spelets gång, från start till avslöjande

1. **Startsida (TV).** Titeln "Tomteland", knappen *Starta spel* (röd) och *Så spelar ni* (grön), kugghjul uppe till höger. Varje nytt spel får ett eget rum med unikt spelnummer.
2. **Lobby (TV).** Träskylt "Skanna med mobilen" med QR-kod, spelnummer och webbadress. Texten "3 av 4 spelare". Nissarna står i rad med namnskyltar. Knappen *Starta spel*.
3. **Anslutning (mobil).** Via QR, länk eller spelnummer. Man väljer en förvald nisseprofil eller tar ett **frivilligt foto** som monteras i nissens ansiktshål (utan AI). Nissen tilldelas slumpmässigt, ingen dubblett. 🎲 slumpar nisse.
4. **Tilldelning.** Varje spelare får roll, hem och minst en relation till en bybo. Ett lekfullt **privat situationsquiz** (till exempel "Hur skulle du göra? Gör en plan / Ber om hjälp / Improviserar"). Svaren är privata och spelarens fiktiva profil döljs även för spelaren själv till finalen.
5. **Introduktion.** Berättaren (en alv) presenterar byn. TV:n visar en stor porträttram med varje nisse, namn och roll, och en spelarpanel med status (✓ Redo / ⌛ Väntar). Mobilen: "Du är Tindra", roll, knappen *Jag är redo*.
6. **Tio platser, ett minispel per plats.** De tio minispelen **ersätter de fem huvudrundorna**. Platsernas ordning slumpas, **första platsen är fast** och har minispelet **Would you rather**. Minispelen slumpas till platserna, alla tio är olika. Ledtrådar kommer före eller efter minispelet, aldrig under.
7. **Mysteriet larmas** av en slumpad bybo i slutet av första rundan.
8. **Auktion efter första minispelet** (Nisseauktionen, se 7).
9. **Efter sjätte minispelet** låses den första gissningen upp.
10. **Final efter tionde minispelet.** Opinionsunderlaget fryses, slutna finalbud, alla lämnar sin slutgissning hemligt och samtidigt, avslöjandet förklarar sambanden.

Regler som gäller hela vägen:
- Inget går vidare förrän **alla som behövs** har slutfört momentet. Vanliga val har ingen tidsgräns.
- Ingen vald speltid. En neutral berättarröst binder ihop momenten.
- Ingen permanent historik och minimal lagring. Sessionen sparas **72 timmar** från senaste aktivitet och man återansluter automatiskt.

---

## 3. Mysteriet

- Huvudhändelsen slumpas bland fyra typer. En skyldig, ett **föremål**, en **plats** och ett **motiv** väljs vid start och **låses**. Sanningen exponeras aldrig för spelarna eller i publika filer.
- En gissning har **fyra kategorier**: skyldig, föremål, plats, motiv. Alla fyra ska vara rätt.
- **Skyldig:** någon av spelarnissarna.
- **Motiv (samma sex i alla mysterier och båda lägena):** girighet, hämnd, rädsla för att åka dit, avund, skam, misstag.
- **Föremål:** åtta per läge, specifika för mysteriet. Barnläge, förslag: pepparkaka, lykta, band, korg, släde, julstjärna. Vuxenläge, förslag: järnspett, snörstump, glögg med något i, brevöppnare, tung ljusstake, spikad pepparkaksform. Listorna är förslag.
- **Plats:** tio platser. Sex har bakgrundsbild: byn, gamla biblioteket, skogsstigen, tomteverkstaden, frusna sjön, kyrkan. Torget och pepparkaksbageriet nämns men saknar bild.
- **Ledtrådar:** de första visar **alibin** och snävar in skyldig. Föremål, plats och motiv ska vara svårare. Ledtrådar om egenskaper (hårt, mjukt, kantigt) är ett förslag. Varje egenskap ska dela en kategori ungefär 33–67 %.
- **Lösbarhet:** efter sjätte minispelet ska den tidiga gissningen vara en **riktig chansning på cirka 10 %**. Efter tionde ska **exakt en lösning** återstå. Alla avgörande ledtrådar ska kunna hittas gemensamt, så privata ledtrådar ger försprång men är aldrig nödvändiga. Verifierbara fakta skiljs från rykten. Slumpad ordning får inte göra lösningen tydlig före sjätte.
- Mystery Creator och Validator specificeras separat.

---

## 4. Gissning och vinst

- **Gissningar är gratis.** Spelaren har två försök: **ett efter sjätte minispelet** och **det sista i finalen** (förseglat, hemligt, samtidigt).
- Tidig gissning: rätt avslutar spelet direkt med vinst. Fel visar bara **hur många delar som var rätt**, aldrig vilka eller kombinationen.
- Efter en fel tidig gissning har spelaren bara finalgissningen kvar. Man kan fortsätta spela minispel och tjäna tomtepengar, men inte vinna efter två fel.
- Finalen: ingen återkoppling före avgörandet. **Högst en vinnare**: korrekt lösning, vid flera korrekta högst saldo av tomtepengar, vid lika saldo ett kort utslagsminispel (upprepas till en ensam vinnare). Ingen korrekt lösning betyder ingen vinnare.
- Poängställningen räknas i tomtepengar men avgör inte ensam vem som vinner.

---

## 5. Detektivboken (privat, mobil)

Separata flikar/vyer:
- **Geografisk karta:** upptäckta platser och gruppens aktuella position.
- **Relationskarta:** nissarnas profilbilder länkade med linjer. Relationstyper skiljs även utan färgseende (form/mönster/symbol).
- **Karaktärer, bevis, ledtrådar, egna anteckningar.**
- **Stryk** nissar, föremål, platser och motiv. Markera misstankar på en dragbar skala (med tillgängligt alternativ). Alla börjar neutralt.
- **Egen misstankemätare** som uppdateras live och inte har någon mekanisk effekt. Ingen gemensam anklagelse.
- **Opinionskollen:** sammanställer aktiva misstankar per kategori, inte strykningar, utan namn eller rätt svar. Öppnas efter sjätte minispelet.
- Privat data syns bara för rätt spelare. Man får prata, ljuga och dela muntligt men inte visa sin skärm (utom i tysta moment).

**Samtal med bybor:** bybor har egen pratstil och ringer endast avsedd mobil. Uppgifterna kan vara sanna eller falska. **Två lyssningar totalt**, ett missat eller avvisat samtal förbrukar den första. Frivillig privat anteckning. Ett köpt utgående samtal per spelare är en chansning, inte en garanterad fördel.

---

## 6. Tomtepengar

- Valutan heter alltid **tomtepengar** (aldrig "ekonomi"). Visas som 🪙 + siffra.
- **Start 0.** Tjänas genom prestation och samarbete, inte personlighetsbeteende.
- Minispel: **pott 50 tomtepengar per spelare**, delas ut efter hela minispelet (40/30/20/10 %). Den som inte är med får inget och bidrar inte till potten. Bara anslutna spelare räknas.
- Tomtepengar används till **fördelar** (auktion) och sabotage. Gissningar kostar ingenting.

---

## 7. Minispel och auktion

**Minispel 1: Would you rather** (åtta frågor, fyra svarsalternativ per fråga)
- Per fråga placerar alla samtidigt (hemligt) **sin egen nisse** i det svarsalternativ som stämmer med hen. De placerar också **en slumpad, unik nissekompis** i den ruta de tror att kompisen valde. Ingen får sig själv, ingen får samma nisse som någon annan.
- Avslöjandet: alla ser var alla ställde sig. Sedan visas träffarna. **Rätt gissning ger 50 tomtepengar till båda**, den som gissade och den som blev gissad. Sedan nästa fråga.
- Svaren styr i det tysta rollfördelning (den som motsätter sig minst får uppgiften), lagblandning (lagen blandas så att de har olikheter) och slumpen när ingen är okej. Mycket pengar i första spelet är avsiktligt, så att auktionen går att bjuda i.

**Julcharader:** en nisse gestaltar en privat julfras utan ord, de andra gissar högt. Den som gestaltar markerar vem som gissade rätt först. Servern avslutar efter 45 sekunder utan pris om ingen markeras. Fem fraser per jargong, lottas utan upprepning. Taket för antal omgångar är satt så att **alla lag får lika många omgångar** (minst två var). Lagspel vid udda antal spelare är beslutat; oavgjort mellan lag ger en kort omtävling.

**Andra namngivna minispel:** rita-gissa, **Nisserace** (rörelsestyrt, på skridskor, mobilens sensorer), Tomtegröt och Snöstorm (som sabotage). Rena nöjesmoment tillåts. **Nio olika minispel utöver Would you rather behövs** och de flesta är inte skrivna än.

**Nisseauktionen (sluten auktion):**
- Hålls efter första minispelet. **Alla bjuder samtidigt**, ingen ser de andras bud. Högsta bud vinner och **vinnaren betalar sitt eget bud**.
- Det som säljs är **fördelar**: att styra vem som gör en utmaning, att slippa en utmaning, och sabotage mot en annan spelare. Mottagaren av sabotage får veta avsändaren. Sabotage påverkar bara minispel, aldrig bevis eller lösning.
- Den som pekas ut kan **köpa sig fri för 200 % av det vinnande budet**.
- Före auktionen ges en antydan om nästa tävling ("Nästa tävling kräver stadiga händer"), inte full instruktion. Föremålen visas på podier med namnskyltar och det valda lyser. "Högsta bud: 30 tomtepengar" står på en röd skylt.
- Köpta effekter ska fungera som utlovat, inga oväntade extrakostnader.

---

## 8. Paus, avbrott och utträde

- Vem som helst kan pausa direkt. Nätavbrott under tävling **pausar alla**.
- Återstart: knappen **Starta**. Den kräver en **strikt majoritet av samtliga spelare**, inklusive frånkopplade.
- Före varje minispel trycker alla **Redo**. Alla aktiva måste vara redo, eller så väljer en strikt majoritet *Starta ändå* (de som inte är redo följer som åskådare).
- Återvändare kan följa pågående tävling som åskådare och gå in efteråt.
- **Lämna spelet** är permanent, kan bara väljas av spelaren själv och kräver bekräftelse. Spelarens privata ledtrådar, anteckningar och pengar försvinner ur spelet, men nissen stannar kvar i berättelsen och som möjlig skyldig. Mysteriet ändras inte.
- Fysisk förflyttning räknas inte som frånkoppling.

---

## 9. Hur det ska se ut

### Stil (gäller allt)
**Tecknad på ett verklighetstroget sätt**, mjukt målad, filmisk vinternatt i en skandinavisk julby: nattblå himmel med stjärnor, norrsken, fallande snö, varma lyktor och fönsterljus, röda trähus med vita knutar, snötyngda granar, ljusslingor. Mysigt och lite mystiskt, aldrig läskigt. Ingen annan stil blandas in.

**Palett:** julröd `#8B1E20`, grangrön `#234B35`, guld `#D4A64A` (ljust guld `#FFD36B` för uppmärksamhet), trä `#59351F`, pergament `#F3DEB3`, vinternatt `#142C50`, varm vit `#FFF7DB`.
**Typsnitt:** kraftig serif med guldskuggad titeltext (som i referensbilderna). Tills vidare Georgia/serif.

### Tre informationsnivåer (TV och mobil)
1. **Kräver uppmärksamhet nu:** stor, ljus guld/vit mot mörkt. Aldrig mer än ett i taget (nedräkning, "Din tur", huvudknappen).
2. **Behövs för att följa spelet:** normal storlek, på fasta platser (rundmärke, spelarlista, titelskylt).
3. **Diskret:** liten och dämpad, syns först när man söker (TV:ns knappar, pausa, version).

**Ett fokus per skärm. En huvudknapp per skärm. Mitten är för spelet**, ramen tar högst en femtedel.

### Färgroller (en sak per färg, aldrig ensam bärare)
| Färg | Betyder | Alltid tillsammans med |
|---|---|---|
| Ljust guld `#FFD36B` | uppmärksamhet, huvudknapp, vald | – |
| Ljusgrön `#6FD07F` | klar / ansluten | ✓ |
| Orange `#FFB347` | väntar | ⌛ |
| Korallröd `#FF6B5E` | varning / frånkopplad / lämna | symbol |
| Text på skylt: trä `#59351F` på pergament, rubrik julröd | | |

### TV-skärmen med spelramen (samma ram genom hela spelet, bara mitten byts)
- **Uppe till vänster:** liten röd skylt med rundmärke, till exempel "Runda 3 av 5" (ska bli plats/minispel x av 10).
- **Uppe i mitten:** kompakt **spelarlista som alltid syns**. Varje spelare är ett **stående kort**: rad 1 stor profilbild i **rund guldram**, rad 2 anslutningsprick (grön/röd) före namnet, rad 3 🪙 med siffra och en **symbol med siffran (0–2) för antal gissningar kvar**, grånad om inga är kvar. Mest tomtepengar överst, **placeringsnummer** i kanten. Upp till 30 spelare syns som små porträtt i ett rutnät som växer. Den stora spelarpanelen visas bara i lobbyn och mellan minispel.
- **Uppe till höger:** TV:ns val som diskreta symboler: ⏸/▶ ⏭ ↻ ⏹ 🔊, med förklaring vid hovring.
- **Nere till vänster:** **Berättaren**, en alv, står fast hela spelet. Fyra alvar finns (2 kvinnliga, 2 manliga), en slumpas per spel. Spetsiga öron och liten spetsig mössa, ingen tomteluva. Vänliga och lite högtidliga. Munnen kan öppnas när den talar.
- **Mitten:** berättelse, minispel, nedräkning, val. En **titelskylt** med spelets namn och en rad instruktion på pergamentremsa.
- **Längst ner i mitten i lobbyn:** QR-kod med rumsnummer och webbadress.
- **Paneler är frostat glas**, inte pergament eller trä: `rgba(13,32,62,.28–.46)`, `backdrop-filter: blur(14–18px)`, tunn ljus kant `#ffffff38`, ingen tjock ram. Ljus text `#fff7db`, rubriker guld `#ffd98a`. Bakgrundsbilden ska synas igenom. Snö och lyktor ligger i bakgrundsbilderna, inte som ramdekor.
- **Bakgrunder:** en miljö per plats, mörk lugn mitt så att text blir läsbar, plus en mörk toning över. Byn används i lobby, introduktion, final och startsida.
- **Säker yta:** allt viktigt inom innersta 90 %. Brödtext minst cirka 28 px och rubriker minst cirka 48 px vid 1080p. Läsbart på håll, kort text.

**TV-vyer enligt referensbilderna:**
- *Startsida:* stor tecknad titel med snö på bokstäverna och järnek, två stora knappar med guldkant, nattby med norrsken, julgran, bageri, förstoringsglas och kuvert med sigill.
- *Lobby:* QR-skylt i trä till vänster, tre eller fler nissar i rad med namnskyltar, "3 av 4 spelare", stor röd *Starta spel*.
- *Lär känna nissarna:* stor porträttram med nissen, namn och roll, miljöbild, spelarpanel med rad per nisse och statuspiller. Berättaren till vänster med en pergamentlapp som säger vad som ska göras.
- *Nisseauktionen:* träskylt med titel och instruktionsremsa, tomtefar med klubba i mitten, tre föremål på podier, det valda lyser, "Högsta bud" på röd skylt, nissarna i guldramar längst ned.

### Mobilen (privat, responsiv, stående)
- Samma stil, men **ingen fast spelarpanel**. Titelskylt uppe.
- **En enda huvudknapp längst ned, guld, kort text** ("Klar", "Nästa", "Jag är redo"). Minst 48 px tryckyta, helst mycket större.
- Övriga val (pausa, lämna, detektivbok, gissa) är **diskreta symbolknappar** med tillgängligt namn. Grönt betyder bara klar/ansluten (✓), rött varning eller lämna. Ingen bakåtpil förrän navigeringen är beslutad.
- Egen nisse visas stor. Saldo som 🪙 + siffra, aldrig ordet "tomtepengar".
- **Tyst mobil medan TV:n berättar:** när TV:n går igenom regler eller berättaren talar är mobilen så tom som möjligt, inga knappar, bara löpande **transkription** av det TV:n säger. Samma under pågående minispel (gissning är då stängd). Kvar: små symbolknappar för Pausa och Lämna (Lämna med kontrollfråga). Under minispel finns bara Lämna.
- **Mobilvyer i referensen (bild inte sparad, innehåller foto):** kameravy med ram och *Ta foto* (ansiktet blir en nisse), ett val med tre stora gröna knappar med ikon under en pergamentfråga, och nissevyn "Du är Tindra" med roll och *Jag är redo*.
- Mobilen vibrerar/ljuder vid "Redo" och använder skärmlås (Wake Lock) så att den inte slocknar.

### Nissarna
30 färdiga, unisex, tecknade barnnissar (inga skägg på nya), korta rundade sagoproportioner med stora huvuden, samma ansiktsplacering, framifrån, neutral pose. Spetsig luva med pälskant överst, spetsiga öron, halsduk/krage, kappa vars mönster matchar luvan. Varje nisse har ett **avlångt hål för ansiktet** där spelarens foto syns genom hålet. Två vyer: hela nissen (`full`, till exempel lobbyn) och från axlarna upp (`face`, spelarlistor). Interna namn visas inte som spelarnamn (exempel: Kanel, Gran, Knäck, Snö, Lingon, Peppar, Stjärna, Frost, Mistel, Kotte).

### Ljud
Förinspelade röster, textning på allt som sägs. TV har gemensamt ljud. Mobilens berättarröst är **av som standard**. Separata volymer. Egen traditionellt klingande julsång. Alternativ till ljudledtrådar.

### Tillgänglighet
Text minst 4,5:1 kontrast (stor text 3:1), ikoner och kanter minst 3:1. Färg aldrig ensam. Alla symboler har `aria-label`. Respektera `prefers-reduced-motion`. Synligt fokus. NPF-vänligt: stora tryckytor, få saker i taget, repeterbara instruktioner. Tillfälliga ledtrådar visas inte igen i vuxenläge.

### Symboler
▶ fortsätt · ⏸ pausa · ⏭ hoppa över · ↻ börja om · ⏹ avsluta · 🔊/🔇 ljud · 🪙 tomtepeng · ✓ redo · ⌛ väntar · 📷 egen bild · 🎲 slumpa nisse · 👍/👎 röst · ✋ protest. Emoji är tillfälliga och ska bytas mot ritade ikoner i samma stil.

---

## 9b. Hur det ska kännas och upplevas

- **Mysigt, varmt, lite hemlighetsfullt.** Som att sitta runt en brasa en vinterkväll med en spännande saga. Aldrig läskigt, aldrig stressigt.
- **Gemensamt och socialt.** TV:n är byns torg där alla tittar åt samma håll. Mobilen är den egna lilla hemligheten i handen. Det bästa händer *mellan* människorna: skratt, viskningar, "det var du!", vilseledning, misstänksamma blickar.
- **Lugnt tempo, ingen stress.** Vanliga val har ingen tidsgräns. Rörelse och ljud sparas till de stunder som verkligen ska märkas.
- **Lekfullt och roligt.** Busiga detaljer, humor i berättarrösten, glada och uttrycksfulla nissar. Det ska kännas som att man själv är en nisse i byn.
- **Detektivkänsla.** Man ska känna sig smart när man stryker alternativ, jämför ledtrådar och får ihop sambanden. Finalen ska ge ett "aha".
- **Rättvist.** Alla, barn som vuxna, ska hänga med och ha en chans. Ingen blir utpekad eller förödmjukad av spelet.
- **Enkelt att hänga med i.** En sak i taget, stora ytor, få ord. En ny spelare ska förstå vad som gäller på några sekunder.

**Vad som är viktigast (prioritetsordning, och vad Lovable ska lägga mest kraft på):**
1. **Känslan och stilen på TV:n och mobilen.** Lobby, nissarna, bakgrunderna, berättaren och minispelens tydlighet.
2. **Minimalism och ett fokus per skärm.** Hellre tomt och stort än fullt och litet.
3. **Det sociala samspelet TV + mobil**, särskilt Would you rather, auktionen och finalen.
4. **Detektivboken** på mobilen (kartor, strykning, misstankeskala).
5. **Tillgänglighet** (kontrast, stora tryckytor, symboler, reducerad rörelse).
6. Resten (paus/återanslutning, kringfunktioner) får vara enkla i en första version.

## 9c. Fingerstyrning utan reglage (ägarens krav 2026-12-20)

**All styrning som går att göra med fingrar på skärmen ska göras direkt på skärmen med gester, inte med reglage, skjutreglage, plus/minus-knappar eller rullgardiner.**
- **Zooma** med två fingrar (nyp/spreta). Gäller till exempel kartor, relationskartan och bevisbilder.
- **Vrida** med två fingrar.
- **Flytta** genom att dra med ett finger.
- **Placera** genom att dra och släppa: nissar i svarsrutor i Would you rather, strykning och markering i detektivboken, föremål, bud.
- **Fotot i starten:** när spelaren tar sitt foto flyttar, zoomar och vrider hen bilden **direkt med fingrarna** så att ansiktet hamnar rätt i nissens ansiktshål. Inga reglage.
- Misstankeskalan i detektivboken dras med fingret direkt på nissen eller kortet. Ett tillgängligt alternativ (till exempel tryck för att stega) ska finnas för den som inte kan dra.
- Gester ska ha **stora träffytor**, mjuk respons och tydlig återkoppling (nissen "lyfts", hålet lyser när man är rätt). Ingen gest får vara det enda sättet: det ska alltid gå att göra samma sak med tryck eller tangentbord.

## 10. Öppet, inte beslutat (hitta inte på, markera som idé)

- De nio andra minispelens innehåll, och exakta regler för rita-gissa, Nisserace och sensorfallback.
- Namn och bilder för de fyra platser som saknas av tio.
- Flikindelning och navigering i mobilen, kartlayout.
- Exakta priser för fördelar, lika bud, lägsta bud, hur länge en köpt fördel gäller.
- Hur lång kvällen blir med tio minispel.
- Storlekar och siffror i spelarrutnätet vid många spelare.
- Mobilens exakta utseende under minispel och finalbudgivning.
- Hosting, gratisnivåer och sessionsidentitet.

## 11. Äldre text som är ersatt (undvik i designen)

- Fem huvudrundor, "Runda 3 av 5" i referensbilderna, ersätts av tio platser/minispel.
- "2–4 spelare" på startsidan i referensbilden, beslutet är 2–30.
- Gissningsavgift på 20 tomtepengar och två gissningar under spelet, ersatt av gratis gissning, en under spelet och en i finalen.
- Pergament- och trä-skyltar som panelstil, ersatt av frostat glas (trä och guld finns kvar i bakgrundsbilder och referenser).
- Grå nissemallar i Would you rather, ersatta av att alla visas vid avslöjandet.
- Startsaldo 150, ersatt av 0.
