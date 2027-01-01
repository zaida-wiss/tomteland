# Skridskoåkning

Ärende [#1016](https://github.com/zaida-wiss/tomteland/issues/1016). Byggt 2026-12-27, finns bara i **Bara minispel**. Den har ingen plats i Hela spelet (ägaren 2026-12-30, #1231).

I Bara minispel spelas det en gång till från 12 spelare, så att alla får köra två gånger ([alla får köra](README.md#alla-får-köra-ägaren-2026-12-30-1288), ägaren 2026-12-30).

Poängen följer [lika många poäng i alla spel](README.md#lika-många-poäng-i-alla-spel-ägaren-2026-12-30-1241-1242) (ägaren 2026-12-30). Äldre uppgifter här om pott, belopp eller summan av omgångarna är ersatta.

## Ägarens beslut (2026-12-27)
- ”En skridskoåkning för nissarna … man styr med kroppen. För att åka snabbt måste dina ben röra sig ut åt sidorna.”
- Det visas på TV:n, och ”bara nissarna ska synas på tv:n”.
- ”Stockar över isen där man måste hoppa, samt hål i isen där man måste hoppa eller svänga åt höger eller vänster”, ”samt någonting där man måste ducka.”
- ”Ja, bygg detta minispel så kan jag prova.”

## Berättaren skojar (ägaren 2026-12-28, #1108)
”Skämt som passar den banan och deras hinder”: när någon kraschar säger berättaren på TV:n nissenamnet och en replik om just det hindret. TV:n visar förnamnet stort och texten (ägaren: ”även skämten kan rikta sig till en specifik nisse”). En i taget, aldrig samma två gånger i rad. Texterna står i [quips.ts](../../../server/src/quips.ts). Skridskoloppets tips hör inte hit.

## Val som ägaren inte har tagit ställning till
Det enklaste är valt. Ändra det ägaren vill.

- Antalet omgångar och vilka som åker i varje omgång står under [heat](#heat-ägaren-2026-12-28-1052). En bana är 30 tag lång. Spår, hinder och krascher står under [fyra spår](#fyra-spår-och-krascher-ägaren-2026-12-28-1077).
- En omgång slutar när alla anslutna är i mål, senast efter 60 sekunder. Den som inte är i mål får 60 sekunder.
- Varje omgång man kommer i mål ger [poäng efter tiden](README.md#poäng-på-tid-ägaren-2026-12-30-1218): 80 till 20 över omgångens minut. Den som inte hinner får 0 för omgången. Flest poäng sammanlagt vinner, vid lika den med kortast sammanlagd tid och sedan den som kom längst. Poängen är tomtepengarna, utan pott (ägaren 2026-12-30, #1218).
- [Övning före Redo](#testet-före-första-ronden-ägaren-2026-12-28-1159), och sedan 8 sekunders nedräkning före varje omgång.
- Minst 2 spelare. På egen hand används provläget.
- Tappar TV:n anslutningen pausas spelet. En spelare som tappar anslutningen väntas inte in.

## Banan på TV:n (ägaren 2026-12-28, #1052)
Ägaren: ”det vore fantastiskt om det gick att göra en bana i vacker tomtelandsmiljö, med pilar på vart man ska svänga”, och det måste kännas att man rör sig.

- Ägaren 2026-12-30: banan ses snett bakifrån, en gemensam slingrande isbana där alla nissar syns, med stora pilar före varje sväng.
- Isen ritas i kod ovanpå ägarens bakgrundsbilder: snö över den raka isen och en isbana som slingrar sig, med snövallar och fyra spår. Alla i heatet åker på samma is, och nissar, hinder och spår i snön följer svängarna. Långt fram rätas banan ut mot kyrkan.
- Före varje sväng står en stor skylt med en pil vid banans ytterkant (`web/public/skridsko/svang-hoger.svg` och `svang-vanster.svg`, går att byta mot egna bilder). Formen visar hållet, inte färgen. Högst två syns åt gången. De röda pilarna platt på isen betyder som förut ”byt spår”.
- Alla tre bakgrundsbilderna är med (ägarens beslut), så att man känner att man kommer i mål: start med kyrkan långt bort, halvvägs och framme vid kyrkan. Ägaren: ”mjuka övergångar mellan spelbilderna”. Varje bild zoomas sakta mot flyktpunkten och går över i nästa med en lång korstoning efter hur långt heatet har kommit, utan hopp eller klipp. Bilderna hämtas innan de behövs, så att inget blinkar. Resultatlistan tonas in över bilden framme. Med mindre rörelse tonar bilderna utan zoom.
- Klädlina med julstrumpor, isvak, granbåge, snödriva, pilar och mål är ägarens bilder. De kommer från horisonten och växer i perspektiv.
- Fartkänslan: se [bakgrunden rör sig](#bakgrunden-rör-sig-ägaren-2026-12-28-1190). Nissen gungar medan någon åker.
- Med mindre rörelse (`prefers-reduced-motion`) flyttar sig hindren men inget annat rör sig. Banan är då rak och utan svängskyltar.

Tolkningar, inte bekräftade: kameran följer mitten av klungan. Svängarna är bara utseende: nissen följer dem av sig själv, och spår och regler är desamma. Loppet åker rakt fram och har ingen slinga.

## Bakgrunden rör sig (ägaren 2026-12-28, #1190)
Ägaren: ”ja, bygg rörelsen i bakgrunden på båda banorna”. Gäller även [loppet](skridskolopp.md). Bakgrundsbilden byts inte vartannat skär, utan rör sig för varje skär:

- Zoomen mot kyrkan och toningen mellan de stora bilderna följer hur långt man har kommit.
- Granar, lyktor och snödrivor passerar förbi utanför isen, i samma perspektiv som hindren, och skär-spår och snö glider mot en. Allt flyttas bara av åkarnas framfart: fortare ju fortare de åker, och står de stilla står det stilla.
- Sakerna ligger under hinder, spårlinjer, åkare och alven. Hinder, streck, spår och när ett hopp eller en duck räknas är oförändrade.
- Med mindre rörelse (`prefers-reduced-motion`) zoomas inget och inget passerar förbi.
- Bara TV:n, med `transform` och `opacity` och ägarens befintliga delbilder. Mobilen visar ingen bana.

Tolkningar, ej bekräftade: på hinderbanan följer rörelsen samma kamera som hindren (mitten av dem som åker). I loppet följer sidorna mitten av alla i heatet, så att de rör sig när någon åker och aldrig backar, medan de stora bilderna fortsatt följer den sista kvar.

## Fyra spår och krascher (ägaren 2026-12-28, #1077)
Ägaren: ”skridskospelet fungerar inte. De flyttar sig inte och de krockar in och man ramlar inte ner i isen”, ”sätt upp 4 spår framåt på banan, så att det kommer hinder på 4 banor”, ”man får byta spår om man vill”, ”oavsett vart man åker på banan så måste det finnas hinder”, ”man åker ut när man krashat”, ”klockan stoppas för den spelare som åkt in i något” och ”man blir informerad på skärmen” (telefonens).

- Banan har fyra spår som syns på isen. Vänster och höger byter ett spår, när man vill. Nissarna börjar i olika spår. Delar två ett spår ligger de bredvid varandra.
- Nissen glider framåt av sig själv, ett tag i sekunden. Ta fart ger ett tag till, men aldrig närmare ett hinder än [beskedet hinner synas](#gott-om-tid-ägaren-2026-12-28-1159).
- Fyra rader hinder (vid 6, 12, 18 och 24 tag), och på varje rad står något i alla fyra spåren. Inget spår är fritt. Varje rad har en av varje sort och varje spår får en av varje sort, så att det är lika svårt för alla.
- Klädlinan och granbågen står på höga stolpar (ägaren 2026-12-28, #1159: ”nu tror man att man ska hoppa”, ”samma med granslingorna”): linan och slingan hänger i huvud- till axelhöjd på åkaren, med fri glipa under.
- Klädlina och granbåge: ducka. Isvak: hoppa. Snödriva: går bara att åka runt, genom att byta spår. Bredvid snödrivan finns alltid ett spår att byta till.
- Pilen i snödrivans spår är bara ett tips. Man kraschar bara om man åker in i något.
- Krasch: nissen ligger ner i tre sekunder, reser sig och åker vidare från samma plats (ägaren 2027-01-01, [#1399](https://github.com/zaida-wiss/tomteland/issues/1399)). Klockan går. Det som görs medan man ligger ner räknas inte. Också den som kraschar i alla fyra hindren når mål, på ungefär 47 sekunder. TV:n visar fallet (i vaken syns bara överdelen, i drivan med huvudet först, annars ligger nissen), ingen textruta. Mobilen säger stort vad man åkte in i och ”Du reser dig strax och åker vidare.” Sedan kommer kameran tillbaka, med samma mått.
- Se [gott om tid](#gott-om-tid-ägaren-2026-12-28-1159) för när en rörelse räknas.
- Hopp, duckning, spårbyte och skjuts syns på nissen. Med mindre rörelse visas fallet som stillbild utan animationer.
- Nissarna ses bakifrån (`web/public/nissar/bak/`, #1078). Saknas en baksida visas framsidan. Fötterna står på isen, med en liten skugga under och namnet nedanför, utom i hopp (#1207). Baksidesbilden slutar därför vid fötterna, utan genomskinlig marginal under.

Tolkningar, inte bekräftade: en isvak går bara att hoppa över (eller åka runt genom att byta spår i tid). Den som inte hinner i mål får tidsgränsen, och sträckan avgör sedan ordningen. Mobilen visar också vad som står i ens spår just nu.

## Heat (ägaren 2026-12-28, #1052)
Ägaren: alla spelare måste få åka.

- Högst två åker samtidigt (ägaren 2027-01-01, [#1398](https://github.com/zaida-wiss/tomteland/issues/1398)). Ersätter heat om två till fem.
- En omgång är ett heat. Det blir minst två, och fler när man är många (ägaren 2027-01-01: ”Minst 2 åk, fler när man är många”). Ersätter sex omgångar.
- Alla åker lika många gånger, så att de sammanlagda tiderna går att jämföra.
- Den som väntar ser på mobilen vilken omgång den åker i, och kan [öva](#öva-medan-man-väntar-ägaren-2026-12-28-1071). Den som har åkt klart tittar på TV:n.

Tolkning, inte bekräftad: var och en åker två gånger, så 2 spelare ger två heat och 11 ger elva. Från 12 spelare åker man en gång per varv, och i Bara minispel körs två varv. Går det inte jämnt ut åker den sista ensam.

## Öva medan man väntar (ägaren 2026-12-28, #1071)
Ägaren: ”spelare som väntar på sin tur ska kunna öva sig att testa skridskoåkningen, precis så som jag testat inför sepelet”.

- Den som väntar har en enda diskret knapp, ”Öva”. Den visar samma sak som [provläget](#provläget): kameran med stegen, strecken och räknarna.
- Övningen skickar ingenting och påverkar inte heatet som åks.
- När det blir ens tur går samma kamera över till åket, utan ny fråga. Räknarna försvinner.
- Den som inte övar får kameran först när det är ens tur.

## Kameran och rörelserna (ägaren 2026-12-28, #1159)
Samma kamera, steg och kod som i [loppet](skridskolopp.md#kameran-ägaren-2026-12-28-1143). Ingen AI-modell och ingen tjänst: bilden läses i liten upplösning i mobilen, och servern får bara ord som `push` och `jump`. Ingen bild sparas eller skickas.

| Gör så | Händer |
| --- | --- |
| Ena handen och andra benet utåt, sedan tvärtom | Ta fart, dubbelt |
| En hand eller fot utåt | Ta fart |
| Hoppa så att fötterna far upp i [rutan](#rutan-ägaren-2027-01-01-1401) | Hoppa |
| Huka så att huvudet kommer ner i rutan | Ducka |
| Arm och ben åt samma sida (0,4 sekunder) | Byt spår dit, utan fart |

- Stegen: mitten, armbågarna ut, hoppa, ducka, vänster, höger.
- Rutans underkant (HOPPA) och överkant (DUCKA) syns hela tiden, med pil, också med bara överkroppen. Kanten lyser när rörelsen räknas, och förstärks när hindret närmar sig.
- Ett litet hopp räcker, fötterna behöver inte nå ända upp till rutan. Klarat hopp eller duck lämnar en bock på kanten.
- Hopp och duck mäts på hur överkroppen flyttar sig i höjdled, mot läget när man sist stod stilla. En nick räcker inte.
- Medan arm och ben hålls åt samma sida visas en mätare. En sväng per gång man går in.
- Syns inte benen räcker armen och tyngden åt samma sida i 0,9 sekunder.

## Rutan (ägaren 2027-01-01, #1401)
Ägaren: ”en fyrkant i mitten av skärmen där man hoppar upp med fötterna och duckar. In i fyrkanten, och att händer och fötter går ut till sidan för att ta sig framåt. Samma mönster som tidigare, bara en annan form”. Gäller kameran i båda skridskospelen. Ersätter linjerna över hela bredden och hopplinjen vid golvet (#1159).

- Rutan går från spelarens knän till bröstet och följer spelarens mått. Syns inte fötterna räknas kroppslängden ut från armarna.
- Händer och fötter ut utanför sidorna ger fart. Sidorna ligger där mätningen räknar. I loppet finns ingen HOPPA och DUCKA.
- Mittlinjen syns bara tills man har ställt sig och mätt armarna.
- Rörelserna mäts precis som förut. Ett hopp eller en duck räknas alltså innan fötterna eller huvudet är helt inne i rutan (tolkning, så att det inte blir svårare).
- Måtten tas i armbågssteget. Går man närmare efteråt ändras inte rutan.

## Testet före första ronden (ägaren 2026-12-28, #1159)
Ägaren: ”vi ska även få grönt på att hoppa över den. Dessa tester ska göras som obligatorisk start inför första ronden”, ”innan man får trycka redo”. Gäller även loppet.

- Varje klarad rörelse lyser grönt med bock. Rörelsestegen går aldrig vidare av sig själva.
- Redo är grå med texten ”Kvar: …” tills de är gröna.
- Fastnar man efter 8 sekunder kommer ett tips och ↻.
- Mitten och armarna går vidare av sig själva (överkropp och vanligt mått duger).
- Den som klarat testet gör det inte igen i samma flik; måtten återanvänds.
- Med ♿ går Redo att trycka på direkt.
- De fem sista sekunderna före start räknas ned stort, med pip, på mobilen och på TV:n. Inga rörelser räknas före start. Gäller även loppet.
- Fastnar man på en rörelse säger tipset ”Når du inte ut? Gå närmare.” (ägaren: ”små barn får gå närmare kameran för att nå ut till sidorna”).
- När allt lyst grönt får man öva i upp till 30 sekunder, med sekunderna synliga. Redo avslutar tidigare, och när tiden är slut räknas man som redo. Testet har ingen tidsgräns. Senare ronder har ingen övningstid.
- Den som väntar på andra kan rösta ”Starta ändå” på kameraskärmen, enligt samma majoritetsregel som annars.

## Gemensam uppställning (ägaren 2026-12-28, #1159)
Ägaren: ”på skridskorna får först alla spelare samtidigt ställa in sina mobiler så att de vet hur man åker. När alla tryckt redo (man vet hur det går till) då börjar turordningen.” Gäller även loppet.

- Före det första heatet gör alla samtidigt [testet](#testet-före-första-ronden-ägaren-2026-12-28-1159) och trycker Redo på sin egen mobil. TV:n visar vilka som är klara och vilka som väntas.
- Turordningen börjar när alla är redo. Frånkopplade, ”Starta ändå” och ♿ fungerar som inför andra rundor, och majoriteten räknas på alla.
- Senare heat börjar utan ny uppställning. Mobilen visar ”Din tur!” och räknar ned. De sparade måtten används, och ingenting väntar på kameran.
- Spelas samma bana en gång till i samma spel görs ingen ny uppställning.

## Lika på båda sidor (ägaren 2026-12-28, #1159)
Ägaren: ”höger sida svarar inte lika bra”. Gäller även loppet.

- Känsligheten följer ljuset bakom spelaren, så att en arm eller ett ben syns också mot en mörk vägg.
- I armbågssteget mäts båda armarnas ände, och rutans sidor läggs lika långt ut från kroppen, också för den som inte står exakt i mitten.
- Är bakgrunden mycket mörkare på ena sidan säger mobilen vilken, och ber spelaren tända en lampa där.

## Gott om tid (ägaren 2026-12-28, #1159)
- Ta fart tar aldrig nissen närmare ett hinder än 3 sekunder (`WARN`).
- Mobilen visar då stort vad man ska göra, med nedräkning och ljudsignal.
- En rörelse upp till 3,5 sekunder före hindret, eller 1,2 sekunder efter, räknas (ägaren 2026-12-28: ”framförallt hoppa och ducka är svårt”).

## Bara det som syns (ägaren 2026-12-28, #1159)
Ägaren: ”om knäna kommer upp i hopp istället” och ”om huvudet kommer under det gula strecket i duckning, även om vissa kroppsdelar inte syns i bild hela tiden”. Gäller även loppet där det är samma kod.

- Hopp är att det som syns flyttas tydligt uppåt, duck att det flyttas nedåt. Varken huvud eller fötter behöver synas.
- Man får samtidigt ha flyttat sig i sidled, och behöver inte ha stått still först: under skären jämförs med en halv sekund tidigare.
- En nick och att gå närmare eller längre bort räknas inte.
- Syns inga ben (senaste 2,5 sekunderna) räcker armen för att svänga.
- En räknad rörelse visas med tjock grön kant och bock.

## Tillgänglighet och säkerhet
- Man styr med kroppen. Den diskreta ♿-symbolen ger knappar för alla rörelser efter en bekräftelse, för den som inte kan röra sig eller när kameran inte fungerar. Valet sparas i mobilen och går inte att ändra under ett åk (ägaren 2026-12-28, #1143).
- Mobilen mäter ljuset och säger till när det är för mörkt.
- TV och mobil säger före start att golvet ska vara fritt från saker.
- Vad man ska göra sägs med symbol och ord, aldrig bara färg.

## Provläget
`/?prova=skridskor` visar samma kamera, steg och streck, och räknar rörelserna. Ingen TV, inget rum och ingen anslutning.

## Testgränser
- Igenkänningen (`web/src/lopp/follow.ts` och `steps.ts`): påhittade bildrutor in, rörelser och steg ut.
- Reglerna: spelmotorns `play` och `view`. Socket.IO för att mobilens rörelser når TV:n. Playwright med låtsaskamera och ritad figur.
- **Inte provat:** igenkänningen på en riktig mobil, med verkligt ljus och verkliga rörelser.
