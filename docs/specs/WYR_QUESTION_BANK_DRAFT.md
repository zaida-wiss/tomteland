> **STATUS: FÖRSLAG, INTE BESLUT (2026-12-20).** Sparat här så att det finns på GitHub. Frågorna är egna och inte validerade. Beslutet "8 frågor före första minispelet, så bred personlighetsprofil som möjligt" i `docs/DECISIONS.md` gäller före detta förslag där de skiljer sig (till exempel antal frågor, en fråga per plats och fem rutor mot beslutade fyra).

# Would you rather: frågeförslag med Big Five (fem rutor)

**Status:** förslag, inte beslut. Inga kodändringar. Egna frågor, inte validerade.

## Så har jag läst dig

Fem svarsrutor per fråga, en per Big Five-drag. Det sjätte stället på skärmen är nissarna som man drar och släpper in i rutorna. Gissningen på den slumpade nissen sker på samma sätt, genom att dra nissen till den ruta man tror att hen valde. Säg till om jag har fel.

**Konflikt med beslut:** beslutet 2026-12-20 säger fyra svarsalternativ (fyra symbolrutor) per fråga. Fem rutor kräver ett nytt beslut i `docs/DECISIONS.md` och en ändring i designspecen. Jag har inte ändrat något, bara skrivit frågorna med fem.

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
| 1 | Någon ber dig berätta en saga för hela rummet. Du... | 🎨 Hittar på en helt egen saga | 📝 Övar i smyg först | 🎭 Berättar högt för alla, med ljud | 🤝 Låter alla vara med och hitta på | 😌 Skrattar åt misstag och fortsätter |
| 2 | En tomte har fastnat i skorstenen. Du... | 🧠 Hittar på en rutschbana åt honom | 📋 Ritar en plan för att få ut honom | 📣 Ropar ihop hela byn | 🫶 Sjunger så att han inte blir rädd | ☕ Bjuder på pepparkaka och väntar lugnt |
| 3 | Pepparkakshuset rasar mitt under visningen. Du... | 🖼️ Säger att det är konst | 🧰 Hämtar extra bitar ur lådan | 🎤 Gör raset till en show | 🍪 Delar ut kakor som tröst | 😄 Äter en bit av taket |
| 4 | Du fick en hemsk julklapp. Du... | 🔧 Gör om den till något annat | 🗒️ Skriver upp vem som gav vad | 🏆 Gör en tävling om vem som får den | 🎁 Ger den till den som blir gladast | 😂 Behåller den och skrattar |
| 5 | Renen vill inte flyga. Du... | 🥕 Testar morötter och discomusik | 📖 Läser bruksanvisningen | 📢 Hejar på renen inför alla | 💬 Frågar renen vad den vill | 🛷 Säger “det löser sig” och väntar |
| 6 | Tomten sitter på din säng och äter din gröt. Du... | 🌍 Frågar var han har varit | ✍️ Ber honom skriva sitt namn i boken | ⏰ Väcker hela huset | 🧈 Frågar om han vill ha mer smör | 😴 Säger god morgon, och är inte rädd |
| 7 | Någon fuskar riktigt skickligt i spelet. Du... | 🃏 Klappar händerna åt tricket | 📜 Ber någon läsa reglerna högt | 🚨 Ropar “FUSK!” så att alla hör | 🕊️ Låter det vara så att ingen blir ledsen | 🤷 Blir inte arg och spelar vidare |
| 8 | Du lagar julmat åt tomtar med konstiga önskemål. Det blir... | 🍲 Pepparkaksgröt med lakrits | 🧾 Farmors recept, exakt | 🥳 Fest för hela byn | 🍽️ Något som alla kan äta | 🥣 Det som finns hemma |

## Hur svaren används (förslag)

- **Poäng:** antal gånger spelaren valt varje drag, 0 till 8, summan är 8.
- **Olikhet för lagen:** summan av skillnaderna mellan två spelares poäng på de fem dragen. Lagen blandas så att varje lag får stor olikhet.
- **Skydd (ingen tvingas visa upp sig):** för att uppträda inför andra räknas bara att spelaren valde Extraversion-rutan i fråga 1 eller 2. Valde hen den inte, tas hen inte ut slumpmässigt till uppträdande. Det kan missa den som gärna uppträder men valde en annan ruta, men misstaget går åt det trygga hållet. En enda direkt fråga om uppträdande vore bättre mätt, men ger fyra rutor mindre till de andra dragen.
- Svaren är synliga för alla på TV:n enligt tidigare beslut, så frågorna är lätta och har inget om hälsa, familj eller pengar.

