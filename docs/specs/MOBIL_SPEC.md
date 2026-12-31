# Mobilen: hemligheter, signaler och fast vy
[Till spelreglerna](../../GAME_SPEC.md)

## Mobilens signaler och hemligheter

Reglerna gäller alla nuvarande och framtida spelmoment, från anslutning till final.

- **Inkommande samtal.** Bybosamtal ska se ut och kännas som ett vanligt inkommande telefonsamtal i Tomtelands stil, med en tydlig svarsknapp, ringsignal och vibration när den är aktiverad och stöds. Telefonen ringer som på riktigt och någon är i luren: när man svarar hörs rösten direkt, utan [ljudsymbolen för uppläsning](../design/DESIGN_SYSTEM.md#tom-skärm-beslut-2026-12-22-ägaren) (beslut 2026-12-22).
- **Medan berättaren talar (beslut 2026-12-23, #583).** På mobilen står det ”Titta på TV:n”. Spelaren kan ändå byta vy, till exempel öppna detektivboken. Ljudet spelas bara på TV:n, där texten också står. Allt som berättaren sagt sparas i detektivboken, går att bläddra bakåt i och finns kvar efter återanslutning. Ersätter raden med berättarens text i mobilen (#346).
- **Diskret signal.** När spelarna behöver flytta uppmärksamheten till mobilen, exempelvis efter tal på TV:n, ge endast en kort vibration om den är aktiverad och stöds. Spela inget ljud.
- **Sekretess går först.** Om bara en eller några får hemlig information ska ingen telefon ringa eller vibrera för händelsen. När alla får information samtidigt kan alla få samma signal samtidigt, även om innehållet är individuellt. Avslöja aldrig mottagare genom signalens tidpunkt, längd eller mönster. Undantag: [anonyma samtal](#anonyma-samtal-beslut-2026-12-22) får ringa hos en ensam spelare.
- **Varje hemlighet kräver ett aktivt val.** Visa bara en neutral uppmaning utan avslöjande namn, bild eller text. Varje spelare måste själv trycka på ”Jag är redo” innan innehållet visas eller läses upp. Visa aldrig privat innehåll på TV:n. Spela aldrig upp hemligheter i högtalarläge. Om privat ljud inte kan säkerställas, erbjud privat läsning efter bekräftelsen. Undantag: [samtalen](#så-hörs-ett-samtal-beslut-2026-12-30), där den gröna luren är det aktiva valet (beslut 2026-12-30).

### Detektivstugan (beslut 2026-12-26, #892)

Efter auktionen i varje varv ([spelordningen](SPELORDNING_SPEC.md#sekvens)) kommer man till detektivstugan. Den varar högst 5 minuter, eller tills alla har tryckt på den gröna Klar-knappen. Tolkning: frånkopplade väntas inte in. Det är inget nytt rum. Här kan man:

- ta emot och ringa samtal och få veta ledtrådar av nissar. Alla ledtrådar kommer i samtal på telefonen, en egen per spelare och samtal. Inga ledtrådar visas på TV:n ([mysteriet](MYSTERY_SPEC.md#presentationer-och-ledtrådar-ägaren-2026-12-26))
- köpa uppdrag
- fylla i detektivboken med ledtrådar

**Samtal ringer bara här** (beslut 2026-12-28, [#1117](https://github.com/zaida-wiss/tomteland/issues/1117)): både anonyma och köpta samtal. Ett samtal som inte hörts klart när stugan stängs ligger kvar till nästa stuga, och mobilen säger att ett köpt samtal kommer där (tolkning). Bara minispel har ingen stuga och inga samtal. Stugan har ägarens bild som bakgrund, och på TV:n sitter namnet och tiden på en liten glasplatta på korktavlan.

Byggt i dag: stugan är fönstret på 3 minuter efter minispelet, före auktionen. Ordningen och de 5 minuterna ovan byggs i [#314](https://github.com/zaida-wiss/tomteland/issues/314).

### Rummet på platsen (beslut 2026-12-26, #892)

Efter detektivstugan går man till en ny plats och kommer in i ett rum. 5 nissar syns i bild och presenterar sig själva: de säger vilken platsen är och hur de hänger ihop med den. Ingen textskärm. Det de säger är ordagrant texten om dem i [spelboken](#spelboken-beslut-2026-12-23). Alla 30 har presenterat sig senast vid runda 6. Presentationerna ger bara personlighet, karaktär och vad nissen gör, inga ledtrådar; kunskapen gör att senare ledtrådar går att koppla till nissar.

Öppet ([#901](https://github.com/zaida-wiss/tomteland/issues/901)): texterna har ännu ingen platsanknytning eller roll, det är inte bestämt om runda 6 räknas med torget, och inte heller vilka som presenterar sig på platserna därefter.

### På platsen och efter minispelet (beslut 2026-12-26, #892)

På platsen aktiverar man fördelar och uppdrag. Uppdragen ska vara avklarade innan man lämnar platsen. Sedan spelas minispelet och resultatet visas: hur det gick, hur uppdragen gick och vilka som klarade sig. Därefter börjar nästa varv med auktionen. Det finns ingen egen väntetid efter minispelet. Tolkning: steget på platsen har ingen egen klocka utan slutar när alla tryckt på Redo på Snart minispel. Byggt 2026-12-27 (#1030): det finns ingen väntetid före minispelet.

I resultatet visar TV:n hur många anonyma tips som delats ut, vem som har köpt samtal (aldrig vem de ringde eller vad som sades, beslut 2026-12-24, #760), hur många uppdrag som köpts och vem som lyckats med sitt uppdrag utan att någon tryckt på Misstänkt-knappen eller använt Avslöja uppdrag. TV:n visar också vem som avslöjade ett uppdrag (beslut 2026-12-22) och alltid vilka fördelar som har använts och hur utfallet blev ([Fördelar](FORDELAR_SPEC.md#när-fördelar-får-användas-beslut-2026-12-23-462), beslut 2026-12-23).

Sammanställningen presenteras kategori för kategori, en i taget (beslut 2026-12-23, #155). För varje klarat uppdrag visar TV:n namnet och vad uppdraget var. Uppdrag som avslöjades eller aldrig startades visas inte.

Man börjar spelet med 0 tomtepengar. Att ta ett uppdrag kostar 50 tomtepengar. Lyckas man får man 100.

**Uppdragen i en egen panel (beslut 2026-12-23, #462).** Den som tar uppdrag hittar dem i en likadan utdragbar panel som [fördelarnas](FORDELAR_SPEC.md#så-visas-fördelarna-beslut-2026-12-23-462). Där samlas uppdragen som ska utföras innan man lämnar platsen. Uppdragen är hemliga och syns bara på den egna mobilen. De två handtagen sitter på olika ställen i marginalen längst ner på mobilen. Uppdragens handtag har en liten ikon för uppdrag bredvid pilen.

- Ett uppdrag får startas även under paus och medan ett minispel pågår (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #496.
- Ett köpt uppdrag ligger i panelen som bara en uppdragssymbol, tills man trycker igång det. Det kan ligga kvar till en senare plats.
- När man trycker på symbolen aktiveras uppdraget och man läser ett meddelande om vad man ska göra ([uppdragen](UPPDRAG_LISTA.md)). En ljudikon läser upp texten. Tolkning: bara när man trycker på den, eftersom uppdraget är hemligt.
- Ett aktiverat uppdrag måste utföras innan man lämnar platsen, annars försvinner det ur panelen. Man får inga 100 och inte tillbaka de 50 man betalade (bekräftat av ägaren).
- Bara aktiverade uppdrag kan avslöjas. Väljer någon en spelare vars uppdrag inte är aktiverat är det fel gissning, och uppdraget ligger kvar (beslut 2026-12-23, #155).
- Man har klarat uppdraget om ingen har avslöjat en, varken med Misstänkt eller Avslöja uppdrag. Man måste också kunna redovisa vad man har gjort (beslut 2026-12-23, #155). Uppdraget måste göras i rummet inför minst en annan spelare, så att det finns vittnen ([uppdragen](UPPDRAG_LISTA.md)). Redovisningen är muntlig, och spelarna sköter den själva. Därefter kan de protestera.
- **Protest (beslut 2026-12-23, #155).** Efter varje plats minispel, i sammanställningen, har spelarna 10 sekunder på sig att trycka på Protestera, om de menar att ingen har sett ett uppdrag bli gjort. Trycker någon pausas spelet, och TV:n visar ”Protest pågår” tills rösterna har kommit in: var och en kryssar på sin egen mobil för namnen det gäller. Trycker ingen går spelet vidare. Protesterar en majoritet mot ett uppdrag räknas det inte, och spelaren får inga 100. Tolkning: majoriteten är mer än hälften av de andra anslutna spelarna, man kan inte protestera mot sitt eget uppdrag, det kostar inget, och TV:n visar inte vem som protesterade. Spelet väntar på alla anslutna spelares röster, även den som inte kryssar för något, men aldrig på frånkopplade.
- Tolkning: handtaget syns alltid, precis som fördelarnas, eftersom panelerna ska vara likadana.

**Välja en spelare (beslut 2026-12-23, [#474](https://github.com/zaida-wiss/tomteland/issues/474)).** Listan med alla spelare visas bara på TV:n. När man ska välja någon på mobilen, till exempel rösta, peka ut eller markera vem som gissade rätt, visas ett rutnät med tre nissar i bredd. Varje ruta visar bara ansikte och namn. Ryms inte alla skrollar rutnätet nedåt. Den man väljer får en tydlig ram och en bock.

**Detektivboken upp till 30 spelare (beslut 2026-12-23, #438).** Alla spelare syns i misstänkt-kolumnen, i kategorierna och i relationskartan. Varje spelare är en symbol i ett kompakt rutnät som scrollar. Undantag: misstankarna är en lista (ägaren 2026-12-23, #565, se [speldetaljer](SPELDETALJER_SPEC.md)). Kolumnrubrikerna står fast. Ingen layout är bekräftad i pixlar än.

Misstänkt-knappen har alla, den köps inte på auktionen. När man trycker visas en lista med alla andra spelare, inte en själv, med namn, nissenamn och bild, och man väljer den man misstänker, en gång per plats (beslut 2026-12-22). Har den personen ett aktiverat uppdrag har det misslyckats, och den som tryckte först hade rätt. Att trycka på Misstänkt kostar 50 tomtepengar. Var det rätt får man 100, var det fel får man inget. Man får ta på sig uppdrag sent, och tryck som gjordes före man fick uppdraget räknas inte.

Så är den byggd (2026-12-26, #324): knappen är ett förstoringsglas i marginalen uppe till vänster och syns medan man är på platsen (tolkning 2026-12-26; koden visar den ännu i väntan efter minispelet, [#900](https://github.com/zaida-wiss/tomteland/issues/900)). Först **Peka ut** i listan drar pengarna. De 100 betalas ut när gruppen lämnar platsen, så att saldot inte avslöjar utfallet i förväg.

Tappar TV:n anslutningen under väntan, till exempel när batteriet tar slut, pausas spelet så att tiden fryser ([#338](https://github.com/zaida-wiss/tomteland/issues/338)).

Pausas spelet på TV:n kan spelarna fortfarande fylla i sina anteckningar om misstänkta ([#316](https://github.com/zaida-wiss/tomteland/issues/316)).

### Anonyma samtal (beslut 2026-12-22)

Samtalen får ringa hos enskilda spelare. Alla får det anonyma samtalet gratis varje varv; fler samtal köps för tomtepengar (beslut 2026-12-26). De ringer i detektivstugan och ger bara små ledtrådar (anonyma tips, tidigare även kallade ”Dagens tips”). På varje plats får varje spelare ett anonymt tips, någon gång i [detektivstugan](#detektivstugan-beslut-2026-12-26-892). De behöver inte ringa samtidigt, så alla får lika många. Anonyma tips visas aldrig på TV:n. Där lär man känna nissarna bara i [rummet på platsen](#rummet-på-platsen-beslut-2026-12-26-892) och när Berättaren pratar med nissarna, utan ledtrådar.

1. Telefonen ringer och vibrerar tills spelaren trycker på den gröna luren. Skärmen ser ut som ett samtal på en iPhone och visar ”Anonym Nisse ringer”. Bilden på den som ringer visar bara en typisk röd tomteluva. Den röda luren syns men fungerar inte.
2. Spelaren trycker på luren och sätter den mot örat. Rösten och texten kommer direkt ([så hörs ett samtal](#så-hörs-ett-samtal-beslut-2026-12-30)).
3. Den som ringer säger varken namn eller roll.

Samtalet säger spelarens egen [ledtråd ur mysteriet](MYSTERY_SPEC.md#så-byggs-ledtrådarna-tolkningar-2026-12-30-ej-bekräftade) (#904). Var och en får egna ledtrådar (#1266), vilket ersätter var sin provtext per plats (#213).

Tolkning ([#212](https://github.com/zaida-wiss/tomteland/issues/212), inte bekräftad av ägaren): hoppar TV:n över väntetiden väntar de tips som är kvar till nästa stuga (beslut 2026-12-28, #1117). Ett samtal är besvarat först när spelaren har hört tipset och lagt på med den röda luren; till dess ringer det om efter en återanslutning. Det ringer aldrig under paus, under auktionen eller medan ett minispel förbereds eller pågår, utan efteråt.

### Så hörs ett samtal (beslut 2026-12-30)

Gäller alla samtal, anonyma och köpta ([#1224](https://github.com/zaida-wiss/tomteland/issues/1224)).

- Medan det ringer står det ”Ta på dig hörlurar eller sänk volymen” vid gröna luren, på alla telefoner, och en ljudknapp läser upp det (`samtal-horlurar.mp3`, [#1230](https://github.com/zaida-wiss/tomteland/issues/1230)). Man väljer själv; svarar man utan hörlurar kan rösten höras i högtalaren.
- Man trycker på den gröna luren och hör direkt. Ingen Redo-knapp. Texten står på skärmen.
- Först en sekunds tystnad (`samtal-lyft.mp3`), så att mobilen hinner till örat (tolkning).
- Ljudknappen läser upp samtalet igen, hur många gånger man vill, tills man lägger på. Ett nytt tryck medan rösten hörs stoppar den.
- Ljudet ska höras i örat. Sidan ber aldrig om mikrofonen. Vart ljudet går bestämmer webbläsaren:

| Telefon | Vad som går | Status |
|---|---|---|
| iPhone, iOS 16.4 och senare | Sidan sätter `navigator.audioSession.type` till `play-and-record` medan rösten spelas och `auto` efteråt. Enligt en [rapport i WebKits felregister](https://bugs.webkit.org/show_bug.cgi?id=218012) (iOS 18.6) går ljudet då till luren. [Specen](https://www.w3.org/TR/audio-session/) lovar det inte | **Inte provat på enhet** |
| Android | Går inte att välja: `setSinkId` [stöds inte](https://github.com/mdn/browser-compat-data/blob/main/api/HTMLMediaElement.json) på grund av en begränsning i Android, och Audio Session API saknas | Spelas i högtalaren eller hörlurarna |

### Köpta samtal (beslut 2026-12-22)

Att ringa en nisse kostar 50 tomtepengar: man köper samtalet av den [bybo](../../GLOSSARY.md) man väljer. Bara det anonyma tipset är gratis. När man ringer en nisse avvisar nissen samtalet med texten ”Jag är upptagen, kan jag ringa upp om en stund?”, lägger på och ringer sedan upp efter en slumpmässig väntan på 1–10 sekunder. Bybon ringer upp med bild. När spelaren svarar presenterar sig bybon, och tre sekunder senare kommer ledtråden, båda upplästa med nissrösten ([så hörs ett samtal](#så-hörs-ett-samtal-beslut-2026-12-30)). Ledtråden är sann; [i första versionen går alla att lita på](MYSTERY_SPEC.md#sanna-ledtrådar-i-första-versionen-ägaren-2026-12-30).

Ett samtal som köps i detektivstugan startar direkt vid köpet. Köps det utanför stugan väntar det dit (beslut 2026-12-28, #1117). Man kan köpa flera samtal på samma plats, ett i taget: nästa går att köpa när man har lagt på, och varje samtal ger en ny ledtråd (ägaren 2026-12-30, [#1325](https://github.com/zaida-wiss/tomteland/issues/1325)). Uppdrag är högst ett köp per plats, och säljs inte efter ett samtal på platsen, inte heller tvärtom (beslut 2026-12-24, #217 och #220).

### Nisseauktionen (beslut 2026-12-22)

Fördelarna samlas i [Fördelar](FORDELAR_SPEC.md). Reglerna nedan gäller alla fördelar.

- [Samtal](#köpta-samtal-beslut-2026-12-22) och uppdrag köps till sina bestämda priser. Uppdrag behöver inte användas direkt, utan aktiveras på en plats när man vill. Ett köpt samtal ringer direkt (se [köpta samtal](#köpta-samtal-beslut-2026-12-22)).
- Alla fördelar kan sparas och aktiveras när man vill, på valfri plats, men [inte medan ett minispel pågår](FORDELAR_SPEC.md#när-fördelar-får-användas-beslut-2026-12-23-462). En köpt fördel kan sparas hela spelet men används bara en gång. Sedan får man köpa en ny (beslut 2026-12-23, #462).
- Man får alltid veta om den som aktiverade en fördel fick ut något av det.
- Man bjuder på Avslöja uppdrag, på Tjuvkika (en ny ledtråd), på Friköp, på Tjuvknep och på Peka ut. Med Tjuvkika väljer man en spelare och får dennes nyaste ledtråd som man inte redan har själv. [Gränsen för hur många som får samma information](MYSTERY_SPEC.md) gäller köpta fördelar.
- Varje [varv](SPELORDNING_SPEC.md#sekvens) börjar med auktionen, även direkt efter Would you rather: resultat, auktion, detektivstugan, ny plats (beslut 2026-12-26, #892). Före den första auktionen visas [vad som har hänt](SPELORDNING_SPEC.md#vad-som-har-hänt-beslut-2026-12-27-946), och auktionsskärmen visar bara auktionen (#946). Efter den sista platsen hålls ingen auktion.
- Auktionen ligger direkt i vyn, aldrig i en dialog eller ruta ovanpå (beslut 2026-12-28, [#1074](https://github.com/zaida-wiss/tomteland/issues/1074)). Sakerna visas som klickbara bilder med namn. Budet (belopp och ”Bjud”) visas först för den sak man har klickat på, och man kan byta sak. ”Avstå” finns hela tiden. Den valda har grön kant.
- Salen (beslut 2026-12-28, [#1123](https://github.com/zaida-wiss/tomteland/issues/1123)): på TV:n står fördelarnas bilder på bakgrundens fem podier, placerade efter bildens koordinater så att de sitter rätt i alla bildformat. Mitten fylls först; fler än fem blir en vanlig rad. TV:n visar bara fördelarna, aldrig köp av samtal eller uppdrag. Mobilen visar ett utsnitt med samma podier, och hela podiet går att trycka på.
- Längst ner på mobilen finns Samtal och Uppdrag med det fasta priset under (#1123). De köps direkt, under hela budgivningen och fram till att allt är sålt, [samtal flera gånger och uppdrag en gång per plats](#köpta-samtal-beslut-2026-12-22). Pengarna i det egna budet går inte att handla för. Ett köpt samtal ringer i detektivstugan (#1117); till dess är knapparna grå och det står att samtalet kommer där. Har man redan köpt eller inte har råd är knapparna grå med förklaring. Har nissarna inget nytt att berätta är bara Samtal grå, med den förklaringen (#1349). Saldot upprepas inte i vyn; det står vid symbolen högst upp.
- ”Avstå” har en överstruken peng bredvid texten, och höjningarna +1 och +10 är runda mynt (2026-12-28, [#1093](https://github.com/zaida-wiss/tomteland/issues/1093); att auktionen räknas som satsning är en tolkning).
- Man får veta vad sakerna är (beslut 2026-12-28, #1074). Medan de dolda buden läggs berättar TV:n om varje sak, med förinspelad uppläsning och samma text utskriven. På mobilen står kort text om den valda saken, och när TV:n har berättat klart finns en ljudknapp som läser upp den. Texterna står i `server/src/auction.ts`; klippen skapas med `npm run voice`. Ljudknappen finns också under den öppna budgivningen. Utan tomtepengar går det att klicka och lyssna, men inte bjuda.
- Varje sak man bjuder på finns i ett exemplar per auktion. Man får bara bjuda på en sak per auktion, valfri. Först lägger alla som vill ett dolt bud. Buden visas på TV:n först när alla har lagt sina. Sedan blir det öppen budgivning, men bara de som lade ett dolt bud på saken får fortsätta buda på den (beslut 2026-12-23, #462). TV:n visar budkrigen live, parallellt. I den öppna delen måste ett nytt bud vara högre. Har två lagt samma högsta dolda bud leder den som lämnade det först; den andra måste höja för att ta över. Det är sålt när ingen har höjt på 10 sekunder; TV:n räknar ner synligt och varje nytt bud startar om nedräkningen. Lägsta höjning är 1 tomtepeng. Man höjer med knapparna ”+1” och ”+10” eller skriver in summan själv. Den som leder kan inte höja sig själv, och även en sak med en enda budgivare räknas ner (beslut 2026-12-26, #492).
- Friköp säljs på bud, inte till fast pris. Har man det och blir utpekad kan man passa vidare uppgiften. Det gäller även den som lottas till att visa en charad ([Julcharader](minispel/julcharader.md#antal-charader-och-vem-som-visar), beslut 2026-12-23). Har man inte Friköp måste man göra uppgiften eller betala dubbelt så mycket som köparen betalade för Peka ut för att slippa ([Peka ut](PEKA_UT_SPEC.md#så-syns-peka-ut-beslut-2026-12-23-462), beslut 2026-12-23).
- Fördelen Tjuvknep ([#362](https://github.com/zaida-wiss/tomteland/issues/362), hette Hacker): du väljer valfri tävling, kopierar valfri spelares poäng och dubblar den, i stället för att delta själv. Man väljer spelare före tävlingen. Säljs på bud, inte till fast pris.
- Avslöja uppdrag är skilt från [Misstänkt-knappen](#på-platsen-och-efter-minispelet-beslut-2026-12-26-892): man väljer en spelare och får säkert veta om hen har ett uppdrag, och då misslyckas det. Frikort, Snöstorm och tomtegröt finns inte i spelet.
- Peka ut säljs på bud och bestämmer vem som får göra något som kräver socialt mod, till exempel charader. Specen: [Peka ut](PEKA_UT_SPEC.md). Det är bara för nöjes skull, vilket spelarna inte nödvändigtvis vet från början. Den utpekade kan passa vidare om hen har Friköp.

### Presentationsrundan

Gå igenom reglerna innan första samtalet. Förslag på berättarreplik

> Stäng av ljudlöst läge och slå gärna på vibrationer. När det ringer är det dags att svara. När mobilen bara burrar, ta en titt på den. Har du fått en hemlighet? Se till att ingen annan ser skärmen och tryck på ”Jag är redo”. I ett samtal trycker du på den gröna luren och håller telefonen mot örat. Använd hörlurar om rösten hörs i högtalaren.

## TV-kontroll till en spelare (ägaren 2026-12-30, inte byggt)
En ikon högst upp i mitten på TV:n. Spelledaren väljer en spelare, den spelarens mobil styr skärmen och spelledaren kan ta tillbaka kontrollen ([#1213](https://github.com/zaida-wiss/tomteland/issues/1213)).

## Fast mobilvy i hela spelet

Från anslutning till final ska mobilvyn ligga still i alla nuvarande och framtida lägen, inklusive berättarläge, spelläge, gissningsläge och röstningsläge. Hela den aktuella vyn ska rymmas på skärmen. Spelaren ska kunna se all nödvändig information och nå alla val och kontroller utan att skrolla i sidled eller höjdled. Det gäller även inne i paneler. Undantaget är långa listor och rutnät (gissningen, misstankarna, spelboken), som får skrollas neråt (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #174. När innehållet blir omfattande delas det upp i flikar. I spelboken växlar spelaren exempelvis mellan Anteckningar, Misstänkta och Relationer. Bevara inmatning vid flikbyte.

I Would you rather ska frågan, fem svar, den svarta startplatsen, båda nissarna och Klar synas på samma yta. Båda nissarna dras till samma fem svar. Att dra en nisse får aldrig flytta sidan. Använd inga separata flikar för placeringarna.

Verifiera på små och stora mobilskärmar med långa svar, synliga webbläsarfält och öppet tangentbord där text matas in. Anpassa layouten efter tillgänglig yta. Dölj inget innehåll för att slippa skrollning och behåll tillgänglig förstoring.
- Under introduktionen visas den egna nissen i hel figur, minst halva skärmens höjd (#379).

## Spelboken (beslut 2026-12-23)
Spelboken öppnas med en diskret symbol uppe till vänster i marginalen. Den stängs med ett kryss uppe till höger i boken, som ligger kvar när innehållet rullar, i både barnläget och vuxenläget (ägaren 2026-12-30, [#1304](https://github.com/zaida-wiss/tomteland/issues/1304)). Symbolen i marginalen stänger också. Den är skild från detektivboken ([#330](https://github.com/zaida-wiss/tomteland/issues/330)) och visar alla 30 nissar med bild, namn och roll från start. Rollen är synlig för alla spelare direkt, även för nissar utan spelare. Texten om nissen kommer från [personligheterna](../design/NISSE_PERSONLIGHET.md) och är ordagrant det nissen säger i rummet på platsen. Den är låst från start och låses upp för alla spelare när nissen har presenterat sig i rummet eller intervjuats av berättaren, och för den enskilda spelaren i ett privat telefonsamtal med nissen. Ledtrådar från privata samtal är personliga och gäller bara den spelare som tar emot samtalet. Varje nisse går att fälla ut: då står helkroppsnissen bredvid den långa texten. Infälld syns bara ansiktet, som i poängställningen ([#893](https://github.com/zaida-wiss/tomteland/issues/893)). Se [beslut](../DECISIONS.md) och [#589](https://github.com/zaida-wiss/tomteland/issues/589).

Mottagna ledtrådar antecknas automatiskt ([#1215](https://github.com/zaida-wiss/tomteland/issues/1215)). I barnvyn gråar spelet självt ut det som ett tips utesluter ([#949](https://github.com/zaida-wiss/tomteland/issues/949)). Alla 30 nissar går att misstänka, med bild och namn ([#1217](https://github.com/zaida-wiss/tomteland/issues/1217), byggt). Ägaren 2026-12-30. Byggt, med dessa tolkningar (ej bekräftade): varje hörd ledtråd blir en egen punkt och kommer inte tillbaka om man raderar den. I barnvyn gråas och kryssas det uteslutna en gång per ledtråd, så barnet kan ändra efteråt. Det som står kvar ligger därmed överst. Vuxna stryker själva. Ägaren 2026-12-30, [#1303](https://github.com/zaida-wiss/tomteland/issues/1303): i vuxenläget hamnar alla ledtrådar av sig själva i anteckningarna, men misstankegraderna ändras aldrig automatiskt.

Varje hörd ledtråd går att få uppläst, för både barn och vuxna, även efter att man har lagt på (ägaren 2026-12-30, [#1229](https://github.com/zaida-wiss/tomteland/issues/1229)). Överst i fliken Anteckningar listas de med en ljudknapp var, i en egen rullande ruta, med raden ”Ta på dig hörlurar eller sänk volymen”. Byggt.

Spelboken går att öppna när som helst, även under slutgissningen och medan man ritar (ägaren 2026-12-31, [#1365](https://github.com/zaida-wiss/tomteland/issues/1365), [#1368](https://github.com/zaida-wiss/tomteland/issues/1368)). Redo, Klar och Nästa ligger ovanpå den öppna boken. Under anteckningarnas flik står vilka som har gissat och hur många rätt, tills det finns en vinnare ([#1367](https://github.com/zaida-wiss/tomteland/issues/1367)).

## Utfällning av misstänkta (beslut 2026-12-24)
Varje nisse i misstankelistan kan fällas ut, även den som inte längre är misstänkt, och visar det som framkommit om nissen ([beslut](../DECISIONS.md), [#685](https://github.com/zaida-wiss/tomteland/issues/685)). En rad i taget är utfälld. Det alla fått veta står för alla, det bara en spelare fått veta står bara för den spelaren, märkt ”Bara du vet”. TV:n får ingenting av det. Listan fylls på allt eftersom ([#1221](https://github.com/zaida-wiss/tomteland/issues/1221)): efter ett hört, köpt samtal har nissen presenterat sig för den spelaren, med texten ur [personligheterna](../design/NISSE_PERSONLIGHET.md) och sin allergi (eller ”Har ingen allergi.”, tolkning, ej bekräftad). Det som framkommer på annat sätt om en nisse, spelad eller inte, läggs i spelmotorns `found` med nissens id. Mottagna ledtrådar tillkommer med [#904](https://github.com/zaida-wiss/tomteland/issues/904).

## Lägsta bud på auktionen (beslut 2026-12-23)
Lägsta bud är 1 tomtepeng. Se [beslutet](../DECISIONS.md).

## Mobilen i Bara minispel (beslut 2026-12-27, #816)
I menyn visar mobilen bara att nästa minispel väljs på TV:n. Spelbok och gissningar finns inte. Se [skärmarna](SPELORDNING_SPEC.md#skärmarna-beslut-2026-12-27-816).
