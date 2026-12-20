> **STATUS: FÖRSLAG, INTE BESLUT (hämtat 2026-12-20).** Frågorna är egna och inte validerade. Beslut i `docs/DECISIONS.md` och `docs/specs/WYR_SPEC.md` gäller före detta förslag där de skiljer sig: 8 frågor per spel dras ur en bank om 32 (åtta grupper × fyra varianter), fem svarsrutor, svar om ungefär en mening, genererade bilder som bildstöd.

# Would you rather: frågeförslag med Big Five (fem rutor)

**Status:** förslag, inte beslut. Inga kodändringar. Egna frågor, inte validerade.

## Så har jag läst dig

Fem svarsrutor per fråga, en per Big Five-drag. Det sjätte stället på skärmen är nissarna som man drar och släpper in i rutorna. Gissningen på den slumpade nissen sker på samma sätt, genom att dra nissen till den ruta man tror att hen valde. Säg till om jag har fel.

**Konflikt med beslut:** beslutet 2026-12-20 säger fyra svarsalternativ (fyra symbolrutor) per fråga. Fem rutor har Zaida sedan beslutat, och de står i PR 157, som ersätter detta i `docs/DECISIONS.md` Designspecen kan behöva uppdateras. Jag har inte ändrat något själv.

## Vad forskningen säger