## När frågorna ställs: en per plats (Zaidas senaste beskrivning, ej beslut)

Zaida beskrev att varje plats i spelet börjar med en “Would you rather”-fråga och sedan kommer ett minispel. Mellan spelrundorna kommer information och ett telefonsamtal, och spelarna får en stund att byta information. Då blir det **åtta frågor under spelet, en per plats**, i stället för åtta frågor först. Frågebanken nedan passar: fråga 1 till 8 ställs på plats 1 till 8, och en av fyra varianter dras för varje.

**Det här krockar med tidigare beslut och behöver avgöras innan bygge:**

- Beslutet 2026-12-20 säger att “Would you rather” är första minispelet, på plats 1, med åtta frågor, och att spelet har tio platser. En fråga per plats ändrar det.
- Svaren ska styra roller, lagblandning och skydd mot att uppräda. Med en fråga per plats finns bara ett svar vid första minispelet och åtta först vid slutet. Förslag: plats 1 får alltid grupp 1 (stå i centrum), eftersom skyddet behöver den, och lagblandningen använder de svar som finns hittills. De senare frågorna kan då bara förfina bilden.
- Det är oklart om spelet har åtta eller tio platser. Jag har skrivit åtta frågor, som hon sa.
- Gissningen på den slumpade nissen och 50 tomtepengar vid rätt gissning gäller antagligen per fråga som förut, men det är inte bekräftat för det nya flödet.

Telefonsamtalen och informationsstunden ligger utanför det här dokumentet.

**Uppdatering:** Zaida vill ha en plats per minispelsrunda, troligen tio platser, med en fråga per plats. Banken har därför tio grupper (40 frågor), och fråga 1 till 10 ställs på plats 1 till 10. Det stämmer med tio platser i beslutet 2026-12-20, men antalet platser och att frågan kommer före varje minispel är inte bekräftat som beslut. Texten ovan som säger åtta gäller därför tio.

## Frågebank: 40 frågor, tio dras per spel

**Så fungerar det (förslag):** tio grupper med fyra varianter vardera, alltså 40 frågor (grupp 1–8 i tabellen här, grupp 9–10 i tabellen längre ner). Varianterna i en grupp prövar samma sak i helt olika situationer. Frågorna ovan är variant A i varje grupp, och variant B till D står här nedanför. I varje spel dras **en variant ur varje grupp**, så tio frågor per spel. Då varierar frågorna från spel till spel, och ingen grupp saknas.

**Fördelning över dragen:** Frågorna behöver inte delas upp på dragen. Varje fråga har fem svar, ett per drag, så varje drag finns i alla frågor (alla 40). Varje spelare får därmed alltid tio svar fördelade över fem drag, vilken variant som än dras. Det som skiljer grupperna åt är situationen: 1 stå i centrum, 2 något går fel, 3 en liten olycka, 4 julklappar, 5 något ändras, 6 en överraskning, 7 rättvisa, 8 att skapa något.

**Regler för dragningen:** en variant per grupp, slumpad. Slumpa ordningen på de åtta frågorna och på de fem svaren. Undvik samma variant som senast spelades i rummet, så att upprepade spel känns nya.

Symboler är inte valda för B–D. Designspecen säger att symboler inte ska gissas, så de väljs i designarbetet.

