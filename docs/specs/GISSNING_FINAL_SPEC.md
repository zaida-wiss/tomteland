# Gissning, vinst och final
[Till spelreglerna](../../GAME_SPEC.md)

## Gissning och vinst
Högst två försök per spelare fram till och med finalen (se [ingen löste mysteriet](#ingen-löste-mysteriet-i-finalen)). Gissningar är gratis (beslut 2026-12-20). Första försöket öppnas efter sjätte minispelet; det andra är finalens förseglade slutgissning. Korrekt tidig gissning avslutar spelet. Vid fel offentliggörs antal rätta delar, aldrig kombinationen. Ett fel tidigt utesluter varken finalgissningen eller deltagande i minispel och tomtepengar. Efter tionde minispelet får berättigade spelare lämna alla återstående gissningar (0–2) hemligt före samtidig bedömning. Högst en vinnare: korrekt lösning, därefter högsta kvarvarande saldo vid flera korrekta slutgissningar, därefter utslagsminispel vid lika saldo. Löser ingen mysteriet i finalen fortsätter spelet (nedan). Om alla förbrukat försök spelas ändå tionde minispelet klart.

## Val av misstänkt
I varje gissning väljer spelaren en nisse som hen tror är skyldig. Alla 30 nissar kan väljas, även de som ingen spelar. Spelboken innehåller alla 30 nissar. Avslöjandet visar alltså inte en TV-lista med 30 nissar (ägaren, 2026-12-30, #1238).

## Gissningen ur misstankeboken (ägaren, 2026-12-31)
Vem, vad, var och varför i båda gissningarna är en kopia ur spelarens misstankebok ([#1366](https://github.com/zaida-wiss/tomteland/issues/1366)): högst misstankegrad först, och det bortkryssade (grad 0) visas inte. Ett val som kryssas bort i efterhand gäller inte längre. Är allt i en kategori bortkryssat visas hela kategorin (tolkning, ej bekräftad). Spelboken går att öppna och fylla i även under slutgissningen ([#1365](https://github.com/zaida-wiss/tomteland/issues/1365)).

Resultatet av en felgissning (antal rätt) visas i 15 sekunder, kan stängas på mobilen och står sedan i spelboken för alla tills det finns en vinnare ([#1367](https://github.com/zaida-wiss/tomteland/issues/1367)).

## Så visas spelaren i mysteriet (#1184)
Mysteriets vyer visar nissenamnet, och spelarens ansikte som en stor bild (ägaren 2026-12-30). Det gäller valet av misstänkt, avslöjandet, utslaget, antalet rätt och förseglingarna. Med fler än tio spelare står bara namnen i förseglingslistan på TV:n (tolkning, ej bekräftad).

## Så avgörs det i koden
Så avgörs finalen i koden (#126): vinnaren utses vid den gemensamma bedömningen, bland de rätta med mest tomtepengar då. Vid lika högsta saldo visar TV:n och mobilerna vilka som ligger lika, och ett utslag avgör. Det är byggt som Gissa tiden med 30 sekunder som mål och 60 sekunder som gräns, se [beslutet](../DECISIONS.md) ([#852](https://github.com/zaida-wiss/tomteland/issues/852)). Fortsättningen när ingen har rätt: [se nedan](#ingen-löste-mysteriet-i-finalen) (#312).

Avslöjandet i koden ([#128](https://github.com/zaida-wiss/tomteland/issues/128)): lösningen lämnar servern först när en vinnare är utsedd, och bara till TV:n. TV:n visar ett steg i taget i beslutad ordning (vinnaren, lösningen och sambanden). Sambanden är en platshållare tills berättelsepaketet finns ([#11](https://github.com/zaida-wiss/tomteland/issues/11)). Spelaren väljer själv en nisse som misstänkt i sin gissning; TV:n visar inte en 30-nissars lista.

Uteblivet svar (beslut 2026-12-22): en frånkopplad spelare väntas in, så att en låst skärm inte kostar någon gissningen. TV:n kan avsluta inlämningen (hoppa över), och då bedöms det som har förseglats. Hoppa över gäller bara det steg TV:n visade när man tryckte (beslut 2026-12-24, #620): ett skip för ett annat steg än det aktuella gör ingenting.

## Regler i förväg och påminnelse (ärende #129)
Före första möjliga gissningen, det vill säga under plats sex tills gissningen öppnas, visar mobilen ”Så gissar du”: gissningen är gratis, öppnas efter sjätte minispelet och går bara att göra en gång före finalen, en tidig felgissning ger antal rätt, en tidig gissning kan ge försprång och i finalen ges inget svar. Under finalens diskussion påminner mobilen om hur många försök som är kvar.

## Ett tidigt försök, sagt tydligt (#1373)
Rekommenderade val som ägaren lät stå (2026-12-31):

- Det blir kvar vid ett tidigt försök och en förseglad slutgissning. Bekräftelsen före det tidiga försöket säger att det bara går att göra en gång.
- Efter det tidiga försöket säger Gissa-symbolen ”Nästa försök i finalen”.
- Antal rätt loggas inte för finalens förseglade gissningar.

## Ingen löste mysteriet i finalen
Beslut 2026-12-22. Spelet fortsätter med slumpade minispel, och det går att köpa en ny gissning för 100 tomtepengar. Köpet är låst tills finalen har avgjorts utan lösning. De nya gissningarna lämnas i hemlighet och rättas samtidigt. Har flera rätt vinner den med mest tomtepengar; vid lika saldo gäller utslagsminispelet. Högst en köpt gissning per spelare efter varje extra minispel, utan gräns för totalt antal. Spelet fortsätter tills någon löser mysteriet.

Byggt (#312, beslut enligt rekommendation, delegerat av ägaren 2026-12-26): efter bedömningen trycker alla Klar och Nästa. Ett slumpat minispel går direkt till Snart minispel, utan väntetid före. Sedan går det fem minuters betänketid utan diskussion. Gissningen betalas när den lämnas, att avstå är gratis, och den som inte har råd väntas inte in. Under de extra minispelen finns ingen fri gissning.

## 2026-12-18 – Gissningsrespons och ledtrådsprogression
- Vem får lösas tidigare, alla fyra är svåra före slutet utan köpta samtal (ägaren 2026-12-30 och 2026-12-31, se [mysteriet](MYSTERY_SPEC.md#så-byggs-ledtrådarna-tolkningar-2026-12-30-ej-bekräftade)); det ersätter att ingen entydig lösning får finnas före tionde minispelet. Gissningsrespons får taktiskt möjliggöra tidigare lösning. Efter sjätte minispelet (tidigare tredje rundan) får spelare gissa skyldig, föremål, plats och motiv; vid fel offentliggörs endast antalet rätt, aldrig vilka kategorier eller kombinationen.

## 2026-12-18 – Utslagsminispel
Vid delad förstaplats i utslagsminispelet spelas ett nytt utslagsminispel mellan de kvarvarande förstaplacerade spelarna. Upprepa tills en ensam vinnare återstår.

## 2026-12-18 – Kort utslagsomspel
Ett omspel vid lika resultat ska vara en kraftigt förkortad version av utslagsminispelet, aldrig ett helt ordinarie spel eller ett helt minispel i full längd. Endast kvarvarande förstaplacerade deltar. Minimera väntetiden för övriga spelare. Exakt tidsgräns fastställs senare. Minispelet slumpas bland de befintliga (beslut 2026-12-20).


Vid fortsatt oavgjort slumpas ett nytt minispel. Inget särskilt utslagsspel byggs (ersätter förtydligandet 2026-12-18 om samma grundmekanik).

## 2026-12-18 – Finalgissningar (ersätter tidigare begränsning till en slutgissning)
I finalen efter tionde minispelet får varje spelare använda samtliga återstående gissningar (0–2). Alla slutgissningar lämnas hemligt före gemensam bedömning. Ingen återkoppling om antal rätt ges mellan gissningarna eller till övriga spelare under finalgissningen. Tidigare regler om vinst och utslag gäller.

## 2026-12-20 – Förtydligad mysteriedesign och final
- Start och final på torget i byn. Torget är inte en separat elfte plats. Övriga nio platser: Gamla biblioteket, Skogsstigen, Tomteverkstaden, Frusna sjön, Kyrkan, Bastun, Pepparkaksbageriet, Renstallet och Julpostkontoret. Ordningen slumpas. Platserna är bekräftade av ägaren 2026-12-23.
- Alla får veta vad som hänt vid mysteriets introduktion, utan att någon av de fyra lösningskategorierna avslöjas. VEM: nisse; VAD: föremål som användes; VAR: plats för händelsen; VARFÖR: motiv. Tomteland har en fast bank med åtta föremålsalternativ per spelläge, gemensam för dess scenarier. Creator väljer endast logiskt kompatibla lösningar; illustrationer och ljud återanvänds.
- Barnläget: inga mord, personskador eller mörka motiv. Tokiga missöden och otur, känslostyrda handlingar. Grundpaketet är exakt tio motiv, och spelaren väljer bland alla tio med exakt ett rätt (beslut 2026-12-22): Hade bråttom; Bus som gick fel; Ville få en kompis; Ville ha samma sak; Ville hjälpa till; Var nyfiken; Ville överraska; Blev rädd; Blev arg; Förstod fel. Varje motiv har en egen bild. Samma formulering i uppläsning och svarsalternativ. Vuxenmotivens idébank finns i beslutsloggen, slutligt urval öppet.
- Final på torget: fem minuter öppen diskussion, inledd med frågan ”Vill ni fråga varandra någonting innan vi bestämmer oss?”; därefter högst fem minuter betänketid och hemlig slutgissning. TV visar nedräkning i båda faserna. Röstfasen avslutas automatiskt när alla skickat in sina slutliga svar. Uteblivna svar, se Gissning och vinst. Samtal är fritt: spelare får prata, diskutera och byta information med varandra före slutgissningen, även under betänketiden (beslut 2026-12-23).
- Granskningsprincip: kontrollera nya förslag mot befintliga beslut och spelmekanik; lös konflikter genom motfrågor innan nya beslut fastställs.
- Öppet: exakt tidpunkt för mysteriets introduktion i relation till första minispelet; tidigare spec anger efter första minispelet. Antalet alternativ får skilja mellan kategorier: tio platser, åtta föremål och tio motiv. Validator kontrollerar svårighetsgrad och lösbarhet istället för lika antal.

## 2026-12-23 – Hemligheter och placeringslista (godkänt av ägaren, muntligt)
- Spelarnas svar är hemliga tills en vinnare är utsedd. Vinnaren avslöjar det rätta svaret. Mysteriets sanning förklaras i finalen, enligt ovan.
- Placeringslistan har en kolumn per kategori (VEM, VAD, VAR, VARFÖR) och en rad per spelare. Rätt svar markeras med en bock som symbol, inte bara med färg (designsystemet). Svar som avviker från det rätta visas med röd text: spelarens svar står i cellen (ägaren, muntligt). Inget kryss. Svarets text är själv signalen, så färgen är inte ensam signal enligt [AGENTS.md](../../AGENTS.md) krav 5.
- Placeringslistan är tillgänglig för alla samtidigt, se [spelarantal](SPELARANTAL_SPEC.md).

## Gissningsikonen (beslut 2026-12-23)
Symbolknappen i marginalen, på samma plats som förstoringsglaset, med namnet ”Gissningar”. Grå med lås och inaktiv före sjätte minispelet, gul med öppet lås och aktiv efter. Formen bär signalen. Servern skickar läget även när gissningen är stängd. Se [beslutet](../DECISIONS.md).

## Marginalen (ägaren 2026-12-24, #441)
Symbolen ligger uppe till vänster på mobilen, bredvid Spelbok (ersätter platsen ovan). Upplåst gissning går att öppna i alla faser, även under minispel. Grön kant och prick när gissningen har öppnat och spelaren inte har tittat, och när slutgissningen väntar. Se [besluten](../DECISIONS.md).