- **Big Five** är den modell som har störst forskningsstöd: Öppenhet, Plikttrogenhet, Extraversion, Vänlighet och Neuroticism (här vänt till “Lugn”, alltså känslomässig stabilitet). NEO PI-R har sex underdrag per drag, till exempel för Extraversion värme, sällskaplighet, självhävdelse, aktivitet, spänningssökande och positiva känslor ([NEO PI-R](https://en.wikipedia.com/wiki/NEO-PI), [DeYoung m.fl. 2007](https://www.cs.uky.edu/~sgware/reading/papers/deyoung2007between.pdf)).
- **Fria frågor finns.** IPIP är offentlig egendom, och IPIP-NEO-120 mäter 30 underdrag med fyra frågor vardera ([IPIP](https://en.wikipedia.org/wiki/International_Personality_Item_Pool), [IPIP-NEO-120](https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/1/163537/files/2023/07/IPIPNEO120.pdf)). Jag kunde inte öppna den exakta frågelistan här, så frågorna nedan är mina egna och inte hämtade från IPIP.
- **Färgmodellen (blå, grön, gul, röd) har svagt stöd.** Den liknar DISC: samma resultat vid omtest, men svag på att mäta fyra skilda typer och på att förutsäga prestation. Data passar Big Five-kombinationer bättre, och mycket av det positiva underlaget kommer från dem som säljer testen ([DISC, Wikipedia](https://wikipedia.com/wiki/DiSC), [Truity (säljare)](https://www.truity.com/public/documents/TechReport-DISC.pdf)). Fyra färger passar dessutom inte fem drag, så jag föreslår inga färger som mått.
- **Tvingat val har en svaghet.** När man bara får välja en ruta av fem blir svaren relativa: summan av en spelares poäng är alltid densamma. Då går det dåligt att jämföra två personer exakt (Hicks 1970, Meade 2004, enligt sekundärkällor jag inte öppnat i original). Det finns särskilda poängmodeller som lindrar det ([Brown & Maydeu-Olivares 2012, via sammanfattning](https://kar.kent.ac.uk/id/document/14767)). För ett spel räcker det grovt, men det får inte presenteras som riktig personlighetsmätning.

## Frågor (åtta, fem rutor, jultema)

Varje ruta har en symbol och några få ord. Dragen står bara här i dokumentet, aldrig på skärmen. Ordningen på rutorna slumpas per spelare så att ingen ruta är “den bästa”. Alla fem svar är medvetet lika önskvärda.

**Ton:** det ska vara roligt även när det testar. Varje fråga har en lite orimlig vändning (en tomte i skorstenen, en ren som strejkar) så att ingen tänker “jag svarar på ett test”. Alla fem svar ska vara lika roliga att välja, så ingen ruta ser ut som rätt svar.

Drag: **Ö** Öppenhet, **P** Plikttrogenhet, **E** Extraversion, **V** Vänlighet, **L** Lugn.

| # | Situation | Ö | P | E | V | L |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Din tur att berätta en saga för hela rummet. Du... | 🧦 Berättar om en socka som drömmer om att bli kung | 📝 Övar sagan tre gånger framför spegeln i smyg | 🎭 Berättar högt med alla röster, även draken | 🤝 Frågar alla vad som ska hända och låter dem bestämma | 😌 Glömmer slutet, skrattar och hittar på ett nytt |
| 2 | En tomte har fastnat i skorstenen och vinkar. Du... | 🧠 Bygger en rutschbana så att han kan åka ner | 📋 Gör en plan med mått och pilar för att få ut honom | 📣 Ropar ihop hela byn: tomten sitter fast! | 🫶 Sjunger en lugn sång så att han inte blir rädd | ☕ Äter en pepparkaka och väntar, han klarar sig nog |
| 3 | Pepparkakshuset rasar över en tomte. Du... | 🖼️ Säger att det är modern konst | 🧰 Hämtar nya väggar ur lådan | 🎤 Bugar och gör raset till en show | 🍪 Delar ut kakor som tröst till tomten | 😄 Äter en bit av taket och funderar |
| 4 | Du fick en tröja som kliar och blinkar. Du... | 🔧 Syr om den till en gardin åt katten | 🗒️ Skriver upp vem som gav den, för säkerhets skull | 🕺 Går runt i den och visar alla | 💝 Tackar snällt och bär den en stund ändå | 😂 Skrattar åt den och tar det lugnt |
| 5 | Renen vägrar flyga och vill dansa. Du... | 🥕 Testar morötter och discomusik | 📖 Läser bruksanvisningen för renar | 📢 Hejar på renen inför hela byn | 💬 Frågar renen vad den egentligen vill göra | 🛷 Säger “det löser sig” och väntar i soffan |
| 6 | Tomten sitter på din säng och äter dina pepparkakor. Du... | 🌍 Frågar var han har varit och vad som hände med renen | ✍️ Ber honom skriva sitt namn i gästboken | ⏰ Väcker hela huset och ropar: Han är här! | 🥛 Frågar om han vill ha mjölk till | 😴 Säger god morgon, som om det vore normalt |
| 7 | Någon fuskar med en kaka gömd i ärmen. Du... | 🃏 Klappar händerna åt det smarta tricket | 📜 Ber någon läsa upp reglerna högt | 🚨 Ropar “FUSK!” så att hela rummet hör | 🕊️ Låter det vara så att ingen blir ledsen | 🤷 Blir inte arg och spelar vidare |
| 8 | Du lagar julmat åt tomtar med konstiga önskemål. Det blir... | 🍕 Pepparkakspizza med lakrits och glitter | 🧾 Farmors recept, exakt till gram | 🥳 En fest för hela byn med trummor | 🍽️ Något som alla tomtar kan äta | 🥣 Det som råkar finnas hemma |

## Hur svaren används (förslag)

- **Poäng:** antal gånger spelaren valt varje drag, 0 till 8, summan är 8.
- **Olikhet för lagen:** summan av skillnaderna mellan två spelares poäng på de fem dragen. Lagen blandas så att varje lag får stor olikhet.
- **Skydd (ingen tvingas visa upp sig):** för att uppträda inför andra räknas bara att spelaren valde Extraversion-rutan i fråga 1 eller 2. Valde hen den inte, tas hen inte ut slumpmässigt till uppträdande. Det kan missa den som gärna uppträder men valde en annan ruta, men misstaget går åt det trygga hållet. En enda direkt fråga om uppträdande vore bättre mätt, men ger fyra rutor mindre till de andra dragen.
- Svaren är synliga för alla på TV:n enligt tidigare beslut, så frågorna är lätta och har inget om hälsa, familj eller pengar.

## När frågorna ställs och vad de ska täcka

Zaida har bestämt att det ska vara **åtta personlighetsfrågor, och bara före första minispelet**, och att de ska ge en så bred personlighetsprofil som möjligt. Frågorna på de senare platserna är en annan sorts fråga, om misstankar, där man placerar ut en spelare, och ligger utanför det här dokumentet.

**Bredd:** varje fråga har ett svar för vart och ett av de fem dragen, så alla fem täcks av alla åtta frågor. De åtta grupperna är valda för att visa dragen i olika sorters situationer (stå i centrum, något går fel, en olycka, julklappar, förändring, överraskning, rättvisa, att skapa). Jag har inte kopplat varje grupp till bestämda underdrag (till exempel de sex underdragen per drag i NEO PI-R), så bredden inom varje drag är en bedömning och inte mätt. Det går att göra i nästa steg om du vill.

**Konflikt med beslut:** att frågorna kommer före första minispelet och är åtta stämmer med beslutet 2026-12-20. Att det är fem rutor i stället för fyra gör det inte.

## Frågebank: 32 frågor, åtta dras per spel

**Så fungerar det (förslag):** åtta grupper med fyra varianter vardera, alltså 32 frågor. Varianterna i en grupp prövar samma sak i helt olika situationer. Alla fyra varianter, A till D, står i tabellen nedan. Symbolförslagen i frågetabellen ovan gäller variant A. I varje spel dras **en variant ur varje grupp**, så åtta frågor per spel. Då varierar frågorna från spel till spel, och ingen grupp saknas.

**Fördelning över dragen:** Frågorna behöver inte delas upp på dragen. Varje fråga har fem svar, ett per drag, så varje drag finns i alla frågor (alla 32). Varje spelare får därmed alltid åtta svar fördelade över fem drag, vilken variant som än dras. Det som skiljer grupperna åt är situationen: 1 stå i centrum, 2 något går fel, 3 en liten olycka, 4 julklappar, 5 något ändras, 6 en överraskning, 7 rättvisa, 8 att skapa något.

**Regler för dragningen:** en variant per grupp, slumpad. Slumpa ordningen på de åtta frågorna och på de fem svaren. Undvik samma variant som senast spelades i rummet, så att upprepade spel känns nya.

Symboler saknas för alla 160 svar. Zaida har beslutat att varje svar ska ha en symbol som passar texten, som bildstöd så att det blir lättare för barn att spela. Designspecen säger att symboler inte ska gissas, så de väljs i designarbetet. Emojierna i frågetabellen ovan är mina tillfälliga gissningar, de passar inte längre texterna och är inget förslag.

| Grupp | Var. | Situation | Ö | P | E | V | L |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | A | Din tur att berätta en saga för hela rummet. Du... | Berättar om en socka som drömmer om att bli kung | Övar sagan tre gånger framför spegeln i smyg | Berättar högt med alla röster, även draken | Frågar alla vad som ska hända och låter dem bestämma | Glömmer slutet, skrattar och hittar på ett nytt |
| 1 | B | Du får en mikrofon på julfesten. Du... | Hittar på en jullåt om en ensam potatis | Skriver på en lapp exakt vad du ska säga | Skriker ett jättehej så att granen darrar | Tackar alla som kom, även katten | Håller mikrofonen och säger: öh, god jul |
| 1 | C | Alla ska sjunga en julsång, en i taget. Du... | Sjunger med helt egna ord om en pepparkaksbil | Övar texten tills du kan den baklänges | Vill sjunga först och allra högst | Sjunger duett med kompisen som är nervös | Sjunger så gott det går och vinkar åt publiken |
| 1 | D | Du ska hälsa alla välkomna till kvällen. Du... | Börjar med en gåta om en tomte som gått vilse | Har en lapp, och en reservlapp | Ropar välkomna så att taket lyfter | Hälsar snällt på varje person med namn | Säger hej och hoppas att det räcker |
| 2 | A | En tomte har fastnat i skorstenen och vinkar. Du... | Bygger en rutschbana så att han kan åka ner | Gör en plan med mått och pilar för att få ut honom | Ropar ihop hela byn: tomten sitter fast! | Sjunger en lugn sång så att han inte blir rädd | Äter en pepparkaka och väntar, han klarar sig nog |
| 2 | B | Julgranen faller och rullar ut genom dörren. Du... | Bygger en lyftmaskin av kuddar och snören | Hämtar måttband och verktyg innan du lyfter | Ropar kommandon så att alla hjälps åt | Frågar först om alla mår bra | Säger “det är lugnt” och låter granen vila |
| 2 | C | Lampan går ut på julafton. Du... | Gör skuggdjur på väggen med ficklampan | Hämtar ficklampan som du la i lådan i oktober | Ropar: Alla hit, vi tänder tusen ljus! | Håller den som är rädd för mörkret i handen | Tänder ett ljus och tycker att det är mysigt |
| 2 | D | Det blåser kraftigt, och posten flyger bort. Du... | Skickar posten med en drake i stället | Skriver en lista på varje brev som saknas | Samlar hela byn med ett rop för att jaga brev | Ser till att grannen har värme medan det blåser | Dricker kakao och väntar tills det blåst klart |
| 3 | A | Pepparkakshuset rasar över en tomte. Du... | Säger att det är modern konst | Hämtar nya väggar ur lådan | Bugar och gör raset till en show | Delar ut kakor som tröst till tomten | Äter en bit av taket och funderar |
| 3 | B | Du spiller kakao på en fin duk. Du... | Säger att fläcken är en katt och ger den ett namn | Hämtar trasa och rengöring direkt | Ropar Hoppsan så högt att alla skrattar | Ber värden om ursäkt och torkar tillsammans | Säger “det händer” och torkar i lugn takt |
| 3 | C | Julkakorna blev svarta som kol. Du... | Kallar dem kolkakor och gör glasyr | Läser receptet för att hitta felet | Ber alla smaka ändå, med fanfar | Ger bort de få hela till dem som är hungrigast | Skrattar och sätter in nya kakor |
| 3 | D | Julgransljusen är en trasslig boll. Du... | Gör en ljuskrona av trasslet | Reder ut dem sladd för sladd | Ropar efter hjälpare som en kapten | Hjälper någon annan med deras trassel först | Tar en kopp te och fortsätter sen |
| 4 | A | Du fick en tröja som kliar och blinkar. Du... | Syr om den till en gardin åt katten | Skriver upp vem som gav den, för säkerhets skull | Går runt i den och visar alla | Tackar snällt och bär den en stund ändå | Skrattar åt den och tar det lugnt |
| 4 | B | Du ska välja en klapp till en kompis. Du... | Bygger en present av skrot och gamla sockor | Gör en lista och jämför alla alternativ | Väljer något stort, glittrigt och högljutt | Väljer exakt det som kompisen önskat sig | Väljer något enkelt utan att grubbla länge |
| 4 | C | Du ska slå in en klapp som är en banan. Du... | Slår in den som en rolig figur | Mäter papperet och viker snygga hörn | Får med alla andra att slå in tillsammans | Skriver ett snällt kort som får mottagaren att le | Slår in snabbt, det blir bra ändå |
| 4 | D | Du får tre klappar men får bara öppna en. Du... | Väljer den som låter konstigast när du skakar | Väljer efter korten och att ordningen stämmer | Öppnar högt och visar alla vad det var | Låter någon annan välja först | Väljer den som känns lagom |
| 5 | A | Renen vägrar flyga och vill dansa. Du... | Testar morötter och discomusik | Läser bruksanvisningen för renar | Hejar på renen inför hela byn | Frågar renen vad den egentligen vill göra | Säger “det löser sig” och väntar i soffan |
| 5 | B | Grannen vill ha pizza i stället för julskinka. Du... | Tycker det är genialiskt och vill testa direkt | Frågar om receptet först | Vill hälsa alla grannar på pizzan | Frågar vad resten av familjen vill ha | Tycker att det går lika bra |
| 5 | C | Julen firas i en snögrotta i år. Du... | Är nyfiken och vill se hur grottan ser ut | Gör en packlista med varma kläder | Tar med så många kompisar som får plats | Kollar att alla har det varmt | Tar det som det kommer |
| 5 | D | Tomten kommer en vecka tidigare! Du... | Hittar på en ny plan med konfetti | Skriver ett helt nytt schema | Ropar ut nyheten på gatan | Hjälper dem som blir stressade | Säger “jaha” och dricker kakao |
| 6 | A | Tomten sitter på din säng och äter dina pepparkakor. Du... | Frågar var han har varit och vad som hände med renen | Ber honom skriva sitt namn i gästboken | Väcker hela huset och ropar: Han är här! | Frågar om han vill ha mjölk till | Säger god morgon, som om det vore normalt |
| 6 | B | En tomte knackar på fönstret och har tappat mössan. Du... | Frågar vad han har i säcken | Kollar klockan och skriver upp tiden | Öppnar och ropar hej så att alla vaknar | Frågar om han fryser om huvudet | Öppnar lugnt och säger hej |
| 6 | C | Ett paket på trappen säger “hihi”. Du... | Funderar på vad som kan skratta där inne | Letar efter ett namn på kortet | Visar det för alla grannar | Frågar grannarna vem som saknar det | Tar in det lugnt och säger hihi tillbaka |
| 6 | D | En snögubbe i trädgården har dina stövlar. Du... | Hittar på en saga om hur han fick dem | Undersöker spåren som en detektiv | Ropar på grannarna att komma och titta | Ger honom en halsduk så han inte fryser | Ler åt honom och går in och äter |
| 7 | A | Någon fuskar med en kaka gömd i ärmen. Du... | Klappar händerna åt det smarta tricket | Ber någon läsa upp reglerna högt | Ropar “FUSK!” så att hela rummet hör | Låter det vara så att ingen blir ledsen | Blir inte arg och spelar vidare |
| 7 | B | Någon tar den sista pepparkakan. Du... | Delar den i fyra nya former | Räknar hur många som fått kakor | Säger högt: Hallå, den var min! | Ger bort den så att ingen blir ledsen | Tar en annan kaka |
| 7 | C | Två kompisar bråkar om vem som ropar högst. Du... | Hittar på en ny lek där de ropar åt samma håll | Frågar vilka reglerna var | Ropar Sluta! ännu högre än båda | Lyssnar på båda och frågar hur de mår | Låter dem lösa det själva, du är lugn |
| 7 | D | Någon åker före dig i kön på en pulka. Du... | Gör kön till en lek med pulkor | Påminner vänligt om att det är din tur | Säger rakt ut att du var före | Låter dem åka före, det ser roligt ut | Väntar och bryr dig inte särskilt |
| 8 | A | Du lagar julmat åt tomtar med konstiga önskemål. Det blir... | Pepparkakspizza med lakrits och glitter | Farmors recept, exakt till gram | En fest för hela byn med trummor | Något som alla tomtar kan äta | Det som råkar finnas hemma |
| 8 | B | Du pyntar granen med vad som helst. Det blir... | Strumpor, skedar och en stor gummiand | Pynt i rader, sorterat efter färg | Så mycket ljus att grannarna kisar | Pynt som alla på kvällen har gjort | Det som ligger överst i lådan |
| 8 | C | Du bygger en snögubbe med kompisar. Du... | Gör en snödrake med vingar av grankvistar | Planerar hur stor den ska bli | Pratar högt och bestämmer hur den ska se ut | Ser till att alla får bygga en bit | Bygger i lugn och ro och njuter |
| 8 | D | Du skriver ett julkort till en tomte. Det blir... | Ett kort med en egen vers om renar | Ett snyggt kort, enligt mallen | Ett jättekort med plats för alla hälsningar | Ett varmt kort som får honom att le | Ett kort med bara “god jul” på |

**Samma granskning gäller:** orden är enkla och svaren ungefär en mening, och inget svar nämner ett riktigt minispel. Jag har inte kunnat visa att de fyra varianterna i en grupp mäter samma sak lika bra. Det är en bedömning, och provspel behöver jämföra varianterna. Några svar kan bli för lika i en grupp (till exempel Lugn och Vänlighet i grupp 7), så den gruppen bör följas upp först.

### Avstämning: bygger frågorna på Big Five och testar varianterna samma sak?

- **Struktur (kontrollerad):** i alla 32 rader står svaren i samma ordning, Öppenhet, Plikttrogenhet, Extraversion, Vänlighet, Lugn, och varje fråga har exakt ett svar per drag. Inom en grupp är situationen olika men de fem sorters svar är desamma: ett nytt påhitt (Ö), ordning och plan (P), att ta plats och prata (E), omtanke om andra (V) och att ta det lugnt (L).
- **Innehåll (min bedömning, inte mätt):** jag läste varje svar mot dragets beskrivning i NEO-modellen och bedömer att de flesta pekar rätt. Svagast är Lugn mot Vänlighet i grupp 7 (till exempel “låter dem lösa det”) och “rycker på axlarna” (grupp 5 D), som kan läsas som att man struntar i det. Det går inte att avgöra utan provspel eller att flera personer sorterar svaren utan facit.
- **Det som saknas:** Big Five-frågorna från IPIP eller BFI har jag inte kunnat jämföra med, och beslutsloggen säger att kopplingen till Big Five ännu inte är grillad.

## Krav: barn ska kunna förstå och lyssna

- **Enkla ord och korta meningar.** Varje svar är ungefär en mening. Ingen strikt ordgräns, för roligare går före. Barn som inte kan läsa får svaren upplästa, så läsbarheten är inte det som begränsar. Orden ska ändå vara vardagsord. Situationerna (tomten, renen, pepparkakshuset) är kända för barn.
- **Symbol vid varje svar**, i linje med designspecen (hellre symboler än text), så att den som läser långsamt kan göra gissningar från bilden.
- **Uppläsning utan gräns.** Frågan och varje svarsalternativ kan läsas upp igen så många gånger spelaren behöver, med en egen högtalarsymbol vid frågan och vid varje ruta (tillgängligt namn, enligt designspecen). Det hänger ihop med det beslutade om uppläsning av speltext (frågor och svarsalternativ ingår) och att fasta texter spelas in i förväg. Hårda gränser för antal lyssningar ska inte finnas. Uppläsningen är privat i spelarens egen telefon.
- **Omfattning för inspelning:** 32 frågor och 160 svar blir 192 korta klipp (8 frågor och 40 svar om bara variant A används), och de är en känd uppsättning, så de kan spelas in i förväg. Ändras en formulering måste klippet spelas in igen.
- **Öppet:** vilken ålder spelet ska passa. Jag har inte fått någon åldersgräns, så jag har inte mätt läsbarheten mot en nivå. Ett bättre test än min bedömning är att låta några barn i den åldern läsa eller lyssna och säga med egna ord vad varje svar betyder.

## Granskning av frågorna

**Det här har jag gjort:** läst alla 40 svar en och en för (1) enkla ord, så att barn kan förstå dem, (2) att varje svar bara uttrycker ett drag, och (3) att inget svar är mer önskvärt än de andra. Jag ändrade det som inte höll:

- **Svåra ord** byttes: “peptalk”, “manualen”, “reservdelar”, “modern konst”, “applåderar” och “gästboken” är nu “hejar på”, “bruksanvisningen”, “extra bitar”, “säger att det är konst”, “klappar händerna” och “skriver sitt namn i boken”. Jag höll svaren på högst sju ord då. Den gränsen är nu lindrad enligt Zaida.
- **Lugn blandades ihop med Extraversion.** “Står stilla och väntar” (fråga 1) kan läsas som blyg, alltså lågt på Extraversion. Fråga 1 är därefter bytt (se nedan), men samma tanke gäller det nya svaret “skrattar åt misstag och fortsätter”.
- **Lugn blandades ihop med Öppenhet.** “Då tar vi pulka” (fråga 5) lät som ett kreativt påhitt. Det är nu “det löser sig” och väntar.
- **Lugn lät som likgiltig.** “Sover vidare” (fråga 6) och “bryr dig inte” (fråga 7) kan läsas som att man struntar i allt. De är nu “säger god morgon, och är inte rädd” och “blir inte arg och spelar vidare”.
- **Två svar överlappade** i fråga 7 (Vänlighet och Lugn). De skiljs nu åt: det ena handlar om andras känslor, det andra om att man själv inte blir arg.

**Vad det visar:** orden är enkla och varje svar pekar på ett drag enligt min bedömning, mot dragens beskrivning i NEO-modellen (Öppenhet: nya idéer och handlingar. Plikttrogenhet: ordning och planering. Extraversion: sällskaplighet och att ta plats. Vänlighet: omtanke och tillit. Lugn: lågt oroande och lågt arg).

**Vad det inte visar:**

- Jag kunde inte öppna IPIP- eller BFI-frågorna i den här miljön (värden är spärrad), så jag har inte jämfört ordalydelsen mot dem. Jämförelsen är mot dragens beskrivningar, och den är min egen bedömning, inte blind. En riktig kontroll är att låta flera personer sortera de 40 svaren utan facit och se om de hamnar rätt.
- Det är inget psykometriskt test. Ingen har provat frågorna på spelare, så om de mäter dragen, om svaren är pålitliga vid omtest eller om barn tolkar dem som tänkt är inte känt. Det går att ta reda på i provspel.
- “Rimligt” här betyder: frågorna är lekfulla, kräver inget om hälsa, familj eller pengar och går att svara på utan att avslöja något känsligt. Det betyder inte att de är rimliga som mått på personlighet.
- Fem rutor i stället för fyra ändrar beslutet 2026-12-20 och är ännu inte godkänt.

## Kontroll mot besluten

Jag har kontrollerat alla 32 frågor mot beslutsloggen (grenen för PR 157, senaste posten “Would you rather: första bygget är frågeflödet”) och mot ägarens senaste krav. Orden och antalen är räknade på de nu skrivna texterna. Bedömningarna om drag och ton är mina.

| Krav | Resultat | Not |
| --- | --- | --- |
| Åtta frågor före första minispelet | Uppfyllt | Beslut 2026-12-20 och Zaidas senaste besked. En variant per grupp dras. |
| Fem svarsalternativ per fråga (ett per Big Five-drag) | **Uppfyllt** | Det äldre beslutet hade fyra rutor. Mitt förslag har fem, en per Big Five-drag. Zaida har bestämt fem rutor (muntligt, 2026-12-20). Kravet är ändrat från fyra till fem. Beslutsloggen (PR 157, posten “Fem svarsrutor, poäng och uppläsning av alternativen”) och bygget har nu fem rutor (▲ ● ■ ◆ ★). |
| Big Five som grund | Delvis | Ägaren säger att kopplingen ska grillas först och att de byggda texterna är tillfälliga. Det här är ett förslag till den grillningen. |
| Bred personlighetsprofil | Delvis | Alla fem drag finns i alla frågor, men underdragen är inte kartlagda. |
| Kan läsas av barn | Uppfyllt enligt min bedömning | Ungefär en mening per svar och vardagsord. Uppläsningen läser för den som inte kan läsa, så gränsen på sju ord är lindrad. Åldersgräns saknas och läsbarheten är inte mätt. |
| Ingen hint om riktiga minispel | Uppfyllt efter rättning | Tomtegröt och snöstorm är beslutade sabotage, och charader, rita-gissa och auktion finns. Jag tog bort snöstorm och gröt och bytte “gissar”. Orden “bjuder” (som i att bjuda hem) finns kvar i flera svar och kan läsas som bud i auktionen, men betyder inbjudan. |
| Roliga twistar | Uppfyllt enligt min bedömning | Orimliga situationer som tomten i skorstenen och renen som inte vill flyga. Humor är subjektivt. |
| Uppläsning så många gånger som behövs | Krav, inte byggt | Skrivet som krav ovan, 192 inspelningar. |
| Fyra varianter per fråga | Uppfyllt | Men inte provat att de mäter lika. |
| Symboler vid svaren | Ej klart | Krav: varje svar ska ha en symbol som bildstöd för barn (Zaida). Inga symboler är valda än, de bedöms i designarbetet. Emojierna i den första tabellen är tillfälliga gissningar. |
| Samma frågor i alla mysterier | Öppet i beslutet | Förslaget gör dem samma i alla mysterier. |

## Frågor till dig

1. Godkänner du fem rutor i stället för fyra? Det ändrar beslutet 2026-12-20.
2. Är fördelen med tvingat val (alla fem svar är fina) värd att den ger sämre jämförelse mellan personer?
3. Ska skyddet för uppträdande bygga på fråga 1 och 2, eller vill du en egen direkt fråga?

## Källor

- [NEO PI-R, Wikipedia](https://en.wikipedia.com/wiki/NEO-PI) och [DeYoung m.fl. 2007](https://www.cs.uky.edu/~sgware/reading/papers/deyoung2007between.pdf)
- [IPIP, Wikipedia](https://en.wikipedia.org/wiki/International_Personality_Item_Pool) och [IPIP-NEO-120](https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/1/163537/files/2023/07/IPIPNEO120.pdf)
- [DISC, Wikipedia](https://wikipedia.com/wiki/DiSC) och [Truity teknisk rapport](https://www.truity.com/public/documents/TechReport-DISC.pdf)
- [Tvingat val och ipsativitet](https://kar.kent.ac.uk/id/document/14767)

Frågorna är mina egna formuleringar, inte validerade, och källorna är lästa som sammanfattningar via sökning, inte som originalartiklar.