| Grupp | Var. | Situation | Ö | P | E | V | L |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | B | Du får en mikrofon på julfesten. Du... | Hittar på en egen jullåt | Skriver upp vad du ska säga | Hälsar hela salen | Tackar alla som kom | Tar det som det kommer |
| 1 | C | Alla ska sjunga en julsång, en i taget. Du... | Sjunger med egna ord | Övar texten först | Vill sjunga först | Sjunger tillsammans med en kompis | Sjunger som du kan och ler |
| 1 | D | Du ska hälsa alla välkomna till kvällen. Du... | Börjar med en rolig gåta | Har en lapp med dig | Ropar så att alla hör | Säger snällt hej till var och en | Säger hej utan att tänka mycket |
| 2 | B | Julgranen välter mitt i rummet. Du... | Hittar på ett nytt sätt att resa den | Hämtar verktyg och mäter | Ropar att alla ska hjälpa till | Ser först efter att ingen är skadad | Säger “det går bra” och tar det lugnt |
| 2 | C | Lampan går ut på julafton. Du... | Gör skuggspel med en ficklampa | Hämtar ficklampan du la i lådan | Ropar “Alla hit, vi tänder ljus!” | Håller den som är rädd i handen | Tänder ett ljus och väntar |
| 2 | D | Snöstorm! Posten kommer inte. Du... | Hittar på en ny väg med släde | Skriver en lista på vad som behövs | Samlar hela byn med ett rop | Ser till att grannen har värme | Dricker kakao och väntar på vädret |
| 3 | B | Du spiller kakao på en fin duk. Du... | Gör fläcken till en ny bild | Hämtar trasa direkt | Säger högt “Hoppsan!” så alla skrattar | Ber om ursäkt till värden | Säger “det händer” och torkar lugnt |
| 3 | C | Julkakorna blev svarta i ugnen. Du... | Gör kolkakor med glasyr | Läser receptet för att hitta felet | Bjuder alla att smaka ändå | Ger bort de få hela | Skrattar och bakar nya |
| 3 | D | Julgransljusen är i en trasslig hög. Du... | Gör något nytt av trasslet | Reder ut dem steg för steg | Ropar efter hjälpare | Hjälper en annan med deras | Tar en kopp te och fortsätter sen |
| 4 | B | Du ska välja en klapp till en kompis. Du... | Gör något själv med en egen idé | Gör en lista och jämför | Väljer något stort och festligt | Väljer det kompisen önskat | Väljer något lätt utan att fundera länge |
| 4 | C | Du ska slå in en klapp. Du... | Slår in den på ett helt nytt sätt | Mäter papperet och viker snyggt | Slår in tillsammans med andra | Skriver ett snällt kort | Slår in snabbt, det blir bra ändå |
| 4 | D | Du får tre klappar men kan öppna en. Du... | Väljer den konstigaste | Väljer efter korten och ordningen | Öppnar högt och visar alla | Låter någon annan välja först | Väljer precis som det känns |
| 5 | B | Grannen vill byta julmat i år. Du... | Vill gärna testa | Frågar om receptet först | Vill bjuda alla på maten | Frågar vad familjen vill | Tycker att det går bra |
| 5 | C | Julen ska firas på ett nytt ställe i år. Du... | Är nyfiken på stället | Gör en packlista | Bjuder med många | Kollar att alla trivs | Tar det som det kommer |
| 5 | D | Schemat ändras i sista stund. Du... | Hittar på en bättre plan | Skriver ett nytt schema | Ropar ut ändringen | Hjälper dem som blir ledsna | Rycker på axlarna |
| 6 | B | En tomte knackar på fönstret mitt i natten. Du... | Frågar vad han har i säcken | Kollar klockan och skriver upp tiden | Öppnar och ropar hej | Frågar om han fryser | Öppnar lugnt och säger hej |
| 6 | C | Ett paket står på trappen utan namn. Du... | Gissar vad det kan vara | Letar efter ett namn på kortet | Visar det för alla grannar | Frågar vem som saknar det | Tar in det lugnt |
| 6 | D | En snögubbe står i din trädgård, och du byggde ingen. Du... | Hittar på en saga om honom | Undersöker spåren | Ropar på grannarna att titta | Ger honom en halsduk | Ler och går in och äter |
| 7 | B | Någon tar den sista pepparkakan. Du... | Delar den i nya former | Räknar hur många som fick | Säger högt “Hallå!” | Låter dem ta den så att ingen blir ledsen | Tar en annan kaka |
| 7 | C | Två kompisar bråkar om en lek. Du... | Hittar på en ny lek åt dem | Frågar vilka reglerna var | Ropar “Sluta!” | Lyssnar på båda | Låter dem lösa det, du är lugn |
| 7 | D | Någon står före dig i kön. Du... | Gör köandet till en lek | Påminner om att det är din tur | Säger rakt ut att du var före | Låter dem gå före | Väntar och bryr dig inte |
| 8 | B | Du pyntar granen. Det blir... | Mycket ovanligt pynt | Pynt i rader efter färg | Så mycket ljus att alla ser | Pynt som alla har gjort | Det som finns i lådan |
| 8 | C | Du bygger en snögubbe med kompisar. Du... | Gör en snödrake | Planerar hur stor den ska bli | Pratar högt och leder bygget | Ser till att alla får bygga | Bygger i lugn och ro |
| 8 | D | Du skriver ett julkort. Det blir... | Ett kort med en egen vers | Ett snyggt kort efter mall | Ett stort kort med många hälsningar | Ett varmt kort till någon ensam | Ett enkelt kort, snabbt |

**Samma granskning gäller:** orden är enkla och högst sju per svar, och inget svar nämner ett riktigt minispel. Jag har inte kunnat visa att de fyra varianterna i en grupp mäter samma sak lika bra. Det är en bedömning, och provspel behöver jämföra varianterna. Några svar kan bli för lika i en grupp (till exempel Lugn och Vänlighet i grupp 7), så den gruppen bör följas upp först.

### Grupp 9 och 10, alla fyra varianter

Grupp 9 handlar om att göra något tillsammans och grupp 10 om en lugn stund. Alla varianter A–D står här, eftersom grupperna är nya.

| Grupp | Var. | Situation | Ö | P | E | V | L |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | A | Ni ska städa efter julfesten tillsammans. Du... | Gör städningen till en lek | Delar ut uppgifter på en lista | Sätter på musik och hejar på alla | Hjälper den som är trött | Tar det i din takt |
| 9 | B | Ni ska bära en stor julgran ihop. Du... | Hittar på ett nytt sätt att bära | Räknar ut vem som ska gå var | Ropar vad alla ska göra | Frågar om alla orkar | Går med och tar det lugnt |
| 9 | C | Gruppen ska planera en julmarknad. Du... | Kommer med flest nya idéer | Skriver en lista | Pratar med alla och leder mötet | Ser till att alla får säga något | Säger ja till det mesta |
| 9 | D | Ni ska sätta upp ljus i hela byn. Du... | Gör ljus i konstiga former | Ritar var varje ljus ska sitta | Går först och visar vägen | Hjälper dem som är rädda för stegen | Hänger de ljus du orkar |
| 10 | A | Det är en lugn stund före middagen. Du... | Läser eller ritar något nytt | Dukar och ställer i ordning | Hälsar på hos grannarna | Frågar hur alla mår | Vilar och tittar på snön |
| 10 | B | Det snöar hela dagen och ni är inne. Du... | Hittar på ett nytt inomhusspel | Städar och ordnar lådorna | Bjuder hem kompisar | Bakar åt en granne | Myser under en filt |
| 10 | C | Du har en timme för dig själv. Du... | Provar något du aldrig gjort | Gör det du planerat | Ringer en kompis och snackar | Skriver ett kort till någon | Gör ingenting, det är skönt |
| 10 | D | Kvällen är tom. Du... | Bygger något av pyssel | Planerar morgondagen | Samlar folk till en fest | Frågar vem som vill ha sällskap | Sätter dig i soffan |

## Krav: barn ska kunna förstå och lyssna

- **Enkla ord och korta meningar.** Varje svar är högst sju ord, utan lånord och ordspel som barn inte känner. Situationerna (tomten, renen, pepparkakshuset) är kända för barn.
- **Symbol vid varje svar**, i linje med designspecen (hellre symboler än text), så att den som läser långsamt kan göra gissningar från bilden.
- **Uppläsning utan gräns.** Frågan och varje svarsalternativ kan läsas upp igen så många gånger spelaren behöver, med en egen högtalarsymbol vid frågan och vid varje ruta (tillgängligt namn, enligt designspecen). Det hänger ihop med det beslutade om uppläsning av speltext (frågor och svarsalternativ ingår) och att fasta texter spelas in i förväg. Hårda gränser för antal lyssningar ska inte finnas. Uppläsningen är privat i spelarens egen telefon.
- **Omfattning för inspelning:** 40 frågor och 200 svar blir 240 korta klipp (10 frågor och 50 svar om bara variant A används), och de är en känd uppsättning, så de kan spelas in i förväg. Ändras en formulering måste klippet spelas in igen.
- **Öppet:** vilken ålder spelet ska passa. Jag har inte fått någon åldersgräns, så jag har inte mätt läsbarheten mot en nivå. Ett bättre test än min bedömning är att låta några barn i den åldern läsa eller lyssna och säga med egna ord vad varje svar betyder.

## Granskning av frågorna

**Det här har jag gjort:** läst alla 40 svar en och en för (1) enkla ord, så att barn kan förstå dem, (2) att varje svar bara uttrycker ett drag, och (3) att inget svar är mer önskvärt än de andra. Jag ändrade det som inte höll:

- **Svåra ord** byttes: “peptalk”, “manualen”, “reservdelar”, “modern konst”, “applåderar” och “gästboken” är nu “hejar på”, “bruksanvisningen”, “extra bitar”, “säger att det är konst”, “klappar händerna” och “skriver sitt namn i boken”. Varje svar är högst sju ord.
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
