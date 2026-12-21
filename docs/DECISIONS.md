# Beslutslogg

## 2026-12-16 – Godkända arbetsflödesbeslut
- Repot förblir offentligt. Inga hemligheter eller privata uppgifter i repot.
- Codex som huvudagent, med Matt Pococks arbetsflöde anpassat för mobil och röst.
- Ingen implementation innan planeringen är godkänd.
- Under implementation ska projektägaren kunna öppna en webbaserad förhandsvisning på telefonen utan installation. Automatiska förhandsvisningar av nya funktioner ska möjliggöra test och godkännande före sammanslagning till huvudversionen.

## Öppet
- Val av hosting och preview-tjänst (Vercel är ett förslag, inte ett låst teknikval).
- Konfiguration och verifiering av automatiska förhandsvisningar återstår inför implementation.

## 2026-12-16 – Äldre mobiler
- Spelet ska fungera även på äldre iPhones och enklare Android-telefoner, inklusive ungefär fem år gamla modeller.
- Exakta minimiversioner och testmatris återstår att fastställa.

## 2026-12-16 – Återanslutning
- Spelare ska automatiskt kunna återansluta efter tillfälligt nätavbrott eller stängd webbläsare utan att förlora sparade framsteg eller sin spelidentitet.
- Hantering av pågående tidsbegränsade utmaningar vid avbrott återstår att besluta.

## 2026-12-16 – Surfplattor och avbrott i tävling
- Spelargränssnittet ska även fungera på iPad och andra surfplattor.
- Om en spelare tappar anslutningen mitt i en tävling pausas spelet för alla. Anslutna spelare får på sina enheter välja mellan att vänta på medspelaren och att fortsätta utan denne.
- Majoriteten avgör om spelet fortsätter utan spelaren. Lika röstetal, uteblivna röster och villkor för återinträde efter fortsatt spel är öppna frågor.

## 2026-12-16 – Återinträde
- En frånkopplad spelare får återvända även efter att gruppen har spelat vidare. Hantering av missade individuella belöningar återstår att besluta.

- Vid återinträde berättar medspelarna vad som hänt och vilka gemensamma ledtrådar som missats. Ingen automatisk sammanfattning ges. Missade individuella belöningar är fortfarande en öppen fråga.

- Om gruppen har fortsatt spela får återansluten spelare vänta tills pågående tävling är avslutad innan aktivt återinträde.

- Återansluten spelare får följa pågående tävling som åskådare utan att delta eller påverka tävlingen, fram till aktivt återinträde.

## 2026-12-16 – Manuell paus
- Hela spelet ska kunna pausas manuellt och återupptas flera timmar senare med bevarat speltillstånd. Behörighet att initiera paus och återupptagning återstår att besluta.

## 2026-12-16 – Naturliga pauspunkter och flexibelt återinträde
- Spelets naturliga val mellan moment fungerar som beredskapssignaler; exempelvis val av fördel. En separat fortsätt-knapp behövs inte nödvändigtvis. Spelet kan vila medan spelarna inte gör sina val.
- Tidigare regel om återinträde efter avslutad tävling gäller som grundregel. Undantag tillåts för minispel där återinträde mitt i spelet fungerar utan att spelaren behöver ha följt tidigare moment och utan orättvisa. Varje minispel behöver definiera sin återinträdespolicy.
- Exakta regler för inaktivitet, väntetid och när gruppen får gå vidare återstår.

## 2026-12-16 – Tidsgränser och återställning av skärmar
- Vanliga spelval saknar tidsgräns; tidsgränser används endast i tävlingar.
- Spelsessionen ska bevaras när TV:n stängs av eller när en spelare tillfälligt använder telefonen till annat. Både gemensam skärm och spelarenheter ska enkelt kunna återansluta till samma session med bevarat tillstånd.
- Exakt återanslutningsmekanism återstår att fastställa.

## 2026-12-16 – Sparad session i 72 timmar
- Hela speltillståndet ska kunna sparas i 72 timmar, även när samtliga enheter är avstängda, så att gruppen kan återuppta spelet utan förlorade framsteg.
- Startpunkt för 72-timmarsperioden och hantering efter utgång återstår att fastställa.

## 2026-12-16 – Kostnadskrav
- Spelet ska kunna utvecklas och driftsättas utan kostnad. Teknikval, lagring, hosting och eventuella AI-tjänster måste utvärderas mot detta krav. Inga betaltjänster förutsätts.
- Gratisnivåernas kapacitetsgränser och långsiktiga hållbarhet behöver verifieras innan teknikval låses.

## 2026-12-16 – Kostnadsfri mysteriegenerering
- Nya mysterier ska kunna skapas utan betalda AI-anrop. Spelmotorn får inte vara beroende av en betald AI-tjänst för att skapa eller genomföra mysterier.
- Regelstyrd kombination av förberedda berättelseelement och validering är en föreslagen lösning; detaljer fastställs senare.

## 2026-12-16 – Lokal mysterikhistorik
- Om tidigare spelade mysterier sparas ska historiken lagras lokalt på användarens telefon, inte som permanent central användarhistorik. Detta är skilt från den tillfälliga gemensamma spelsessionen.
- Vilka spelares historik som styr urvalet och hur lokal historik hanteras återstår att besluta.

## 2026-12-16 – Ingen permanent historik (ersätter lokal mysterikhistorik)
- Ingen historik över tidigare spelade mysterier sparas, vare sig centralt eller lokalt. Upprepningar kan därför inte garanterat undvikas.
- Undvik databas om den inte behövs och minimera lokal lagring/cache. Kravet på återupptagbar gemensam session i 72 timmar kvarstår; välj enklast möjliga hållbara lagring för detta.

## 2026-12-16 – Kontofritt spel
- Spelet ska fungera helt utan användarkonton och inloggning. Tillfällig sessionsidentitet ska möjliggöra återanslutning utan permanent användarprofil. Exakt mekanism återstår att besluta.

## 2026-12-16 – Öppen spelstart
- Vem som helst ska kunna starta ett nytt spel direkt via webbadressen utan konto och bjuda in övriga deltagare via QR-kod.

## 2026-12-16 – Inbjudningsalternativ
- Deltagare ansluter via QR-kod eller delbar sessionslänk. Kort manuell spelkod ingår inte i grundversionen.

## 2026-12-16 – Fysiskt sällskap och rörelsefrihet
- Grundversionen är avsedd för deltagare i samma rum eller hus, inte särskilt distansspel.
- En spelare ska kunna lämna rummet tillfälligt med sin telefon utan att detta i sig avbryter spelet. Fysisk förflyttning ska inte likställas med frånkoppling. Tidigare regler för faktisk nätverksfrånkoppling kvarstår tills annat beslutas.

## 2026-12-16 – Berättarröst på mobilen
- Spelaren ska kunna lyssna på berättarrösten i sin egen telefon när spelaren tillfälligt befinner sig i ett annat rum. Exakt ljudstyrning och synkronisering återstår att besluta.

## 2026-12-16 – Mobilljud som tillval
- Berättarröst på mobilen är avstängd som standard. Varje spelare kan själv aktivera den vid behov för att undvika eko i gemensamma rum.

## 2026-12-16 – Jargong och svårighetsgrad
- Gruppen väljer jargong före spelstart: barnvänligt, traditionellt eller busigt.
- Jargongen påverkar berättande, dialog, humor och utmaningar. Barnvänligt ska även ha något enklare mysterier. Exakt svårighetsanpassning återstår.

## 2026-12-16 – Jargonganpassade minispel
- Vald jargong styr även urvalet av minispel. Barnvänligt innehåller enklare ordgåtor och mindre komplicerade tävlingar.

## 2026-12-16 – Naturlig speltid
- Ingen valbar speltid före start. Spelet får ta den tid som berättelsen, rundorna och deltagarnas tempo kräver.

## 2026-12-16 – Jämförbart antal rundor
- Alla mysterier ska ha ungefär samma antal rundor. Exakt antal och tillåten variation återstår att besluta.

## 2026-12-16 – Fem huvudrundor och känslomässiga designmål
- Grundstrukturen är fem huvudrundor utöver introduktion och final.
- Spelets fyra övergripande nyckelord är mys, humor, intresse och glädje. Humor ska ha en särskilt framträdande roll.
- Nyckelorden ska vägleda berättelse, karaktärer, dialog, visuellt uttryck, ljud och minispel genom hela upplevelsen.

## 2026-12-16 – Detektivkänsla och upplevelsemål
- Utöver mys, humor, intresse och glädje ska spelet förmedla en tydlig detektivkänsla.
- Spelet ska roa, stimulera och underhålla. Spelarna ska få undersöka, upptäcka samband och dra egna slutsatser. Mysteriet och underhållningen ska förstärka varandra.

## 2026-12-16 – Kvalitetskriterier och rita-gissa
- De fem ledorden används som kvalitetskriterier för spelets innehåll och mekanik.
- Pictionary-inspirerade rita-och-gissa-moment ska ingå bland minispelen och knytas till mysteriet. Exakt ritgränssnitt och tävlingsregler återstår att besluta.

## 2026-12-16 – Julcharader
- Rita-och-gissa och charader med jultema ska ingå i minispelsutbudet. Charader kan gestaltas fysiskt inför övriga spelare.

## 2026-12-16 – Musik som ledtråd
- Julmusikquiz ingår inte. Traditionellt klingande julmusik i bakgrunden kan uppmuntra observans och bära ledtrådar till mysteriet.
- Musikval och rättigheter måste säkerställas; ledtrådar ska även vara tillgängliga för spelare som inte hör musiken.

## 2026-12-16 – Egen återkommande julsång
- Spelet ska ha en egen traditionellt klingande julsång med möjlighet till diskreta ledtrådar i texten. Använd eget material med säkerställda rättigheter.

## 2026-12-16 – Minispel i varje huvudrunda
- Varje huvudrunda ska innehålla minst ett minispel. Ledtrådar kan förekomma även i minispelen.

## 2026-12-16 – Nöjesmoment och observation under minispel
- Vissa minispel får vara rena nöjesmoment utan direkt koppling till mysteriets handling.
- Ledtrådar kan dyka upp diskret på skärmen under ett minispel och upptäckas av uppmärksamma spelare. Detta är inte en ledtråd som delas ut som tävlingspris.
- Tidigare krav på att nödvändig information inte permanent förloras genom tävlingsresultat kvarstår.

## 2026-12-16 – Rättvis och stegvis ledtrådsfördelning
- Diskreta observationsledtrådar får även visas individuellt på mobiltelefonerna. Antalet individuella ledtrådsmöjligheter ska fördelas rättvist mellan spelarna.
- Ledtrådarnas mängd och informationsvärde ska styras över rundorna så att mysteriet inte kan härledas entydigt för tidigt, även om spelarna delar all tillgänglig information.
- Exakt fördelning och tidigaste avsedda lösningspunkt återstår att besluta. Mysterievalideringen ska kontrollera ledtrådarnas progression.

## 2026-12-16 – Ledtrådarnas progression
- Lösningen ska kunna anas omkring tredje huvudrundan, men först femte huvudrundan ska ge tillräcklig information för entydig härledning. Detta ska kontrolleras vid mysterievalidering.

## 2026-12-16 – Personlig detektivbok och socialt spel
- Varje spelare har en egen privat detektivbok där spelaren kan gå tillbaka och granska sina tidigare ledtrådar.
- Spelet är socialt: spelarna får prata, viska och dela information muntligt med varandra, med undantag för moment som enligt sina regler är tysta.
- Spelarna får inte visa sin egen skärm för andra deltagare.
- Spelare får ljuga om, undanhålla eller förvränga den information de delar muntligt. Mottagaren får själv bedöma trovärdigheten; spelet garanterar inte sanningshalten i andra spelares muntliga uppgifter.

## 2026-12-16 – Egna anteckningar och misstankegrad
- Detektivboken ska även stödja egna privata anteckningar och enkla, snabba markeringar av misstänkta personer.
- Spelaren ska kunna stryka personer som spelaren bedömer vara oskyldiga och markera graden av misstanke, exempelvis på tre nivåer. Markeringar är spelarens egna bedömningar, inte bekräftelser från spelmotorn.
- Gränssnittet ska göra dessa åtgärder så enkla som möjligt; exakt visuell utformning återstår att besluta.

## 2026-12-16 – Visuell misstankeskala
- Spelaren ska kunna dra nissarnas profilbilder längs en privat misstankeskala från utesluten till starkt misstänkt.
- Flera nissar får placeras på samma nivå samtidigt. Markeringarna uttrycker spelarens egen bedömning.
- Exakt antal nivåer och alternativ till draggesten återstår att fastställa.
- Alla nissar börjar på en neutral nivå i varje spelares privata misstankeskala, där spelaren ännu inte tagit ställning.

## 2026-12-16 – Två gissningsförsök och ekonomisk insats
- Varje spelare har högst två individuella gissningsförsök under mysteriet.
- Det första gissningsförsöket innebär att spelaren förlorar alla sina tomtepengar.
- Exakt när gissningar får göras, om kostnaden gäller även vid rätt gissning och vilka konsekvenser ett andra försök har återstår att förtydliga.

## 2026-12-16 – Respons på första gissningen och hemlig vinst
- Efter sin första individuella gissning får spelaren privat veta hur många av de inlämnade delarna som är rätt, men inte vilka delar.
- Vid helt rätt gissning förlorar spelaren inte sina tomtepengar. Att spelaren har vunnit avslöjas inte för övriga deltagare; spelaren fortsätter att delta som vanligt.
- Vid felaktig eller delvis korrekt första gissning förloras samtliga tomtepengar. Detta förtydligar den tidigare regeln om insats.
- Tidpunkt för upplåsning, respons på andra gissningen och hantering av flera vinnare återstår att besluta.

## 2026-12-16 – Upplåsning efter tredje rundan och tidig vinst
- Individuella gissningsförsök låses upp efter avslutad tredje huvudrunda.
- En helt korrekt individuell gissning avslutar spelet i förtid och spelaren vinner. Detta ersätter det tidigare beslutet om att vinnaren fortsätter spela i hemlighet.
- Tidig vinst öppnas genom en korrekt kombination även om ledtrådarna ännu inte räcker för entydig härledning; mysteriets planerade ledtrådsprogression kvarstår.
- Hur avslöjandet presenteras och när andra försöket får göras återstår att besluta.
- Efter en felaktig första gissning låses spelarens andra försök upp först när nästa huvudrunda är avslutad. Hantering av en första felgissning efter sista huvudrundan återstår att besluta.

## 2026-12-16 – Fortsatt deltagande efter två felgissningar
- En spelare som har förbrukat båda gissningsförsöken utan att lösa mysteriet får fortsätta delta i minispelen men kan inte längre vinna mysteriet individuellt.
- Detta innebär inte att spelaren slås ut ur hela spelet. Äldre förslag om byte till bybo och övriga möjligheter till fortsatt påverkan behöver fortfarande samordnas med den nya regeln.
- Spelare som har förbrukat båda gissningsförsöken får fortfarande tjäna tomtepengar samt köpa och använda fördelar och sabotage enligt ordinarie regler.

## 2026-12-16 – Gemensam respons på felgissningar
- Alla spelare får veta när någon har gissat fel och får samma respons från spelet som den gissande spelaren: antalet rätta delar, inte vilka delar som är rätt. Detta ersätter tidigare beslut om privat gissningsrespons.
- Det återstår att avgöra om själva inlämnade kombinationen också ska visas eller hållas privat.
- Spelarens inlämnade kombination visas aldrig för övriga deltagare vid en felgissning. Endast antalet korrekta delar offentliggörs.

## 2026-12-16 – Samtidig slutgissning
- Om ingen har löst mysteriet efter femte huvudrundan får alla spelare som har gissningsförsök kvar lämna varsin hemlig slutgissning samtidigt. Resultaten behandlas gemensamt när inlämningen är avslutad.
- Ingen extra gissning tilldelas den som redan förbrukat båda försöken. Hur flera rätta slutgissningar och en final utan korrekt gissning avgörs återstår att besluta.

## 2026-12-16 – En individuell vinnare
- Spelet ska ha exakt en vinnare. En helt rätt gissning har företräde. Om flera spelare lämnar helt rätt slutgissning avgör högsta kvarvarande saldo av tomtepengar vem som vinner.
- Exakt lika saldo och hur vinnaren utses om ingen lämnar en helt rätt gissning återstår att förtydliga.
- Om ingen spelare gissar hela lösningen korrekt utses ingen vinnare, oavsett antal rätta delar eller saldo av tomtepengar. Detta förtydligar regeln om en individuell vinnare: högst en vinnare, inte en garanterad vinnare.
- Om flera spelare lämnar helt rätt slutgissning och har exakt lika högst saldo av tomtepengar avgörs vinsten genom ett utslagsminispel mellan dessa spelare, i stället för delad vinst. Exakt minispel och hantering av oavgjort i utslagsminispelet återstår att besluta.
- Om samtliga spelare förbrukar sina båda gissningsförsök innan femte huvudrundan spelar gruppen ändå klart den femte rundan och får därefter mysteriets avslöjande utan vinnare.

## 2026-12-16 – Förklarande avslöjande och varierade ledtrådar
- Finalen ska förklara hur ledtrådarna i den aktuella spelsessionen hänger ihop med mysteriets låsta lösning.
- Ledtrådarnas urval och placering ska varieras genom slumpmässigt urval mellan spelsessioner, även när samma mysterietyp återkommer, så att tidigare spelare inte på förhand vet var ledtrådarna finns.
- Slumpen måste begränsas av mysteriets logik, rättvis fördelning, tillgänglighet och ledtrådsprogression. Ledtrådar får inte bli motsägelsefulla eller göra mysteriet olösbart.
- Eftersom ingen permanent historik sparas kan identiska slumputfall inte garanterat uteslutas. Exakt variationsmodell återstår att besluta.

## 2026-12-16 – Begränsad ledtrådsvariation i grundversionen
- Prioritera en färdig spelupplevelse och låg utvecklingsinsats framför stor variation mellan spelsessioner.
- Behåll regelstyrt slumpade mysterielösningar men återanvänd ledtrådarnas presentationsmallar och struktur. Samma presentationsmoment och placeringar får återkomma; särskilda alternativa presentationer eller mekanismer mot upprepning är inte krav i grundversionen.
- Detta förenklar tidigare krav på varierat ledtrådsurval och placering. Ledtrådarnas innehåll måste fortfarande stämma med den aktuella lösningen, fördelas rättvist och följa den beslutade progressionen.

## 2026-12-16 – Personlig misstankemätare och socialt försvar
- Spelaren ska på sin egen mobil få en indikation på hur misstänkt den egna nissen är, baserat på övriga spelares placeringar i sina privata misstankeskalor.
- Mätaren ska ge incitament att försvara sig, argumentera och försöka rikta andras uppmärksamhet mot andra misstänkta genom social interaktion.
- Enskilda spelares bedömningar visas inte direkt; i små grupper kan de ändå vara möjliga att härleda. Exakt beräkning, uppdateringstidpunkt och eventuell ersättning av gemensam anklagelse återstår att besluta.
- Misstankemätaren uppdateras direkt i realtid när någon annan spelare höjer eller sänker den egna nissens placering på sin privata misstankeskala. Ingen väntan till nästa huvudrunda. Tidpunkten kan därför ge indirekta ledtrådar om vem som ändrade sin bedömning.
- Spelaren ser endast sin egen sammanvägda misstankegrad från medspelarna och har ingen skyldighet att avslöja den för någon. Övriga spelares sammanvägda misstankegrader visas inte.
- Misstankemätaren har enbart social funktion. Hög eller låg misstankegrad ger inga automatiska spelmekaniska fördelar, nackdelar, straff eller belöningar.

## 2026-12-16 – Ingen gemensam anklagelse
- Den tidigare formella gemensamma anklagelsen med majoritetsomröstning tas bort. Privata misstankeskalor, personlig misstankemätare och fria sociala diskussioner ersätter den. Mysteriet avgörs genom individuella gissningar enligt tidigare beslut.

## 2026-12-16 – Personlighetsbaserade observationsledtrådar
- Före själva mysteriet besvarar spelarna ett lekfullt personlighetstest med situationsfrågor där de väljer hur de själva skulle agera. Svaren formar nissekaraktärens fiktiva personlighet och utgör underlag för ledtrådar.
- Ledtrådar får innehålla diskreta beteendebaserade antydningar för den observante, som kan öka eller minska misstankar utan att ensamma bevisa skuld. Kopplingen ska inte vara uppenbar.
- En personlighetsbaserad antydan får inte peka ut en unik spelare genom ett svar som endast den personen valt. Flera spelare ska ha valt samma relevanta svar för att det ska kunna användas på detta sätt.
- Om ett svar inte delas av flera spelare behöver den ledtråden väljas bort eller ersättas med ett logiskt giltigt alternativ. Exakt urvalsmekanism och hantering av små grupper återstår att fastställa. Detta är inte ett psykologiskt test eller bevis om verkliga personers egenskaper.
- Personlighetsbaserade observationsledtrådar kan även tala emot misstankar om en grupp nissar som delar ett svar, exempelvis ungefär hälften av spelarna. Syftet är både att stärka och att minska misstankar hos flera möjliga personer, utan att för tidigt göra lösningen entydig.
- Spelarens individuella svar på personlighetstestet är privata under spelet. Endast spelaren själv får se sina svar; andra deltagare får inte se dem via spelets gränssnitt. Spelmotorn får använda svaren för de beslutade ledtrådsmekanismerna.

## 2026-12-16 – Profilbaserade par i minispel
- I vissa deltävlingar får spelmotorn para ihop spelare utifrån mönster i det lekfulla personlighetstestet, exempelvis likhet, olikhet eller tänkt kompatibilitet mellan spelprofilerna.
- Deltagarna får veta varför de har parats ihop på en övergripande nivå, utan att enskilda testsvar avslöjas.
- Syftet är att gradvis ge spelarna en känsla för övriga deltagares spelprofiler, inte att tillskriva verkliga personer psykologiska egenskaper. Exakta matchningsregler och presentationsform återstår.
- Ihopparningar får presenteras med lekfulla nissebeskrivningar, exempelvis att två kaosiga nissar har parats ihop.
- Fullständiga spelpersonlighetsprofiler visas först i finalen. Det återstår att besluta om profilerna visas privat eller gemensamt; enskilda testsvar ska fortfarande inte automatiskt avslöjas.
- I finalen visas samtliga deltagares fullständiga fiktiva spelpersonlighetsprofiler gemensamt på TV:n, inte på enskilda mobiler. Individuella testsvar behöver inte visas.
- Spelarens fullständiga nissepersonlighet hålls dold även för spelaren själv fram till finalens gemensamma avslöjande. Spelaren kan under spelet endast ana profilen genom sina egna svar och de indirekta antydningar som spelet ger.
- Spelarna får från början känna till den egna nissens yrke, hem och relationer för att kunna leva sig in i rollen. Den här informationen är skild från den hemliga spelpersonlighetsprofilen.
- Alla nissar presenteras gemensamt på TV:n i början av spelet. Presentationen får inte avslöja den hemliga spelpersonlighetsprofilen eller mysteriets lösning.

## 2026-12-16 – Relationskarta i detektivboken
- Detektivboken ska innehålla en relationskarta (nätverksgraf) med nissarnas profilbilder och linjer mellan karaktärer som har relationer.
- Relationstyper ska särskiljas visuellt med olika färger på linjerna. Exakta färger och färgnyckel bestäms i designfasen; relationstypen ska även kunna förstås utan färgseende.
- Vilka relationer som visas från början och vilka som blir synliga under berättelsen återstår att besluta.
- Varje spelad nisse ska ha minst en relation till en bybo (spelstyrd karaktär). Byborna och dessa relationer ska också kunna visas på relationskartan.

## 2026-12-16 – Telefonsamtal och relationer som ledtrådar
- Bybor kan ringa en spelad nisse med information som kan vara sann eller falsk. Spelaren behöver själv bedöma trovärdigheten, bland annat genom relationerna mellan karaktärerna.
- Att ett samtal har ägt rum mellan en bybo och en spelad nisse kan i sig förekomma som ledtråd, även utan att samtalets innehåll avslöjas.
- Spelmotorn måste skilja verifierbara fakta från rykten och säkerställa att falska uppgifter inte gör den låsta lösningen omöjlig att härleda. När samtal eller samtalsuppgifter visas och bybornas exakta trovärdighetsregler återstår att besluta.
- När en bybo ringer ska det endast ringa på den avsedda spelarens enhet, inte på TV:n eller på andra spelares mobiler.
- Mottagaren väljer själv om samtalets information spelas upp så att andra kan höra via högtalare, eller avlyssnas privat, exempelvis med telefonen mot örat. Exakt stöd för ljudutgång i mobilwebbläsare behöver verifieras i teknikfasen; den privata lyssningsupplevelsen ska bevaras även om en alternativ metod behövs.
- Spelaren får lyssna på varje telefonsamtal totalt två gånger, inklusive första uppspelningen. Exakt hantering av avbruten uppspelning återstår att besluta.
- Ett avvisat eller missat inkommande samtal förbrukar den första lyssningsmöjligheten. Spelaren har då endast en möjlighet att lyssna på det i efterhand.
- Den andra lyssningsmöjligheten finns kvar som ett aktivt, valbart samtal som spelaren själv kan trycka på när det passar under spelsessionen. Inget nytt inkommande samtal krävs för att lyssna andra gången.
- Spelaren kan frivilligt lägga in uppgifter om ett mottaget telefonsamtal, exempelvis vem som ringde, i sin egen privata detektivbok. Uppgifterna delas inte automatiskt med övriga spelare. Sparandet ger ingen ytterligare uppspelning utöver de två beslutade lyssningsmöjligheterna.

## 2026-12-16 – Köpt samtal till bybo
- En spelare ska kunna köpa ett utgående samtal till en bybo med tomtepengar, begränsat till ett tillfälle per spel och spelare. Kostnad och exakt tillgänglig tidpunkt återstår.
- Informationen kan vara sann, falsk eller kryptisk och behöver värderas med hjälp av relationskartan och andra ledtrådar. Köpta samtal får inte bryta ledtrådsprogressionen eller möjliggöra entydig lösning för tidigt.
- Varje bybo har en igenkännbar, konsekvent pratstil.

## 2026-12-16 – Gemensam styrning från spelartelefoner
- Spelarna ska kunna styra den gemensamma skärmens övergång till nästa steg från sina egna telefoner, utan en särskild permanent TV-operatör. Exakt villkor för när den först agerande spelaren får gå vidare återstår att bekräfta.
- Övergången till nästa steg aktiveras först när alla deltagare som ska slutföra det aktuella momentet har gjort det. Därefter räcker det att den första spelaren trycker på nästa steg för att föra den gemensamma skärmen vidare.
- Privat spelinformation visas enbart på den berörda spelarens egen enhet, inte på den gemensamma skärmen.

## 2026-12-16 – Intjäning, köp och bedömbar vilseledning
- Tomtepengar tjänas genom prestationer i spel och samarbeten, inte genom att agera i enlighet med den tilldelade nissens personlighetsdrag.
- Tomtepengar kan användas till fördelar, nackdelar/sabotage och tidigare beslutade bybosamtal.
- Vilseledande information är en tillåten risk vid köp, men en oförutsedd extra kostnad i tomtepengar ska inte vara en sådan risk.
- Vilseledning ska kunna bedömas genom att spelaren jämför uppgiften med andra ledtrådar, relationer och händelser. Den ska inte bestå av godtyckliga falska uppgifter vars trovärdighet inte går att resonera sig fram till.
- Exakt vilka köp som kan ge vilseledande information återstår att besluta.
- Spelmekaniska fördelar och nackdelar ska alltid fungera enligt vad som utlovats; vilseledning får inte göra deras utlovade mekaniska effekt falsk.

## 2026-12-16 – Budgivning om tävlingsföremål
- Spelarna får använda sina tomtepengar för att bjuda på olika föremål som nissarna kan använda i kommande tävlingar.
- Föremålen ska ge utrymme för taktiska värderingar: spelaren kan ana att ett föremål är mer användbart än ett annat i en viss tävling.
- Exakt auktionsformat, priser, tidpunkt för information om föremålens effekter och regler vid lika bud återstår att besluta.

## 2026-12-16 – Tävlingsvinster i tomtepengar
- Vinnaren av en tävling belönas med tomtepengar, inte med en automatiskt tilldelad spelmekanisk fördel.
- Spelaren får själv välja att använda sina tomtepengar till fördelar för sig själv eller nackdelar för andra genom spelets köp- och budgivningsmekanismer.
- Detta ändrar inte regeln om att en uttryckligen utlovad köpt mekanisk effekt ska fungera enligt beskrivningen.
- Före budgivningen får spelarna endast en ledtråd om den kommande tävlingen, inte hela tävlingsupplägget.

## 2026-12-16 – Visuell designriktning och gemensam spelpanel
- Den visade konceptbilden för nisseauktionen godkänns som visuell riktning: varm, färgstark, tecknad julmiljö med tydligt gemensamt TV-gränssnitt.
- TV-vyn ska innehålla en gemensam spelpanel. Exakt innehåll och placering återstår att besluta. Privata speluppgifter visas fortsatt endast på den berörda spelarens egen enhet.
- Spelade nissar ska ha ett utklippt ansikte baserat på ett foto av den aktuella spelaren, taget som en del av spelstartens inställningar. Ansiktet kombineras med nissens illustrerade kropp och visas i den gemensamma spelpanelen och andra relevanta karaktärsvyer.
- Exakt fotoinsamling, beskärning, frivillighet, alternativ för den som inte vill använda foto samt tillfällig lagring och radering måste förtydligas före implementation. Inga verkliga spelarfoton ska läggas i det offentliga repot.
- Verkliga spelarfoton ska inte ingå i utvecklingsläget eller projektets källkod. Fotot tas först vid uppstart av en faktisk spelsession. Utvecklingsläget använder neutrala eller fiktiva platshållare.

## 2026-12-16 – Nissebilder utan AI i spelläget
- Den godkända visuella riktningen ska kunna uppnås utan AI-generering under själva spelsessionen. Spelarens foto kombineras med förberedda illustrerade nissekroppar.
- Exakt metod för ansiktsbeskärning och bildkomposition utreds i teknikfasen; ingen teknik låses här.
- Designkoncept ska även omfatta mobilvyer för spelstart och profilinställning samt den gemensamma TV-vyn med spelpanel. Konceptbilderna är referenser, inte färdig implementation.

## 2026-12-16 – Visuell konsekvens och återanvändbart designsystem
- Samma karaktärer, nissekroppar, kläder, miljöer, byggnader och föremål ska ha konsekvent utseende i alla spelvyer och konceptbilder.
- TV och mobil ska dela ett visuellt designsystem med återanvändbara knappar, ramar, typsnitt, färger, ikoner, tomtepengar och spelpaneler.
- Karaktärer och föremål ska vara direkt igenkännbara mellan exempelvis auktion, detektivbok och minispel.
- Skärmar ska komponeras av gemensamma grafiska delar, inte genereras individuellt från grunden. Ett gemensamt bildbibliotek och DESIGN_SYSTEM.md ska etableras i designfasen. Inga teknikval låses genom detta beslut.

## 2026-12-16 – Godkänd visuell huvudreferens och färgpalett
- Nisseauktionens senaste konceptbild är visuell huvudreferens för hela Tomteland.
- Godkänd gemensam grundpalett för TV och mobil: julröd #8B1E20, grangrön #234B35, guld #D4A64A, mörkt trä #59351F, pergament #F3DEB3 och vinternatt #142C50.
- Exakta användningsregler och tillgängliga kontraster fastställs i designfasen.

## 2026-12-16 – Godkänd 3D-sagostil och två typer av nissar
- Gemensam varm, sagolik 3D-stil med mjuka former, trädetaljer, snö och varmt ljus.
- Spelarnissar: återanvändbara illustrerade nissekroppar med spelarens fotograferade ansikte monterat vid spelstart utan AI-generering. Visas i spelpanel, minispel och andra relevanta vyer.
- Bynissar (NPC): färdiga fiktiva karaktärer med egna ansikten, namn, personligheter och roller i berättelsen.
- Båda typerna delar samma visuella stil och kan förekomma tillsammans i samma miljö.
- Endast fiktiva exempelansikten i utvecklingsläget. Riktiga spelarfoton får inte läggas i det publika repot.
- Inga teknikval låses av detta designbeslut.

## 2026-12-16 – Tolv unika spelarnissar och spelarantal i MVP
- Exakt 12 färdigdesignade visuellt unika spelarnissar med egna frisyrer, mössor, kläder och färgkombinationer.
- Nissarna tilldelas slumpmässigt utan dubbletter inom spelsessionen. Spelaren behöver endast lägga till sitt fotograferade ansikte; ingen manuell kläd- eller frisyranpassning krävs.
- Tilldelad nisse behåller sitt utseende under hela spelsessionen. Ingen AI-generering i spelläget.
- MVP stödjer och testas för 2–4 spelare. Designen förbereds för framtida stöd för 2–12 spelare, men stöd för 5–12 ingår inte i MVP.
- Detta ersätter tidigare förslag om valbara eller slumpmässigt sammansatta individuella kläd- och frisyrdelar. Inga teknikval låses.

## 2026-12-16 – Skalbarhet upp till 30 spelare
- MVP kvarstår med 2–4 spelare och 12 färdigdesignade spelarnissar. Utökad version planeras för 2–12 spelare och en framtida storgruppsversion för 2–30 spelare.
- Arkitektur och gränssnitt ska planeras för upp till 30 spelare utan att implementation eller testning av större grupper ingår i MVP.
- TV-vyn ska kunna anpassa spelpanelen dynamiskt efter spelarantal. För större grupper kan gruppering, växlande paneler, topplistor och fokus på aktiva spelare användas; exakt layout beslutas senare.
- Mobilvyn fokuserar på den egna spelarens nisse, ledtrådar, poäng och spelkontroller.
- Storgruppsversionen kräver totalt minst 30 unika färdigdesignade spelarnissar för tilldelning utan dubbletter samt anpassning och testning av minispel för större grupper.
- Detta ersätter tidigare långsiktigt maxantal på 12 spelare. Inga teknikval låses.

## 2026-12-16 – Trettio spelarnissar redan i MVP
- Alla 30 unika spelarnissar designas från början och finns tillgängliga för slumpmässig tilldelning utan dubbletter redan i MVP (fortsatt 2–4 spelare).
- Klassisk varm 3D-sagostil med busiga detaljer, ungefär 70 procent sagolik och 30 procent humoristisk som visuell riktlinje.
- Permanenta individuella utseenden med gemensamma kroppsproportioner, perspektiv, ljussättning och ansiktsplacering.
- Tre gemensamma karaktärsblad med tio nissar vardera ska fungera som visuella referenser för framtida spelgrafik.
- Detta ersätter tidigare plan om endast 12 färdiga nissar i MVP. Framtida spelargräns 30 och MVP-gräns 2–4 kvarstår.

## 2026-12-16 – Gemensamma karaktärsregler
- Korta rundade proportioner, stora huvuden och enhetlig ansiktsplacering.
- Alla spelarnissar bär klassisk spetsig tomteluva; skor får variera.
- Befintlig färgpalett behålls, med variation i nyanser och detaljer.
- Permanenta interna ID och namn; spelarens eget namn visas i spelet.
- Karaktärsspecifikation för alla 30 finns i [docs/design/CHARACTERS.md](design/CHARACTERS.md). Individuella detaljer är designutkast; bilder återstår.

## 2026-12-17 – Gemensam komponentstil
- Primärknappar: julröda med guldkant. Sekundärknappar: grangröna med guldkant.
- Spelpaneler: mörkt trä med rundade hörn. Ledtrådskort: åldrat pergament.
- Tomtepengar: guldmynt med präglad tomteluva. Ikoner: sagolika 3D-illustrationer.
- Rubriker: sagolik serifstil. Brödtext: tydlig sans-serif.
- Samma komponenter på TV och mobil, med responsiv storlek och placering.
- NPF-vänlig utformning prioriterar tydlighet, stora tryckytor och begränsade animationer.
- Exakta typsnitt, mått, kontraster och grafiska resurser återstår att fastställa.

## 2026-12-17 – Animationer och visuella effekter
- Mjukt fallande snö, glitter vid upptäckta ledtrådar, animerade tomtemynt vid vinster, nissar som vinkar, hoppar och firar samt mjuka övergångar mellan spelmoment.
- Effekterna ska förstärka julmagin utan att distrahera från spelet.
- Möjlighet att minska animationer för en lugnare spelupplevelse. Exakta animationer och teknisk implementation beslutas senare.

## 2026-12-17 – Ljuddesign
- Stämningsfull instrumental julmusik, unika ljud för vinster, ledtrådar och tomtepengar samt diskreta miljöljud som sprakande eld och bjällror.
- Musik anpassas efter aktuellt spelmoment.
- Separata volymkontroller för musik, ljudeffekter och berättarröst.
- TV ansvarar för gemensamma ljud så att mobiler inte spelar samma ljud samtidigt.
- Exakta ljud, musikstycken, licenser och teknisk implementation fastställs senare.

## 2026-12-17 – Berättarröst och tal
- Förinspelad varm, sagolik huvudberättare och individuella röster för viktiga bynissar.
- Upplästa spelinstruktioner och berättelsemoment, textning av allt tal och möjlighet att repetera instruktioner.
- Repetition av instruktioner ska inte ge tillgång till tidigare tillfälliga ledtrådar i vuxenläget i strid med befintliga spelregler.
- Röster produceras i förväg utan AI-generering under spelet. Exakta röster, ljudfiler och licenser väljs senare.

## 2026-12-17 – Spelvärld och gemensam karta
- Återkommande miljöer: Tomtebyns torg (samlingsplats), Tomtens verkstad, nissarnas bostäder, julmarknaden, pepparkaksbageriet, renstallet, den magiska vinterskogen, Tomtens kontor och julklappslagret.
- Miljöerna får permanenta visuella identiteter och återanvänds i berättelser, minispel och mysterier.
- En gemensam karta över Tomteland ska fastställa byggnadernas inbördes placering och fungera som referens för framtida grafik.
- Exakt kartlayout och vilka miljöer som behöver färdigställas för MVP beslutas senare.

## 2026-12-17 – Kartan som aktiv spelyta
- TV visar aktuell berättelseplats och spelarnissarnas förflyttningar mellan byggnader. Aktuella byggnader markeras med varmt magiskt sken.
- Mobilen erbjuder en översiktskarta. Upptäckta platser markeras successivt.
- Kartan kan innehålla visuella ledtrådar enligt befintliga regler för barn- och vuxenläge samt rättvis ledtrådsfördelning.
- Exakt interaktion, kartlayout och implementation beslutas senare.

## 2026-12-17 – Gemensam spelpanel och personlig detektivbok
- TV:n visar den gemensamma spelpanelen med spelets progression, aktuell plats och gemensamma spelmoment. Gruppen förflyttas gemensamt mellan platserna.
- Varje spelare har en personlig, bläddringsbar detektivbok i mobilen med lättillgängliga sidor för geografisk karta, relationskarta, karaktärer, bevismaterial, ledtrådar och egna anteckningar.
- Geografisk karta och relationskarta är separata vyer. Gemensam information kan även presenteras på TV när berättelsen kräver det, men detaljer ska kunna granskas i mobilen. Privata uppgifter visas endast för behörig spelare.
- Detta förtydligar tidigare kart- och spelpanelsbeslut. Exakt sidindelning, navigering och layout återstår; inga teknikval låses.

## 2026-12-17 – Motiv och återspelbarhet
- Varje grundberättelse har förskrivna, utbytbara berättelseblock och kompatibla motiv. Spelmotorn väljer en logiskt sammanhängande kombination av skyldig, motiv, föremål och plats vid sessionsstart. Lösningen låses därefter.
- Även vilseledande motiv och sidoberättelser kan variera. Ledtrådar och berättelse måste stämma med den valda lösningen. Ingen AI behövs under spelet.
- Berättelsen klarnar successivt. Motivalternativen blir synliga i detektivbokens flik Mysteriet först efter runda tre, när gissningar öppnas. Tidigare berättelsemoment kan ge antydningar. Tidigare beslut om att en unik lösning inte ska kunna härledas före runda fem kvarstår.
- Kartfliken i MVP visar upptäckta platser och gruppens aktuella position, utan fria anteckningar. Övrig flikindelning och navigering återstår.

## 2026-12-17 – Mysteriet, Opinionskollen och finalbudgivning
- Spelare kan stryka alternativ och aktivt markera misstankar i sin privata detektivbok för nissar, föremål, platser och upplåsta motiv.
- Opinionskollen är en köpbar fördel som sammanställer aktiva misstankemarkeringar per kategori, inte strykningar. Den visar ledande alternativ utan namn eller besked om rätt svar; ingen tydlig majoritet kan också vara resultatet.
- Efter runda fem, innan budgivningen annonseras, fryses underlaget. Senare ändringar påverkar inte sammanställningen.
- Sluten budgivning med tomtepengar inför finalen: alla spelare får delta, högsta bud vinner fördelen. Flera olika fördelar kan erbjudas så att spelare kan prioritera olika även vid två deltagare. Ingen särskild uteslutning för två spelare; full anonymitet kan då inte garanteras.
- Exakta priser, övriga fördelar, lika bud och regler för samtidiga bud återstår.

## 2026-12-17 – Chansningar
- Opinionskollen är en fördel. Extra samtal med bybo tillhör i stället den separata kategorin Chansning: spelaren vet inte i förväg om samtalet hjälper eller vilseleder.

## 2026-12-17 – Rörelsestyrda minispel och sabotage
- MVP ska innehålla rörelsestyrt minispel, exempelvis Nisseracet på skridskor, med mobilen som kontroll och gemensam spelvy på TV.
- Tomtegröt (ersätter slajm) och snöstorm är godkända sabotage i minispel. Sabotage får endast påverka minispel, aldrig insamlade bevis eller mysteriets lösning.
- Rörelsesensorernas stöd på iPhone och Android behöver testas.

- Spelaren som använder ett sabotage väljer själv vilken motspelare som drabbas; målet slumpas inte.

- Den drabbade spelaren får veta vem som använde sabotaget.

## 2026-12-17 – Slumpad huvudhändelse
- Mysteriets huvudhändelse slumpas vid sessionsstart bland mordmysterium, försvinnande, stöld och kidnappning. Berättelse och ledtrådar ska vara förenliga med den valda händelsen och den låsta lösningen.
- Sabotage är en separat spelmekanik som endast hör till minispelen, inte en typ av huvudhändelse i berättelsen.
- Exakt berättelseinnehåll och urval per jargong återstår att besluta.

## 2026-12-17 – Gemensam berättelseintroduktion
- Alla mysterietyper börjar med samma vardagliga, juliga upptakt i Tomteland, innan huvudhändelsen avslöjas.
- Spelarnissarna presenteras med sina ansikten och roller under introduktionen, utan att avslöja hemliga personlighetsprofiler eller lösningen.
- Om introduktionen utspelar sig på morgonen eller kvällen återstår att besluta.

## 2026-12-17 – Första rundan och mysteriets avslöjande
- Första huvudrundan presenterar byn, byborna och relationerna samt innehåller minst ett minispel.
- Diskreta ledtrådar kan förekomma innan spelarna känner till huvudhändelsen och få betydelse i efterhand.
- Mysteriets huvudhändelse avslöjas i slutet av första huvudrundan.

- En bybo upptäcker huvudhändelsen och larmar hela Tomteland i slutet av första rundan. Bybon väljs slumpmässigt bland berättelsens kompatibla bybor för att skapa variation mellan spelsessioner.

## 2026-12-17 – Neutral berättarröst mellan rundorna
- En neutral, julstämningsfull berättarröst binder ihop rundorna och berättelsens övergångar, utöver bybornas individuella röster.


## 2026-12-18 – Gissningsrespons och ledtrådsprogression
- Godkänt: Validator kontrollerar att ledtrådarna utan gissningsrespons inte ger entydig lösning före femte rundan. Gissningsrespons får taktiskt möjliggöra tidigare lösning. Efter tredje rundan får spelare gissa skyldig, föremål, plats och motiv; vid fel offentliggörs endast antalet rätt, aldrig vilka kategorier eller kombinationen.


## 2026-12-18 – Utslagsminispel
Vid delad förstaplats i utslagsminispelet spelas ett nytt utslagsminispel mellan de kvarvarande förstaplacerade spelarna. Upprepa tills en ensam vinnare återstår.


## 2026-12-18 – Kort utslagsomspel
Ett omspel vid lika resultat ska vara en kraftigt förkortad version av utslagsminispelet, aldrig en hel ordinarie spelomgång eller ett helt minispel i full längd. Endast kvarvarande förstaplacerade deltar. Minimera väntetiden för övriga spelare. Exakt tidsgräns fastställs senare.


Förtydligande: Det korta utslagsomspelet ska använda ett liknande spelmoment som i den aktuella banan, med samma grundmekanik, inte en orelaterad utmaning.


## 2026-12-18 – Lika röster vid nätverksavbrott
Vid lika antal röster för att vänta respektive fortsätta förblir spelet pausat och väntar på den frånkopplade spelaren. Endast denna situation är avgjord; uteblivna röster och eventuell ny omröstning är fortfarande öppna frågor.


## 2026-12-18 – Gemensam paus och återstart (ersätter tidigare omröstningsregler)
Varje spelare får pausa direkt när som helst. Nätverksavbrott under minispel pausar automatiskt. Separat omröstning ersätts av Starta-knappen. Strikt majoritet av samtliga spelare i sessionen, inklusive frånkopplade, måste välja Starta. Vid otillräckligt antal väntar spelet. Paus är alltid möjlig igen. Permanent frånvaro är en öppen fråga.


## 2026-12-18 – Frivilligt permanent utträde
Endast spelaren själv får välja Lämna spelet för att permanent lämna sessionen. Övriga får inte avlägsna spelaren. Efter frivilligt utträde räknas majoriteten på kvarvarande spelare. Nätverksavbrott räknas inte som utträde. Hantering av spelarens roll och mysteriets fortsättning efter utträde är ännu öppen.


## 2026-12-18 – Nisse kvar vid permanent utträde
När en spelare frivilligt lämnar försvinner spelarens privata ledtrådar, anteckningar, tomtepengar och fördelar ur det aktiva spelet. Nissekaraktären finns kvar i berättelsen och som misstänkt, med oförändrad roll och relationer. Mysteriets handling och låsta lösning får inte ändras. Validator ska beakta att utträde inte får göra mysteriet olösbart; hur nödvändig information säkras utan att återföra försvunna privata ledtrådar är ännu öppet.


Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.


## 2026-12-18 – Lösbarhet oberoende av privata ledtrådar
Alla avgörande ledtrådar ska även kunna upptäckas genom gemensamma spelmoment. Privata ledtrådar ger taktiskt försprång men får inte vara nödvändiga för lösningen. Creator ska säkerställa gemensamma vägar till nödvändig information och Validator ska verifiera entydig lösbarhet senast i runda fem utan privata ledtrådar, även vid frivilligt utträde. Tidigare krav på progression gäller fortfarande.


## 2026-12-18 – En slutgissning per behörig spelare
I finalen får varje spelare med minst en oanvänd gissning lämna exakt en slutgissning, även om båda försöken återstår. Spelare utan återstående försök får inte slutgissa. Slutgissningarna lämnas hemligt och avgörs samtidigt; ingen ytterligare gissningsomgång ges.


## 2026-12-18 – Finalgissningar (ersätter tidigare begränsning till en slutgissning)
I finalen efter femte rundan får varje spelare använda samtliga återstående gissningar (0–2). Alla slutgissningar lämnas hemligt före gemensam bedömning. Ingen återkoppling om antal rätt ges mellan gissningarna eller till övriga spelare under finalgissningen. Tidigare regler om vinst och utslag gäller.


## 2026-12-18 – Gissningskostnad och förhandsinformation
Första gissningen kostar alla tomtepengar om den är fel, även i finalen. Andra gissningen är riskfri. Vid två förseglade finalgissningar gäller denna ordning utan återkoppling mellan dem. Spelarna informeras i förväg om kostnaden, att gissningar öppnas efter runda tre, att tidigare felgissning ger antal rätt men att finalen saknar sådan återkoppling före avgörandet. Reglerna ska göra det tydligt att en tidigare gissning kan ge taktisk information. Påminn inför finalen om kvarvarande försök och kostnad.


## 2026-12-18 – Reviderad gissningskostnad (ersätter tidigare kostnadsregler)
Tidiga gissningar före finalen kostar en rimlig, relativt låg fast summa tomtepengar, inte hela saldot. Alla återstående gissningar i finalen är kostnadsfria. Tidiga gissningar ger möjlighet till taktisk återkoppling enligt tidigare regler; finalen är förseglad utan återkoppling före avgörandet. Spelarna informeras om kostnader och skillnaden i förväg. Exakt belopp, hantering av otillräckligt saldo och när avgiften dras fastställs vid balansering av spelekonomin.


## 2026-12-18 – Sessionens livslängd
Sessionen ska kunna återupptas inom 72 timmar från senaste aktivitet i spelet, även om samtliga enheter stängts av. Tiden räknas inte från spelstart. Exakt definition av aktivitet och teknisk utgångshantering återstår.


## 2026-12-18 – Frivilligt foto och radering
Spelare kan välja en förvald nisseprofil utan foto. Spelarfoton används endast under den aktuella spelsessionen och raderas när hela spelet avslutas eller sessionen löper ut, inte efter varje delrunda. Teknisk lagring och rensning specificeras i TECH_SPEC.


## 2026-12-18 – Teknisk grundarkitektur
Godkänt: gemensam webbapp för TV och mobiler utan installation, med central server som ansvarar för spelets tillstånd och realtidssynkronisering. Ramverk, protokoll, lagring och hosting är ännu inte valda.


## 2026-12-18 – Frontend
Godkänt: React med TypeScript och Vite, med återanvändbara komponenter för TV- och mobilvyer. Backend, realtidsprotokoll och hosting väljs separat.


## 2026-12-18 – Backend och realtid
Godkänt: Node.js med TypeScript och Socket.IO. Praktiska kompatibilitetstester på Apple- och Android-enheter, inklusive äldre mobiler, surfplattor och TV-visning, innan vidare implementation. TV-webbläsare och alternativ via skärmspegling eller ansluten dator behöver verifieras. Kostnadsfri hosting med stöd för vald realtidslösning återstår att verifiera.


## 2026-12-18 – Äldre enheter
Godkänt: webbenheter från 2015, inklusive iPad och Android-surfplattor, är kompatibilitetsmål. Stöd garanteras först efter praktisk verifiering. Testa tidigt JavaScript-bygge, realtid, kamera, ljud och rörelsesensorer; fastställ lägsta fungerande OS- och webbläsarversioner genom test. Anpassa byggkonfiguration och teknikversioner vid behov.


## 2026-12-18 – Beständig sessionslagring
Godkänt: liten databas för sessionsdata som överlever serveromstart, med automatisk rensning av utgångna sessioner. Inga permanenta användarkonton eller spelhistorik. Sessionens giltighet är 72 timmar från senaste spelaktivitet. Databasprodukt väljs efter verifiering av kompatibel kostnadsfri hosting.


## 2026-12-18 – Hosting och sessionsdokument
Render är förstahandskandidat; praktisk verifiering återstår. Godkänt lagringsupplägg: ett logiskt sessionsdokument i beständig extern databas, inte en lokal fil på servern. Keep-alive får användas upp till 72 timmar från senaste faktiska spelaktivitet medan minst en klient är ansluten, endast om kostnadsfritt och tillåtet. Automatiska pingar förlänger inte giltigheten. Databasprodukt och hostingvillkor återstår att verifiera.


## 2026-12-18 – Databasval
Godkänt förstahandsval: MongoDB Atlas för beständiga sessionsdokument med TTL-index för automatisk rensning. Kontrollera gratisvillkor, anslutning från Render, lagringsgränser och radering av tillhörande foton. Praktisk verifiering återstår; inga betaltjänster utan nytt beslut.


## 2026-12-18 – Projektstruktur
Godkänt: monorepo i befintligt GitHub-repository med frontend, backend och gemensamma TypeScript-typer. Exakt katalogstruktur och workspace-verktyg specificeras senare.


## 2026-12-18 – Teststrategi
Godkänt: Vitest för enhets- och integrationstester, Playwright för automatiserade flerspelartester med separata klienter och TV-vy. Komplettera med praktiska kompatibilitetstester på äldre Apple- och Android-enheter med 2015 som mål. Automatiska tester ersätter inte fysisk verifiering. TDD enligt projektets arbetsflöde.


## 2026-12-18 – CI/CD och förhandsvisning
Godkänt: GitHub Actions kör automatiska tester vid varje pull request. Webbaserad förhandsvisning för praktiskt provspel direkt från mobil före ägarens godkännande och merge. Kostnadsfri preview-hosting återstår att verifiera.


## 2026-12-18 – GitHub Projects
Krav: utvecklingsärenden ska skapas som GitHub Issues och läggas på projektets GitHub Projects-board. Kortens statuskolumn ska uppdateras när arbetet går vidare. Befintlig board, kolumnnamn, statusövergångar och behörigheter verifieras före automatisering.


## 2026-12-18 – Projektboardens statusflöde
Godkänt: skapa en ny GitHub Projects-board för Tomteland med statuskolumner Backlog, Ready, In Progress, Review och Done. Alla tickets läggs på boarden; ändring av Status ska flytta kortet till motsvarande kolumn. Skapande och verifiering av automation är en tidig uppsättningsuppgift. Direkt boardåtkomst saknas i nuvarande anslutning.


## 2026-12-18 – Automatiserad merge och Testing
Godkänt: Backlog, Ready, In Progress, Testing, Done. Testing ersätter Review. Manuellt godkännande inför merge krävs inte; Codex får merga först när samtliga obligatoriska automatiska tester och kodkontroller passerat. Misslyckade kontroller blockerar merge. Done först efter lyckad merge. Mobilpreview behålls utan obligatoriskt manuellt godkännande. Detta ersätter tidigare krav på manuellt mergegodkännande, inte godkännande av planering eller viktiga designbeslut. Board och CI-konfiguration återstår att implementera och verifiera.


## Autonom agentorkestrering – godkänt 2026-12-18
Codex samordnar parallella agenter för spelmotor, mysterier, UI, minispel och infrastruktur. Välj oblockerade tickets automatiskt, isolera arbete i grenar/worktrees, samordna kontrakt och beroenden, kör tester, rätta fel, merga efter obligatoriska kontroller och uppdatera boarden. Fortsätt utan rutinmässiga frågor inom godkänd plan. Eskalera större designbeslut, kostnader, behörigheter och olösliga blockerare. Verifiera faktisk agentkapacitet före drift; inga påståenden om startade agenter utan bekräftelse.

## 2026-12-18 – Implementation enligt Matt Pocock
Ägaren har beslutat att ”implementera” alltid innebär Matt Pococks arbetssätt. Verifiera ett fallerande beteendetest före varje kodändring för ett nytt beteende. Behåll befintliga tester oförändrade och rätta implementationen. Se AGENTS.md för arbetsgången.

Ägaren har utökat beslutet till hela arbetsflödet, inklusive grillning med och utan dokumentation, specifikation, tickets och granskning. Codex ska proaktivt rekommendera nästa lämpliga metod och kort motivera valet.

## Förslag 2026-12-18 – Håll skärmen tänd under spel (godkänt 2026-12-19, se nedan)
Ägarens önskemål: skärmsläckaren ska inte slå till under spel, så att spelet inte pausas eller tappar anslutning för att en skärm släcks. Förslaget implementeras inte förrän ägaren godkänt det.
- Förslag: TV och mobiler begär Screen Wake Lock när spelet har startat, begär det igen när sidan blir synlig och släpper det när spelet är slut eller spelaren har lämnat.
- Underlag: stöds i Chrome för Android från version 84 och i Safari från 16.4. Hemskärmsappar på iOS fungerar först från 18.4 (Safari 18.4 release notes). Enheter från 2015 saknar ofta stöd. Där behövs en reservlösning eller en uppmaning om att stänga av automatiskt skärmlås, vilket behöver verifieras på fysiska enheter.
- Begränsning: en webbsida kan inte hindra att spelaren byter app. Skärmlåset släpps när sidan döljs. Mobilens anslutning kan då brytas och återanslutas automatiskt.
- Öppen fråga: ska ett kort appbyte under minispel räknas som nätverksavbrott och pausa automatiskt, eller ska det finnas en kort respittid?

## 2026-12-19 – Ingen skärm får slockna under spel (ersätter förslaget ovan, utom den öppna frågan om appbyte)
Godkänt: varken TV:n eller någon mobil får slockna under spel. Lösningen väljs per enhet:
1. Enheter med stöd för Screen Wake Lock använder det, enligt förslaget ovan.
2. Äldre enheter utan sådant stöd får en reservlösning: en dold, ljudlös video som spelas i en loop.
3. Fungerar inte heller den på en enhet visas en uppmaning om att stänga av automatiskt skärmlås.

Reservlösningens effekt är inte verifierad. Den testas på fysiska äldre enheter inom #4. Frågan om appbyte avgörs i beslutet nedan.

## 2026-12-19 – Appbyte under minispel pausar inte spelet
Godkänt: ett appbyte under minispel pausar inte spelet. Spelaren kastas inte ut, missar bara den tiden i minispelet och ansluter igen automatiskt. Motivering från ägaren: ett appbyte får inte förstöra kvällens spelupplevelse i onödan. Ett riktigt nätverksavbrott pausar fortfarande spelet enligt "Gemensam paus och återstart". Hur appbyte ska skiljas från nätverksavbrott tekniskt återstår att bestämma i #14.

Godkänt som princip: innan ett minispel börjar ska spelet säkerställa att alla är med. Alla ska först få en signal om att det snart är dags, så att de hinner samla sig och öppna appen. Mellan minispelen är spelarna fria att klura på egen hand och göra annat.

## 2026-12-19 – Redo före minispel
Godkänt: när ett minispel närmar sig vibrerar och/eller plingar alla mobiler, och TV:n visar ”Snart minispel”. Varje spelare trycker på Redo i appen. Minispelet startar först när alla är redo, och TV:n visar vem som saknas.
Godkänt 2026-12-19: om någon inte trycker Redo kan en majoritet av spelarna starta minispelet ändå. Det ska vara ett aktivt val: majoriteten väljer ”Starta ändå”. Minispelet startar aldrig automatiskt bara för att en majoritet är redo. Godkänt 2026-12-19: ”majoritet” betyder samma sak som vid återstart efter paus, alltså strikt majoritet av samtliga spelare i sessionen, inklusive frånkopplade (med 5 spelare krävs 3).

## 2026-12-18 – Spelnummer (ersätter "ingen manuell kod i MVP")
Godkänt: TV:n visar ett spelnummer som är unikt bland pågående spel. Mobilen kan gå med genom att ange numret, som komplement till QR-kod och länk. Spel som startas samtidigt av olika gäng får aldrig blandas.
Godkänt 2026-12-18: spelnumret har minst 6 tecken och slumpas så att det inte går att gissa.
Godkänt 2026-12-18: högst 5 felaktiga försök att ange spelnummer per enhet och minut.
Godkänt 2026-12-18: spelnumret ger bara nya platser tills TV:n startat spelet. Därefter kan endast de som redan är med återansluta.

## Förslag 2026-12-18 – Miljöer: main som produktion, dev som utvecklingsmiljö (väntar på godkännande, inget beslut)
Ägarens önskemål: varje ticket byggs på en egen gren enligt Matt Pococks arbetsflöde och mergas till `dev`. `dev` är utvecklingsmiljön, som ska gå att se i Vercel. När den ser bra ut mergas `dev` till `main`, som är produktion.

Nuläge, verifierat 2026-12-18:
- Vercel `tomteland-dev` bygger commits på `dev`, men huvudadressen kör fortfarande c725747. Production följer troligen inte `dev`.
- Render `tomteland-dev` svarar 502.
- Vercel `tomteland-preview-zw` följer tillfälligt grenen `preview`. Dess Preview-miljö är avstängd.
- Render `tomteland-preview-zw` fungerar och kör 523d259.

Förslag:
1. Grenar: `feature/<ärendenummer>-<namn>` per ticket. PR till `dev` där lint, build, enhetstester och e2e måste vara gröna före merge. PR från `dev` till `main` för release.
2. Utvecklingsmiljö: Vercel `tomteland-dev` får Production Branch `dev`. Render `tomteland-dev` får Auto-Deploy från `dev`. Kontrollen mot dev-adresserna körs efter varje merge till `dev`, som i dag.
3. Produktion: ett nytt Vercel-projekt och en ny Render-tjänst som följer `main`, med egen MongoDB-databas och egen användare.
4. Varje frontend pekar på sin egen server (`VITE_SOCKET_URL`), och varje server tillåter bara sin egen frontend (`FRONTEND_ORIGIN`).
5. Förhandsmiljön `preview` tas bort när ovanstående fungerar. PR-kontrollen mot förhandsmiljön ersätts av kontrollen mot `dev` efter merge.

Konflikter och risker som kräver beslut:
- Punkt 5 ändrar besluten "CI/CD och förhandsvisning" och "Förhandsmiljö före merge": provspel på mobil sker då först i `dev`, efter merge.
- Kostnad: Renders gratisnivå har en gemensam timkvot per arbetsyta. Två tjänster kan överskrida den om båda hålls vakna. Gratisvillkoren måste verifieras före beslut. Inga betaltjänster utan nytt beslut.

## 2026-12-18 – Ta bort förhandsmiljön, provspel i dev (ersätter "Förhandsmiljö före merge")
Godkänt: förhandsmiljön `preview` tas bort, och bara `dev` används som utvecklingsmiljö. Provspel på mobil sker i `dev` efter merge. Ett ärende räknas som klart när det fungerar i `dev`. Fel rättas med en ny liten ändring. PR-kontrollen mot förhandsmiljön tas bort och ersätts av kontrollen mot dev-adresserna efter merge. Obligatoriska automatiska kontroller före merge gäller som tidigare. Övriga delar av förslaget om miljöer, bland annat produktion på `main` och kostnad, väntar fortfarande på beslut.

## Spelval och eget rum per spelomgång
Startsidan visar de spel som är klara att välja. Till en början visas bara Tomteland. Värden väljer Starta spel på spelets kort. Först då skapas ett nytt rum med eget spelnummer för sällskapet. Spelarna ansluter med numret på startsidan, QR-koden eller länken. Att återansluta till ett rum är skilt från att starta ett nytt spel.

## 2026-12-19 – Första provspelet med Julcharader
Godkänt för provspel. En spelare ser en hemlig julfras och gestaltar den i högst 45 sekunder. Övriga gissar högt. Den som gestaltar väljer den första rätta gissaren på mobilen. Vinnaren får en tomtepeng.

## 2026-12-19 – Belöning efter minispel (ersätter förslaget "alla får något, 100 och 20")
Godkänt: varje minispel har en vinstsumma i tomtepengar.
- Har minispelet bara en vinnare får vinnaren vinstsumman och ingen annan får något.
- Har minispelet placeringar fördelas vinstsumman med en viss procentandel per placering. Vinnaren får 50 %.

Öppet: vinstsummans storlek, procentandelar för övriga placeringar (och om hela summan alltid ska delas ut), vilka minispel som har placeringar, och hantering av lika placeringar. Värdet 1 tomtepeng per vinst i Julcharader är ett provvärde för utveckling och inget beslut. Priser, budregler och lika bud behandlas därefter i #17.

## 2026-12-19 – Vinstsummans storlek
Godkänt: vinstsumman i ett minispel är 50 tomtepengar per spelare som deltar. Potten växer alltså med antalet spelare (till exempel 200 tomtepengar med fyra spelare, där vinnaren vid placeringar får 50 %, alltså 100). Det ersätter ”vinstsummans storlek” som öppen fråga i beslutet ovan.

Parkerad idé från ägaren, inte beslutad: den som inte avslutar spelet (minispelet) får ingenting. Det behöver förtydligas innan det införs.

Fortfarande öppet: procentandelar för övriga placeringar, om hela summan alltid delas ut, vilka minispel som har placeringar, lika placeringar och provvärdet 1 tomtepeng i Julcharader.

## 2026-12-19 – Fördelning av vinstsumman efter placering (andelarna ersatta av ”Slutlig fördelning av vinstsumman” nedan)
Godkänt: i ett minispel med placeringar fördelas vinstsumman så här: 1:a 50 %, 2:a 30 %, 3:a 12 %, 4:a 8 %. Med 4 spelare (pott 200) blir det 100, 60, 24 och 16. Andelarna går upp i heltal för alla spelarantal. Med färre än fyra spelare delas inte hela potten ut, och resten försvinner. Syftet är att vinnaren tydligt tjänar mest men att även sista plats har råd att gissa och bjuda, så att alla har en rimlig chans att lösa mysteriet.

Fortfarande öppet: vilka minispel som har placeringar och provvärdet 1 tomtepeng i Julcharader. Lika placeringar avgjordes 2026-12-19, se nedan.

## 2026-12-19 – Lika placeringar i ett minispel (ersatt av posten ”Lika placeringar och potten” nedan)
Godkänt: spelare som delar en placering får var och en hela procenten för den placeringen. Två delade ettor får alltså 50 % var, och potten kan därmed bli större än vinstsumman. Den fasta summan ger här vika för att en delad placering inte ska straffas.

Öppet: vilken placering nästa spelare får efter en delad placering (till exempel om två delar etta: får nästa spelare 2:a eller 3:a?).

## 2026-12-19 – Lika placeringar och potten (ersätter posten ovan; delvis ersatt av ”Alla som klarar uppdraget får något”)
Godkänt: utdelningen i ett minispel får aldrig vara större än potten.
- Två spelare delar första plats: 50 % av potten var, och ingen annan får något.
- Tre eller fler delar första plats: omtävling på en ny bana i samma minispel.
- Två spelare delar andra plats (fyra spelare, en vinnare): vinnaren får 50 % och de två andra 25 % var. Potten är då helt utdelad och ingen under dem får något. Med pott 200 blir det 100, 50, 50 och 0.
- Lika placering ska synas tydligt för alla som ett eget, överraskande ögonblick på TV:n, så att det känns rättvist.

Detta ersätter den tidigare posten om att båda får hela procenten och att potten växer. Placeringsandelarna 50, 30, 12 och 8 % gäller oförändrade när ingen delar placering.

Förslag, inte beslut: en generell regel att spelare som delar placering delar lika på det som återstår av potten efter placeringarna ovanför, och att ingen nedanför får något. Det stämmer med de två fall som ägaren avgjort. Öppet: tre som delar andra plats, två som delar tredje plats och vad en parkerad idé om att den som inte avslutar minispelet inte får något ska betyda.

## 2026-12-19 – Alla som klarar uppdraget får något
Godkänt: alla som klarar uppdraget i ett minispel måste få något. Det finns inga poäng i spelet, bara tomtepengar. Utdelningen får fortfarande aldrig överstiga potten.
- Spelare som delar en placering delar lika på andelarna för de placeringar de upptar. Decimaler avrundas nedåt. Nästa spelare får därefter nästa placerings andel. Exempel: fyra spelare, pott 200, A etta och B och C delar andra plats: 100, 42, 42 och 16, alltså hela potten.
- Detta ersätter ”ingen under dem får något” vid delad andra plats i posten ovan.

Konflikt (löst i ”Slutlig fördelning av vinstsumman” nedan): posten ovan säger att två delade ettor får 50 % var och att ingen annan får något. Det strider mot att alla som klarar uppdraget får något. Med regeln ovan skulle två delade ettor få 40 % var (80 av 200), trean 12 % och fyran 8 %. Tre eller fler delade ettor ger fortfarande omtävling på ny bana, och lika placering visas som ett eget ögonblick på TV:n.

Fortfarande öppet: vad som räknas som att klara uppdraget och hur den parkerade idén om att inte få något om man inte avslutar minispelet hänger ihop med det.

## 2026-12-19 – Slutlig fördelning av vinstsumman
Ägaren överlät valet av procent, så länge kriterierna uppfylls: potten är fast och utdelningen blir aldrig större, alla som klarar uppdraget får något, vinnaren tjänar tydligt mest, och även den som kommer sist har råd att gissa och bjuda så att alla har en rimlig chans att lösa mysteriet. Valet blev det som låg närmast kriterierna.
- Andelar av vinstsumman: 1:a 40 %, 2:a 30 %, 3:a 20 %, 4:a 10 %. Med fyra spelare och pott 200 blir det 80, 60, 40 och 20. Skillnaden mellan första och sista är 4 gånger. Detta ersätter 50, 30, 12 och 8 %. Att vinnaren får 50 % gäller därmed inte längre.
- Delad placering: de som delar delar lika på andelarna för de placeringar de upptar, och decimaler avrundas nedåt. Nästa spelare får nästa placerings andel. Exempel (pott 200): A etta, B och C delar andra: 80, 50, 50 och 20. Två delade ettor: 70 var, därefter 40 och 20. Det ersätter regeln att två delade ettor får 50 % var och att ingen annan får något.
- Tre eller fler som delar första plats: omtävling på en ny bana i samma minispel.
- Före minispelet visas vilken pott som står på spel. När det är slut visas vilka som klarade uppdraget och hur de delar på potten. Lika placering visas som ett eget, överraskande ögonblick på TV:n.
- Med färre än fyra spelare delas inte hela potten ut, och resten försvinner, som tidigare beslutat. (Ersatt av ”Andelar per antal spelare” nedan.)

Öppet: med två spelare blir skillnaden bara 40 mot 30 %, och om hela potten ska delas ut vid färre spelare (till exempel egna andelar för två och tre spelare), vad som räknas som att klara uppdraget och den parkerade idén om att inte få något om man inte avslutar minispelet.

## 2026-12-19 – Andelar per antal spelare
Ägaren överlät valet (”ta det du tror blir bäst, så länge det följer det jag har sagt”). Hela potten delas alltid ut, och aldrig mer än potten, så att inget försvinner:
- 2 spelare: 1:a 60 %, 2:a 40 %.
- 3 spelare: 1:a 50 %, 2:a 30 %, 3:a 20 %.
- 4 spelare: 1:a 40 %, 2:a 30 %, 3:a 20 %, 4:a 10 %.

Potten är 50 tomtepengar per spelare. Alla andelar ger heltal. Delad placering delar lika på de upptagna placeringarnas andelar, enligt ”Slutlig fördelning av vinstsumman”. Exempel: två spelare som delar första plats får 50 % var, och tre spelare där B och C delar andra plats ger 50, 25 och 25 %. Tre eller fler som delar första plats ger omtävling på ny bana. Detta ersätter att resten försvinner vid färre än fyra spelare.

Öppet: vad som räknas som att klara uppdraget och den parkerade idén om att inte få något om man inte avslutar minispelet. Båda avgörs per minispel, eftersom varje minispel definierar sina egna regler och sitt resultat.

## 2026-12-19 – Ljudknapp för uppläsning på mobilen
Godkänt av ägaren (muntligt, via röstsamtal):
- Varje spelare kan när som helst trycka på en ljudknapp i mobilen och få innehållet på den egna skärmen uppläst, särskilt under minispel.
- Uppläsningen är privat. Det som läses upp är bara vad den egna skärmen visar, och det får inte avslöja något för de andra spelarna.
- Före spelstart finns en inställning med ett tips till spelaren om att ställa in telefonen så att ljudet inte kommer ur högtalaren, till exempel genom hörlurar eller telefonen mot örat.
- Webbläsaren kan inte tvinga ljudet till hörlurar. Knappen blockerar därför aldrig. Om spelaren själv har telefonen inställd på högtalare är det spelarens eget val. Ljudet startar bara vid tryck, har låg standardvolym och en stoppknapp som alltid syns. Texten på skärmen finns alltid kvar.
- Rösten är förinspelad och ligger i spelet, inte enhetens talsyntes. Den ska låta som en busig och tokig nisse. Detta följer beslutet ”Berättarröst och tal” (2026-12-17) om förinspelade röster utan AI under spelet.
- Uppläsningen gäller speltext, alltså sådan text spelaren behöver kunna läsa för att förstå spelet: instruktioner, frågor, svarsalternativ och privata uppdrag. Exempel: i julcharader är det särskilt viktigt att barn får uppdraget uppläst i örat. Eftersom uppdraget är privat är ljudet privat enligt ovan.
- Det som inte läses upp: tomtepengar, poäng, ställning i spelet och annan statusinformation. Bara det som är nödvändigt för att klara uppdrag, utmaningar och minispel läses upp.
- Start: bara fast speltext läses upp. Texter som kommer ur en känd uppsättning, till exempel charadernas ord, spelas in i förväg. Namn och siffror hoppas över. Att spela in namn, siffror och korta fraser och sätta ihop dem avgörs efter provspel.

Öppet: vilka exakta inspelningar, röstskådespelare och licenser som används, och om ljudet ska kunna delas upp i flera nissröster.

## 2026-12-19 – Rösterna skapas i förväg med AI, gratis
Godkänt av ägaren (muntligt, via röstsamtal):
- Alla minispel och spelmoment som läses upp ska ha sina röstklipp. Varje nytt minispel ska ange sina klipp i ett manus (klipp-id och text), och rösten ingår alltid.
- Ett skript skickar manustexterna till en röstgenerering med AI och sparar ljudfilerna i spelet (`web/public/audio/`). Allt sköts av AI i förväg. Ingen AI körs under själva spelet, vilket förtydligar ”Berättarröst och tal” (2026-12-17): förinspelat får skapas i förväg med AI.
- Det ska vara gratis, i linje med ”Kostnadsfri drift”. Ingen betaltjänst förutsätts.
- Tjänst eller verktyg, licens för röstanvändning i spel, svenska röstkvalitet och nyckelhantering är inte valda. Repot är offentligt, så inga nycklar får ligga i repot.
- Manus för julcharader finns i `charadeManuscript()` (server/src/charades.ts). Uppläsningen innehåller aldrig tomtepengar, poäng eller ställning.

Öppet: vilken gratis röstlösning som används, och var skriptet körs.

## 2026-12-19 – Röstlösning: Piper med KBLabs svenska NST-röst
Ägaren krävde kommersiellt bruk och gratis. Piper med rösten `sv_SE-nst-medium` (KBLab) valdes som förslag och byggs i #52. Licensen är kontrollerad mot källorna: NST-datan är CC Zero (Språkbanken), modellkortet anger CC0 och KBLabs modell anger `cc0-1.0`, vilket tillåter kommersiellt bruk. Skriptet körs lokalt hos ägaren (`npm run voice`, se `scripts/README.md`). Rösten är inte provlyssnad, och om den blir busig och tokig nog genom högre tonläge och annat tempo återstår att prova.

## 2026-12-19 – Spelnamn, bild i ansiktet och val av vinnare med bild
Godkänt av ägaren (muntligt, via röstsamtal):
- Spelaren kan skriva in ett spelnamn.
- Spelaren kan lägga in en bild som passar i nissens ansikte, placera den själv och tillåta kameraåtkomst. Bilden är frivillig.
- Saknas bild används en standardbild. Saknas namn lottas ett påhittat, tokigt nissenamn fram (till exempel Pepparkaksprutt). Nissenamnen är unika inom spelet och är aldrig bara "Nisse" med nummer.
- Vid val av vinnare, till exempel i charader, trycker man på bilden på den som klarade det först, i stället för på en knapp med nummer.
- Bilderna ligger bara tillfälligt hos servern under spelomgången, visas bara för spelarna i samma spel och tas bort när spelet slutar eller sessionen löper ut. De sparas aldrig permanent. Det följer ”Frivilligt foto och radering” (2026-12-18).
- Inga riktiga spelarfoton får läggas i det publika repot.

Öppet: bildens storlek och beskärning, hur placeringen i ansiktet går till på mobilen, och om spelnamn får vara fritt eller filtreras för olämpliga ord.

Status: tokiga namn tilldelas nu på servern (#56). Visning i appen, namnfält, bild och val av vinnare med bild återstår.

## 2026-12-19 – Nissenamn slutar på ”nisse”
Godkänt av ägaren (muntligt): de påhittade nissenamnen ska alla sluta på ”nisse”, till exempel Kaos-Nisse, Busnisse och Pyjamas-Nisse. Det finns 30 olika namn, ett för varje nisse. Gäller namn som lottas fram när spelaren inte skrivit något eget namn. Ersätter ett tidigare missförstått förslag om ”isse”.

## 2026-12-19 – Se det lottade namnet först, välj ett annat vid behov
Godkänt av ägaren (muntligt): spelaren ser först sitt lottade nissenamn och kan sedan, om spelaren vill, välja ett annat. Det lottade namnet gäller om spelaren inte väljer något.

Öppet: om ”välja ett annat” innebär att välja bland de 30 namnen, skriva ett eget spelnamn, eller båda. Avgörs när namnvalet byggs (#56).

## 2026-12-19 – Texten ”Lyft luren mot örat” vid uppläsning
Godkänt av ägaren (muntligt): när uppläsningen spelas visas texten ”Lyft luren mot örat”. Ingen nedräkning, bara en text. Spelaren kan trycka på uppläsningsknappen så många gånger som behövs. Texten ersätter tipset om hörlurar medan klippet spelas. Tipset visas i övrigt kvar före uppläsningen.

## 2026-12-19 – Charadernas tid och val av vinnare
Godkänt av ägaren (muntligt), ersätter ”högst 45 sekunder” i ”Julcharader” (2026-12-18) för tiden:
- Först får den som visar läsa uppdraget i 10 sekunder. Därefter startar en timer på 1 minut. Totalt 1 minut och 10 sekunder. Ingen nedräkning visas under läsningen, bara en text.
- Efter att tiden är slut hinner spelarna trycka på den nisse som gissade rätt innan spelet går vidare. Man trycker på nissens bild.
- Uppläsningsknappen kan tryckas så många gånger som behövs.

- Den som visade charaden avgör vem som gissade rätt, genom att trycka på den nissens bild. Medspelarna kan protestera inom 10 sekunder om de tycker att beslutet är fel.
- Uppläsningen börjar 2 sekunder efter knapptryck, så att spelaren hinner lyfta telefonen mot örat. Under de 2 sekunderna visas bara texten ”Lyft luren mot örat”, ingen nedräkning. Varje tryck börjar om uppläsningen.

Öppet, avgörs innan det byggs: vad som händer när någon protesterar (vem avgör då, och räknas flera protester), vad som händer om den som visade inte trycker, och vad som händer om ingen gissade rätt.

## 2026-12-19 – Protest vid val av charadvinnare
Godkänt av ägaren (muntligt):
- Bara den som gjorde charaden hinner trycka på den nisse som vann.
- De andra har en liten, diskret protestknapp under de 10 sekunderna. Den ska inte synas mer än nödvändigt på skärmen.
- Om protestknappen trycks kommer valet tillbaka till den som gjorde charaden, som väljer vilken nisse som vann igen.

Öppet: om fler protester är möjliga efter det andra valet, om en eller flera protester krävs, vad som händer om den som visade inte väljer inom tiden, och vad som händer om ingen gissade rätt.

## 2026-12-19 – Charadernas gissningstid är 2 minuter
Godkänt av ägaren (muntligt), ersätter ”en timer på 1 minut” i ”Charadernas tid och val av vinnare”: efter 10 sekunders läsning går timern på 2 minuter. Totalt 2 minuter och 10 sekunder. En vinnare kan utses redan före att de 2 minuterna är slut. Den som visade charaden avgör, som tidigare beslutat, och protest gäller även då.

## 2026-12-19 – Namn och statuscirkel i stället för text
Godkänt av ägaren (muntligt): nissens namn visas i stället för ”Nisse” och nummer. Framför namnet visas en cirkel, grön när nissen är ansluten och röd när den inte är det, i stället för texten ”Ansluten”. Appen ska ha minimalt med text och arbeta mer med symboler och färger. Cirkeln har en dold beskrivning (”Ansluten”, ”Frånkopplad”, ”Har lämnat”) för skärmläsare. Namnen är öppna för alla spelare i samma spel.

## 2026-12-19 – Storskärmen behöver avsluta, börja om och pausa
Önskat av ägaren (muntligt) under provspel: TV:n saknar knappar för att avsluta spelet, börja om spelet och pausa spelet. Frågor som återstår att avgöra innan det byggs: vad ”börja om” betyder (nytt spel med samma spelare, eller helt nytt rum), vad ”avsluta” gör med spelet och bilderna, och om det krävs bekräftelse för att undvika misstag.

## 2026-12-19 – Diskret påminnelse och upprepad uppläsning
Godkänt av ägaren (muntligt), ersätter ”Texten ’Lyft luren mot örat’ vid uppläsning”: texten ”Lyft luren mot örat” ska bara stå där, lite i bakgrunden, som en påminnelse utan att ta fokus. Den läses inte upp. Uppläsningen börjar 2 sekunder efter tryck och kan startas om så många gånger spelaren behöver. Ägaren rapporterade från provspel att rösten hördes första gången men att nytt tryck inte läste upp igen.

Åtgärd: ett enda ljudobjekt återanvänds och låses upp i trycket (en kort tyst fil), eftersom mobilwebbläsare ofta blockerar ljud som inte startas direkt av ett tryck. Orsaken är inte bekräftad på en riktig telefon: felet gick inte att återskapa i Chromium, där både det gamla och det nya sättet fungerar.

## 2026-12-19 – Provspelsfynd: skärmlås, uppläsning och volym
Ägarens provspel med två iPhone (muntligt):
- Skärmen slocknade och spelaren fick låsa upp igen när hen lämnat skärmen för att göra charader. Önskat: skärmen ska vara som den var när man kommer tillbaka. Åtgärd: sidan begär skärmlåset igen om webbläsaren släpper det av sig själv och vid nästa tryck om det nekats. Orsaken på telefonen är inte fastställd. En webbsida kan inte hindra att spelaren själv låser telefonen eller byter app.
- Uppläsningen kom till en iPhone XR men inte till en iPhone 13. Den tidigare åtgärden (ett återanvänt ljudobjekt) kan ha rättat det, men det är inte bekräftat.
- Rösten var mycket hög och inte diskret. Önskat: som ett vanligt telefonsamtal i örat, ungefär halv volym, aldrig i högtalaren. Åtgärd: klippen är gjorda hälften så starka (halverad amplitud, cirka 6 dB lägre), eftersom iPhone ignorerar webbens volymreglage. Att tvinga ljudet till örat är inte möjligt på ett pålitligt sätt i en webbläsare, se ärende #66.

## 2026-12-19 – TV:ns val: pausa, fortsätt, börja om, hoppa över, ta bort spelare, avsluta
Godkänt av ägaren (muntligt, ”bygg alla de här sakerna du kan bygga”): TV:n får alla val som kan behövas, och jag fick lägga till fler.
- Pausa och Fortsätt gäller hela spelet och kräver ingen omröstning bland spelarna.
- Börja om återställer spelet till lobbyn med samma rum och samma spelare. Poäng och minispel nollställs. Bekräftelse krävs.
- Hoppa över avslutar pågående minispel utan vinnare och utan belöning. Bekräftelse krävs.
- Ta bort en spelare (✕ vid nissen) tar bort hen ur spelet så att det går vidare, till exempel om någon tappat anslutningen. Bekräftelse krävs.
- Avsluta tar bort spelet och spelarnas profiler (inklusive bilder), stänger rummet och ger alla besked. Bekräftelse krävs. Det går inte att ångra.
- Bara TV:n kan göra dessa val. Telefonerna har dem inte. Ett dubbeltryck eller ett val som inte gäller just nu kastar ingen ur spelet.
- Knapparna har få ord och tydliga symboler (▶ ⏸ ⏭ ↻ ⏹ ✕).

Inte byggt: ljud av och på på TV:n, och att visa QR-koden igen under spelet (spelnumret och QR-koden visas redan på TV:n i lobbyn).

## 2026-12-19 – Ljud på alla telefoner vid charadernas start och slut
Önskat av ägaren (muntligt): ett ljud spelas upp i alla telefoner när charadetiden är slut. Innan charaden börjar visas ska det räknas ner 3, 2, 1 och sedan ska det pipa i allas telefoner. Det ersätter det äldre beslutet (”Ljuddesign”, 2026-12-17) att bara TV:n spelar gemensamma ljud, för just dessa två ögonblick. Inte byggt än.

## 2026-12-19 – Val av charadvinnare: byggt med standardval (att bekräfta)
Byggt enligt godkända beslut ovan. De öppna frågorna är lösta med följande **förslag som ägaren inte uttryckligen godkänt** och som kan ändras:
- Den som visade trycker på nissens bild. Valet gäller först när 10 sekunder gått utan protest; då ges tomtepengen.
- En protest räcker (valfri medspelare). Valet återgår till den som visade. Det andra valet är slutgiltigt och kan inte protesteras mot.
- Efter att timern gått ut finns 15 sekunder att välja. Väljer den som visade inte alls får ingen pris.
- Ingen gissade rätt: den som visade väljer inget, och charaden slutar utan pris.
- Protesttiden fryses vid paus.
- Protestknappen är liten och syns bara för medspelare under protesttiden (inte TV, inte den som visade).
- Bilden är nissens standardbild tills egen bild (#56) finns.

## 2026-12-19 – Spelnamn och egen bild (#56): byggt med standardval (att bekräfta)
Byggt enligt godkända önskemål. Öppen fråga om namn avgjord med förslag som ägaren inte uttryckligen godkänt: spelaren ser sitt lottade nissenamn först och kan skriva ett eget (högst 20 tecken) och/eller slumpa ett nytt bland de 30 (🎲).
- Egen bild: kamera (spelaren tillåter kameran) eller vald bild, flyttas och zoomas i en oval i nissens ansikte, sparas som liten jpeg. Saknas bild visas standardbilden.
- Bilden lagras bara i spelomgångens session på servern, visas för TV och spelare i samma spel, och raderas när spelet avslutas eller rummet löper ut. Ändring av namn/bild bara i lobbyn. Inga bilder i repot.

## 2026-12-19 – Protest ger röstning
Godkänt av ägaren (muntligt, 15:5x): vid protest blir det röstning. Ersätter ”valet går tillbaka till den som visade”. Byggt, och följande detaljer godkändes av ägaren (muntligt): alla utom den som visade röstar ”stämmer” eller ”stämmer inte” (protesten räknas som första rösten mot, 10 sekunder). Enkel majoritet avgör, oavgjort låter valet stå. Underkänns valet väljer den som visade igen, och det andra valet är slutgiltigt. Omröstningen avslutas direkt när alla röstat, annars efter 10 sekunder (de som inte röstar räknas inte). Fryses vid paus.

## 2026-12-19 – Ljud av/på på TV:n (byggt, att bekräfta)
TV:n spelar nu även nedräkningens pip och slutljudet (utöver telefonerna), med en ljudknapp 🔊/🔇 i TV:ns val. Ljudet är på som standard och släpps fram vid första tryck på TV:n. Detta är ett förslag som ägaren inte uttryckligen godkänt; det ändrar det äldre beslutet att bara TV:n spelar gemensamma ljud.

## 2026-12-19 – Berättarröst för det som visas på TV:n (önskat, inte byggt, ska grillas)
Önskat av ägaren (muntligt): det som visas på TV:n ska ha en berättarröst. Rösten ska vara mysig, mörk och stadig, och ge spänning. (Ägaren sa först ”en mysig juli”; tolkat som mysig jul/tomte, att bekräfta.) Berättaren är en manlig röst (ägaren rättade ”hon” till ”han”) som guidar spelarna genom spelet och berättar vad som ska göras (instruktioner och nästa steg). Gäller TV:n, alltså inte det privata på mobilerna. Samma regler som för nissrösten: förinspelad i spelet, gratis, kommersiellt bruk tillåtet, ingen AI under spelet. Öppet: vilka TV-texter som ska läsas (berättelsen, rubriker, minispelens inledning), om den ska kunna stängas av med TV:ns ljudknapp, och vilken röst (en mörk, lugn svensk mansröst i stället för den busiga nissrösten; vilken gratis röst som finns och duger måste undersökas, licensen kontrolleras som för nissrösten).

## 2026-12-19 – Två nissar får inte heta samma sak
Godkänt av ägaren (muntligt). Gäller egna och lottade namn, oavsett stora eller små bokstäver. Försöker en spelare ta ett namn som redan används visas ”Namnet är upptaget” och det gamla namnet behålls.

## 2026-12-19 – Konststil: tecknat på ett verklighetstroget sätt, rakt genom spelet
Godkänt av ägaren (muntligt): spelet ska vara tecknat på ett verklighetstroget sätt, som i referensbilderna (`docs/design/referens/`), och stilen ska gälla rakt genom hela spelet: TV, mobiler, nissar, bakgrunder, skyltar och minispel. Ingen blandning med en annan stil. Underlag till designplanen i ärende #49. Inte byggt än.

## 2026-12-19 – Egen bild: bara ”välj bild”, och vrida/zooma direkt på ansiktet
Godkänt av ägaren (muntligt): ingen separat ”ta bild”-knapp, bara ”välj bild” (på mobilen går det att ta bilden med kameran därifrån). Bilden ska gå att flytta, zooma och vrida, och man ska se den ovanpå nissens ansikte där den hamnar, inte i en separat ruta nedanför. Ersätter kameraknappen i ”Spelnamn och egen bild”.

## 2026-12-19 – Mer symboler, minimal text och ren spelplan
Godkänt av ägaren (muntligt): arbeta mycket mer med symboler, också för tillgänglighet, så att till exempel en pausknapp förstås som en symbol. Det mesta ska vara minimalt, med en ren spelplan. Symboler ska ha tillgängliga namn för skärmläsare (aria-label), och synlig text ska vara kort. Gäller hela spelet. Ska planeras i designärendet #49. Inte byggt än (TV:ns val och namncirklarna följer redan idén delvis).

## 2026-12-19 – Berättarrösten läser allt spelarna behöver veta (svar på första frågan)
Godkänt av ägaren (muntligt): berättaren läser upp allt som spelarna behöver känna till för att förstå vad de ska göra. Poäng, tomtepengar och ställning räknas inte upp. Rösten startar av sig själv när en ny vy visas på TV:n (ingen knapp), och följer TV:ns ljudknapp.

## 2026-12-19 – Inga foton av riktiga människor, och spelarens bilder ska stanna på spelarens telefon
Uttryckligt krav från ägaren (muntligt, upprepat): inga foton av riktiga människor får läggas i det publika repot, aldrig, heller inte som exempel eller i tester. Spelarens bilder ska stanna på spelarens telefon. Bildsökvägen i ”Spelnamn och egen bild” (#56) skickar i dag bilden till spelets server (och därifrån till TV:n och medspelarna) under spelomgången. Det kan strida mot kravet och är därför **ifrågasatt och ska avgöras av ägaren** innan mer byggs på bilder. Se öppen fråga i ärende #56. Kontroll 2026-12-19: repot innehåller inga foton, bara de tre tecknade TV-referensbilderna och ett tomt videoklipp för skärmlås.

## 2026-12-19 – Ljud i örat: alternativ a, med telefonljud (svar på #66)
Godkänt av ägaren (muntligt): alternativ a (lägre volym och ett tips, inget mikrofontillstånd, inga hörlurskrav). Ägaren vill att det ska låta som ett vanligt telefonsamtal som kommer in, med telefonens ljudfrekvenser, och spelas upp från samma ställe som i ett samtal (örat). Byggt: nissrösterna filtreras till telefonband (cirka 300–3400 Hz, mono) så att de låter som i en telefon. Att tvinga ljudet ur örongluggen i stället för högtalaren går inte att garantera i en webbläsare, och det är inte byggt. Det går att prova Safaris `navigator.audioSession` (`play-and-record`) i ett separat test på riktig iPhone, men det är oprövat och kan ändra hur ljudet beter sig.

## 2026-12-19 – Bilder raderas när spelet slutar (tolkat svar, att bekräfta)
Ägaren sa (muntligt): ”Det ska raderas när spelet slutar.” Tolkat som svar på frågan om spelarens bilder: alternativ 2, bilden får gå via spelets server till TV:n och medspelarna under spelomgången och raderas när spelet slutar. Byggt: bilderna raderas när spelet når slutet (”final”), när TV:n trycker Avsluta, och när rummet löper ut (72 timmar utan aktivitet, då raderas hela sessionen). Bilder sparas aldrig i repot. Om ägaren i stället menade att bilden aldrig får lämna telefonen (alternativ 1) ändras det; ärende #56 är öppet för beskedet.

## 2026-12-19 – Berättarens ton och roll: mystisk, lite hånfull och kärleksfull, guide genom spelet
Godkänt av ägaren (muntligt), med spelet Frantics på Playstation som exempel på tonen (där finns en räv som berättar allt): berättaren ska tala på ett mystiskt och lite hånfullt men kärleksfullt sätt, med samma sorts jargong i Tomteland. Berättaren är en figur som gärna berättar, är spelvärlden genom hela spelet och ser till att alla hänger med. Rösten är en mörk, mysig, stadig mansröst med mystik och spänning (se tidigare beslut). Texten är skriven för de likadana ögonblicken (intro, minispel, charad, paus, slut). Öppet: vilken figur det är (tomtefar som på referensbilderna, en räv eller något annat), och dess namn.

## 2026-12-19 – Berättaren är en alv som står utanför Tomtebyn, och ska vara rörlig
Godkänt av ägaren (muntligt): berättaren är en alv som inte bor i Tomtebyn utan bara berättar om vad som händer där. Det svarar på den öppna frågan om vilken figur det är (alv, inte nisse eller tomtefar). Ägaren vill också ha rörliga bilder på alven. Byggt som en första version: en tecknad alv i SVG med blinkningar, svajande hållning och mun som rör sig medan rösten talar, utan externa bildfiler. Riktiga animerade filmer i samma målade stil som referensbilderna går inte att skapa i den här miljön och kräver en tecknare eller ett bildverktyg som ägaren väljer. Namn på alven är öppet.

## 2026-12-19 – Ram runt spelplanen på TV:n, på samma ställe genom hela spelet
Önskat av ägaren (muntligt): en ram runt TV-bilden där man kan se hur det går i spelet och följa spelet, precis som på referensbilderna (rundindikator uppe till vänster, spelarpanel, tydlig titelskylt). Ramen ska sitta på samma ställe genom hela spelets gång. Ägaren sa också ”Jag gör det” om de rörliga bilderna på alven, tolkat som att ägaren själv tar fram dem; den tecknade SVG-alven är en tillfällig version tills dess. Inte byggt: ramen hör till designplanen (#49). Öppet: om ”på samma ställe” gäller ramen, berättaren eller båda (berättaren står redan på samma plats nere till höger), och vad ramen ska visa utöver runda och spelare.

## 2026-12-19 – Ta ett ärende först, så att agenter inte dubbelarbetar
Godkänt av ägaren (muntligt): när en agent tar ett ärende ska det stå vem som har tagit det, och ärendet är då upptaget. Ägaren kör både ChatGPT och Claude med agentiskt arbetsflöde samtidigt, så det första varje agent gör är att skriva upp sig på ärendet. Byggt som etiketten `upptagen` plus en kommentar med agent, session, datum och gren. Reglerna står i `AGENTS.md`.

## 2026-12-19 – Minimalistisk design med informationsnivåer och färgroller
Önskat av ägaren (muntligt): skärmen ska vara minimalistisk, med stora fina ytor för spelet och minimalt med knappar och information. Vad som visas med vilken färg ska väljas: det diskreta ska vara diskret och det som kräver uppmärksamhet ska märkas. Bygg på god UX och tillgänglighet. Utkast med tre informationsnivåer, färgroller med uträknad kontrast och tillgänglighetskrav (WCAG 2.2, TV på avstånd) står i `docs/design/DESIGN_SYSTEM.md`. Det är mitt förslag och ska bekräftas av ägaren.

## 2026-12-19 – Designspecen är bindande och kontrolleras före merge
Önskat av ägaren (muntligt): det som implementeras ska gås igenom designregler, och det ska finnas en designspec som bestämmer reglerna. Beslut (förslag, att bekräfta): `docs/design/DESIGN_SYSTEM.md` är bindande. `docs/design/CHECKLIST.md` kryssas i varje PR som rör TV eller mobil. Automatiska kontroller i CI (tillgänglighet med axe-core, ramens placering) måste passera före merge. Avvikelser kräver ett beslut och en uppdaterad spec. Regeln står i `AGENTS.md`.

## 2026-12-19 – Nissenamn, symboler, rundade och frostade ytor, spelare och QR-kod i ramen
Önskat av ägaren (muntligt), gäller både TV och mobil: (1) Alla nissenamn slutar med ”-Nisse” (bindestreck). Namn får gå över högst två rader om de inte ryms på en, text kapas aldrig (hellre mindre storlek, och alla namn har samma storlek). (2) Inga knappar är onödigt stora bara för att skärmen är bred. (3) Hellre symboler än text där symbolen förstås; vid hovring visas en förklaring (`title`) och symbolen har tillgängligt namn. (4) Rundade hörn och moderna, frostade (glassy) ytor. (5) Spelarna syns uppe i TV:ns ram genom hela spelet, på samma ställe, med anslutningsstatus (grön/röd prick) och tomtepengar som bild på ett mynt, aldrig ordet ”tomtepengar” i synlig text. Ägaren förtydligade: spelarpanelen ligger uppe i mitten av ramen, med rundmärket till vänster och knapparna till höger, och QR-koden ligger längst ner i mitten med rumsnummer och webbadress under. Allt byggt, med automatiska kontroller (`e2e/layout.spec.ts`, `e2e/playerbar.spec.ts`, `e2e/a11y.spec.ts`). Den stora spelarpanelen visas i lobbyn och mellan minispel, men döljs under pågående minispel.

## 2026-12-19 – En frånvarande nisse stoppar aldrig spelet
Önskat av ägaren (muntligt): om spelarna väljer att inte vänta på en frånvarande nisse ska spelet kunna gå vidare till nästa minispel utan den. Så länge nissen inte har lämnat spelet ska den inte heller stoppa hela spelet. Beslut, byggt (ärende #90): frånkopplade nissar räknas inte med när spelet väntar på ”Klar” och ”Nästa”, och räknaren ”x av y klara” räknar bara anslutna. Nissen finns kvar i spelet och räknas med igen när den återansluter. Detta ersätter tidigare regel att en frånkopplad nisse alltid krävdes före gemensam övergång. Majoritetsreglerna för ”Starta ändå” och återstart efter paus ändras inte.

## 2026-12-19 – Status, tilldelning, beroenden och grenstädning
Godkänt av ägaren (muntligt): (1) efter merge till `dev` tas grenen bort; (2) när testerna har passerat och uppgiften är utförd är ärendet `done`; (3) den som tar ett ärende tilldelar sig det, så att andra AI-agenter ser vad som är påbörjat; (4) tavlan har kolumnerna blockers, backlog, in progress, PR, fail, done (i den ordningen); (5) beroenden mellan ärenden ska synas, så att en ordning kan föreslås; (6) befintliga ärenden städas så att varje får rätt status. Tavlan kan inte ändras av agenter, så statusen hålls som etiketter i repot. Regler i `AGENTS.md`, instruktion i `docs/PROJECT_BOARD.md`.

## 2026-12-19 – Jargongvalet tas bort från förstasidan och sparas till senare
Önskat av ägaren (muntligt, och förtydligat vid fråga: ”på förstasidan när man ställer in spelet”): jargongvalet (Barnvänligt, Traditionellt, Busigt) tas bort från skärmen där spelet ställs in och sparas som idé till senare i `docs/SENARE.md`. Beslut, byggt: TV:n visar inget val och ingen tonetikett, och spelet startar med den traditionella tonen. Stödet för tonerna finns kvar i server och spelmotor. Beslutet ”Jargong och svårighetsgrad” från 2026-12-16 är pausat i gränssnittet tills ägaren tar tillbaka det.

## 2026-12-19 – Vercel publicerar bara dev
Önskat av ägaren (muntligt): bara det som ska publiceras ska publiceras. Orsak: TV:n visade inte ändringarna eftersom Vercel stoppade publiceringen av `dev` med ”Deployment rate limited — retry in 24 hours” (gratisplanens gräns för antal publiceringar per dygn). Varje push till varje gren skapade en egen förhandsvisning, och den 2026-12-19 pushades cirka 70 olika commits (60 pushar och 40 PR-körningar i CI), plus varje merge till `dev`. Beslut, byggt: `vercel.json` stänger av automatiska publiceringar för grenarna `feature/*`, `fix/*`, `docs/*` och `claude/*`. Kontrolleras av CI och e2e i stället, som inte räknas mot Vercels gräns. Att bekräfta när gränsen har släppt: att `dev` fortfarande publiceras efter merge. Arbetssätt som hjälper: samla ändringar i färre pushar per gren. Ny grenprefix (till exempel `hotfix/`) måste läggas till i `vercel.json`.

## 2026-12-19 – Grenen stage ligger före dev
Önskat av ägaren (muntligt, med svaret ”före dev”): en gren `stage` skapas och ligger före `dev`. Ägaren bekräftade flödet: features går in i `stage`, `stage` mergas till `dev`, och `dev` mergas till `main`. Beslut, byggt: funktionsgrenar mergas via PR till `stage`. När `stage` är grön och samlar färdigt arbete mergas `stage` till `dev` via en PR, och `dev` är det enda som publiceras på Vercel och Render. `stage` publiceras inte (`vercel.json`). CI (`verify.yml`) körs på PR till och push på `stage`, `dev` och `main`. Syftet är färre publiceringar mot Vercels gräns (se föregående beslut). Detta ersätter ”mergas till `dev`” i tidigare beslut om grenar; ”provspel i dev” gäller oförändrat. Att bekräfta: om en PR till `dev` ska kräva att den kommer från `stage`.

## 2026-12-19 – 60 unika nissar (30 tjejer, 30 killar), byggda i lager
Önskat av ägaren (muntligt): (1) det ska finnas **60 unika spelarnissar, 30 tjejer och 30 killar**, så att spelaren kan välja om den spelar som tjej eller kille; (2) nissarna ska tänkas i **flera lager, även i bilderna** (till exempel kropp, kläder, ansiktsfoto, luva), inte som en enda bild; (3) alla 60 nissar ska **stämma överens med stilen på bilderna**, den nya mer verklighetstrogna teckningen i `docs/design/referens/startsida-tv.png` och `lobby-tv-nissar.png` (samma ansiktsform, spetsiga öron, luva med pälskant, kläder med mönster som matchar luvan); (4) spelarens foto ska kunna sticka ut **nedanför tomtens hakkant**, men **luvan ligger alltid överst**: fotot kan aldrig hamna ovanpå luvan.
- Detta ersätter 30 nissar i `docs/design/CHARACTERS.md` och de tolv i beslutet 2026-12-16. Specen och ordlistan ska uppdateras i det ärende som skapas.
- Beslut (ägaren, muntligt): nissen **slumpas**, utan dubbletter inom spelsessionen. Spelaren behöver **inte** fylla i om den är tjej eller kille: nissen slumpas som standard bland alla 60. Därefter kan spelaren slumpa fram en ny, antingen en tjej eller en kille (frivilligt). Att välja en bestämd av de 60 är inte med nu.
- Beslut (ägaren, muntligt): fotot ligger **över** halsduk och krage, så hakan får sticka ut lite över kragen. Lagerordning underifrån: kropp och kläder (med halsduk/krage), ansiktsfoto, luva överst.
- Beslut (ägaren, muntligt): fotot får **inte vara bredare än att det ryms mellan öronen**. Bredden begränsas alltså av avståndet mellan nissens öron, medan fotot får sticka ut nedåt över kragen.
- Fråga kvar till ägaren: vem som tecknar de 60 (hör ihop med #85, målade tillgångar).
- Inga teknikval låses av detta beslut.

## 2026-12-19 – Ansiktet anpassas till ett hål i nissen (ersätter lagerbeslutet)
Önskat av ägaren (muntligt): man struntar i lagren. Varje nisse är **en färdig bild med ett hål för ansiktet**, och spelarens foto anpassas till det hålet. Hålet får gärna vara **avlångt** (oval) så att ansiktet ryms bra.
- Detta ersätter lagerordningen, kravet att fotot får sticka ut över kragen och kravet att luvan ritas över fotot i beslutet ovan ("60 unika nissar"). Det som gäller kvar: 60 unika nissar (30 tjejer, 30 killar), slump som standard med frivillig omslumpning av tjej eller kille, och att nissarna följer stilen i referensbilderna.
- Följd: fotot syns bara genom hålet, så det kan aldrig hamna över luva, öron eller krage och är aldrig bredare än hålet. Varje nisse behöver en definierad hålform och ett läge för hålet.
- Förslag, inte beslut (frågor till ägaren): om bilderna på nissarna får skapas i förväg med en AI-bildtjänst. Beslutet 2026-12-16 "Nissebilder utan AI i spelläget" gäller bara under själva spelsessionen; att skapa tillgångarna i förväg är inte uttryckligen beslutat. Inga teknikval låses av detta beslut.

## 2026-12-19 – Nissebilderna skapas i förväg med en gratis AI-bildtjänst (test med en nisse)
Godkänt av ägaren (muntligt): de 60 nissebilderna får skapas i förväg med en AI-bildtjänst, men tjänsten måste vara **gratis**. Vi börjar med **en** nisse som test (stil, spetsiga öron, luva, hål för ansiktet). Beslutet 2026-12-16 ”Nissebilder utan AI i spelläget” gäller oförändrat: ingen AI under själva spelsessionen.
- Krav på tjänsten: gratis (inga betalningar), genomskinlig bakgrund eller möjlighet att göra ett genomskinligt hål, och rätt att använda bilderna i spelet.
- Aldrig något verkligt foto till en AI-tjänst: bara fiktiva nissar. Repot är offentligt.
- Kontrollerat 2026-12-19 (sökning, inte provkörning): Leonardo.ai – gratis 150 tokens per dag, kommersiell användning tillåten även på gratisplanen enligt deras hjälpsida, men Leonardo äger gratisbilderna och de är offentliga. Scenario – gratis 50 krediter per dag, men gratisbilder får inte användas kommersiellt. Ludo.ai – kvot och villkor oklara. Ideogram och Pincel – uppgifter om kommersiell användning bara från tredje part.
- Nästa steg: ägaren gör ett gratiskonto och provar en nisse; resultatet avgör om vi går vidare med alla 60. Villkoren kontrolleras i tjänstens egna villkor innan bilderna läggs i repot.

## 2026-12-19 – Nissar för spelarna, en alv som berättare
Bekräftat av ägaren (muntligt, svar på fråga om de 60 figurerna): spelarna är **nissar** (de 60), och det finns **en alv**, berättaren, som har berättarröst. Berättaren som alv och berättarrösten finns redan i tidigare beslut (”Berättaren är en alv som står utanför Tomtebyn”, ärende #73); inget nytt byggs av detta.

## 2026-12-19 – Inga tomteskägg: nissebilderna görs om
Önskat av ägaren (muntligt): nissarna ska **inte ha tomteskägg**, och det gäller även killarna. **Undantag:** de nuvarande skäggiga nissarna (de två testbilderna med långt vitt skägg) får finnas kvar. Alla **nya** bildtexter ska ange tjej eller kille, och killarna ska vara utan skägg.
- Bildkrav för varje nisse: PNG med äkta genomskinlighet (bakgrunden och hålet), samma avlånga hål för ansiktet på alla, inget skägg, spetsig luva med pälskant, spetsiga öron, stil som på referensbilderna. Se `docs/design/NISSE_BILDKRAV.md`.
- De nuvarande testbilderna ligger inte i repot (JPEG utan genomskinlighet, och villkoren för Leonardos gratisbilder är inte genomlästa av ägaren). Genomskinlig PNG krävs även för de skäggiga om de ska användas.

## 2026-12-19 – 32 unika nissar, helkropp och ansiktszoom
- Godkänt (ägaren): Det ska finnas 32 unika nissebilder (ersätter målet 60). 20 finns nu (N01–N20) och ersätter alla tidigare platshållarnissar; 12 återstår.
- Godkänt: Bilderna lagras som helkroppsbilder och spelet visar dem ofta i helkropp (till exempel lobbyn). I TV-marginalen under spelet zoomas alla nissar in på ansiktet: från axlarna upp till luvan.
- Godkänt: Inga dubletter; slumpen delar ut varje nisse högst en gång per spel.

## 2026-12-19 – Fyra berättar-alvar, nissarna är unisex
Godkänt av ägaren (muntligt):
- Det finns 4 alvar som berättare: 2 kvinnliga och 2 manliga. Spelet slumpar fram en alv som berättare. Kvinnliga alvar har kvinnlig röst, manliga manlig. Alla har en ganska ljus stämma.
- Rösten ska tala långsamt och tydligt. Den nuvarande rösten är för ond och svår att uppfatta, så det höjda, busiga tonläget tas bort. Tempo, tonläge och licens för varje röst provas och kontrolleras före användning (se #52 och rösten Piper/KBLab).
- Nissarna är unisex. Ingen nisse är tjej eller kille och spelaren behöver inte ange kön. Spelaren kan slumpa fram en ny nisse (utan val av kön). Detta ersätter det tidigare förslaget att slumpa fram tjej eller kille, och de 12 återstående nissarna (mål 32) behöver inte delas efter kön.

## 2026-12-19 – Bakgrundsbilder per miljö (förslag för rundornas platser)
- Beslut (ägaren levererade bilderna): sex miljöbilder i samma stil (byn, biblioteket, skogsstigen, tomteverkstaden, frusna sjön, kyrkan) används som bakgrund på TV och mobil. WebP, se `docs/design/BAKGRUNDER.md`.
- Förslag, inte beslut: vilken miljö som hör till vilken runda. Nu är det en platshållare (`web/src/scenes.ts`) tills mysteriets platser är definierade.

## 2026-12-19 – Ljusare berättarröst och övergångsfilmer (förslag, ägaren bad om ljusare röst)
- Berättarrösten var för mörk och murrig (tonläge 0,82, eko). Ny standard: tonläge 1,12, tempo 0,82, inget eko, basen dämpad och diskanten lyft. Uppmätt tyngdpunkt i spektrum för samma mening: 882 Hz → 1460 Hz. Det är en mätning, inte en provlyssning: ägaren bör lyssna och säga till om det ska justeras. Kvinnliga alvar får fortfarande samma röst tills en kvinnlig svensk röst med fri licens har hittats (ärende #105).
- Övergångsfilmerna `alv-snurr` (spelstart och slutscen) och `alv-vandring` (start av varje runda) spelas på TV:n, utan ljud, och hoppas över vid minskad rörelse. Vilka tillfällen som passar är mitt förslag och väntar på ägarens godkännande.

## 2026-12-19 – Kort intro, automatisk start och tydlig vinnare (godkänt av ägaren, ärende #115)
- Introt är minimalt: alven presenterar på TV:n med röst och texten skrivs ut medan alven pratar (som en textning). Introtexten är en kort mening. Berättelsens relationsrader visas inte längre i introt utan i runda 1.
- Spelet startar i mobilerna av sig självt när alven pratat klart. Ingen Klar-knapp i introt. TV:n har knappen "Hoppa över introt". Är ljudet av eller blockerat går tiden ändå utifrån textens längd.
- Charad: den som gissar får en mening om att någon annan visar och att hen ska gissa. Den som visar får "det är din tur" utan att prata, sedan 3 sekunders paus och därefter läses uppdraget upp. Uppläsningen startar av sig själv (knappen finns kvar om webbläsaren kräver tryck).
- När den som visat tryckt på namnet visas vinnaren på alla skärmar, och därefter (efter ca 2 sekunder) får medspelarna knappen "Överklaga" (tidigare "Protest"). Omröstningen är oförändrad.

## 2026-12-19 – Spelbok med privata anteckningar mellan rundorna (ägaren, första delen av #12)
- Mellan varje spelrunda kan spelaren skriva ledtrådar i sin spelbok. Anteckningarna är endast för privat bruk och sparas bara i den egna telefonen (webbläsarens lagring, per rum). De skickas aldrig till servern, TV:n eller andra spelare. Ett e2e-test kontrollerar att texten inte går över nätverket.
- Spelboken visas inte i introt och inte under pågående minispel. Anteckningarna rensas när spelaren lämnar spelet (stämmer med tidigare beslut att privata anteckningar försvinner då).
- Första versionen är en enda fri textruta. Misstänkta, markeringar och misstankeskala ur #12 återstår. Fritext är mitt förslag och väntar på ägarens godkännande.

## 2026-12-19 – Presentation av alla nissar och bybor, frostat glas och minimalism (godkänt av ägaren)
- Efter alvens inledning presenteras alla spelade nissar (med bybo och relation) och alla byns bybor, en i taget, på TV:n innan spelet går vidare i mobilerna. Byborna visas som enkla ritade figurer med namn tills riktiga bilder finns (ägarens val). Presentationen röjer inget om lösningen eller vem som larmar.
- Alvens snurrfilm spelas inte längre när spelet startar (alven pratar då själv). Den spelas när finalen börjar. Vandringen spelas som förut när en runda börjar. (Mitt förslag, väntar på ägarens godkännande.)
- Stil: mer frostat glas, delvis genomskinligt, så att bakgrundsbilderna syns (ägaren). Paneler har mörk, halvgenomskinlig ton med suddad bakgrund och tunn ljus kant i stället för pergament och tjocka ramar. Fasens rubrik är liten och diskret. Bara det som kräver spelarens fokus är stort och starkt. Gäller `docs/design/DESIGN_SYSTEM.md` informationsnivå 1–2.

## 2026-12-20 – Gissningsavgift, tidpunkt och saldo (godkänt av ägaren, ärende #13)
Detta fastställer det som "Reviderad gissningskostnad" (2026-12-18) lämnade öppet.
- **Belopp:** en tidig gissning (före finalen) kostar 20 tomtepengar. Det är lika mycket som sista plats får av en pott på 200 (10 %), så att även sista plats har råd att gissa efter ett minispel.
- **Tidpunkt:** avgiften dras när spelaren skickar in gissningen, inte när den bedöms. Spelaren ser kostnaden före sista tryck.
- **Otillräckligt saldo:** har spelaren färre än 20 tomtepengar kan hen inte göra en tidig gissning förrän saldot räcker. Finalgissningar är gratis, så ingen stängs ute från att kunna vinna.
- **Båda tidiga försöken kostar lika:** äldre texten "andra gissningen är riskfri" gäller inte längre. Det senaste beslutet om fast avgift gäller för båda tidiga försöken.
- **Inga försök kvar:** gissningsknappen visas grå med texten "Inga försök kvar" i stället för att döljas, så att spelaren förstår varför den är avstängd (följer `docs/design/DESIGN_SYSTEM.md` om tillgängliga namn).
- Öppet: utslagsminispelet vid lika saldo, vad TV:n visar i finalen och mobilens gissningsvy.

## 2026-12-20 – Utslagsminispel, finalens TV-ordning och gissningsvyn (godkänt av ägaren, ärende #13)
- **Utslagsminispel:** vid lika högsta saldo bland spelare med helt rätt slutgissning slumpas ett av de befintliga minispelen. Bara de lika spelarna deltar. Blir det oavgjort igen slumpas ett nytt minispel tills en spelare vinner. Inget nytt minispel byggs för detta.
- **TV:n i finalen:** efter den förseglade inlämningen visas i ordning: vinnaren, lösningen (skyldig, föremål, plats, motiv), hur ledtrådarna hänger ihop, och sist alla spelarprofiler.
- **Mobilens gissningsvy:** fyra val på en skärm (skyldig, föremål, plats, motiv) och sedan en bekräftelseruta, till exempel "Gissa för 20 tomtepengar? Du har X försök kvar". I finalen står "Gratis, förseglad".

## 2026-12-20 – Utseendet: stil, material, placering, knappar och ikoner (godkänt av ägaren, ärende #133)
Åtta frågor ur grillningen av utseendet, alla godkända med rekommenderat svar.
1. **Stil:** tecknad verklighetstrogen stil gäller. 3D-sagostilen (2026-12-16) och "sagolika 3D-illustrationer" för ikoner gäller inte längre.
2. **Material:** alla paneler och skyltar på TV och mobil är frostat glas. Pergament och trä finns kvar som färger i illustrationer men inte som panelmaterial. Ärende #83 byter rubrik till "frostade skyltar".
3. **Berättaren** sitter nere till vänster (koden och designspecen stämmer; noteringen "nere till höger" i beslutet 2026-12-19 om ramen var fel).
4. **Två spelarlistor på TV:n:** en kompakt lista uppe i mitten som alltid syns, och en stor spelarpanel som bara visas i lobbyn och mellan minispel.
5. **Mobilens huvudknapp** är guld. Grönt betyder bara klar eller ansluten (✓), rött betyder varning eller att lämna. "Stora gröna knappar" i designspecen gäller inte längre.
6. **Mobilen har en huvudknapp** med kort text (Klar eller Nästa). Pausa, Lämna, Spelbok och Gissa blir diskreta symbolknappar med tillgängligt namn. Bakåtpil stryks tills navigeringen är beslutad. Att bygga om mobilen så är ännu inte gjort.
7. **Tomtepengar** visas som mynt med siffra, aldrig som ordet i synlig text. Mobilens saldo följer inte det i dag (ärende #134).
8. **Emoji** får användas som tillfälliga symboler tills ritade ikoner finns (#82). Det räknas inte som avvikelse från stilen.

Rättat i samma ändring: `docs/design/DESIGN_SYSTEM.md` (ramens material, spelarlistans plats, mobildelen, emoji-undantaget), `docs/design/CHARACTERS.md` och `GAME_SPEC.md` (stil), och `GLOSSARY.md` (fyra nya begrepp).
Inte avgjort här: titelskyltens plats på TV:n, nissarnas antal och kön (32, 30 eller 60 i olika dokument), typsnitt och TV:ns textstorlekar.

## 2026-12-20 – Ordet "ekonomi" används inte om spelet (godkänt av ägaren, ärende #133)
Allt som rör pengar i spelet (intjäning, köp, bud, avgifter, saldo) kallas **tomtepengar**. Ordet "ekonomi" används inte om spelet, eftersom det förväxlas med vad det kostar att driva projektet; det kallas **kostnad (drift)**. Regeln står i `GLOSSARY.md`. Levande specar (`GAME_SPEC.md`, `TECH_SPEC.md`) är rättade. Äldre loggposter ovan är historik och är orörda.

## 2026-12-20 – `stage` till `dev` bara för färdig funktion, och mergade grenar raderas (godkänt av ägaren)
- `stage` samlar löpande arbete. Till `dev` mergas först när en hel funktion eller tydlig förbättring är klar och märks i spelet, inte efter varje merge till `stage`.
- Alla grenar som är mergade till `stage` eller `dev` raderas på GitHub (och lokalt). Regeln står i `AGENTS.md`.

## 2026-12-20 – Manuell städning av mergade grenar (godkänt av ägaren)
Agenternas sessioner kan inte radera grenar (proxyn nekar). Därför finns arbetsflödet `.github/workflows/stada-grenar.yml`, som ägaren startar för hand under Actions. Standard är torrkörning; `radera: true` raderar grenar som redan är mergade till `stage` eller `dev` (även squash-mergade), aldrig `main`, `dev`, `stage`, skyddade grenar eller grenar med öppen PR.

## 2026-12-20 – Startsaldot är noll tomtepengar (godkänt av ägaren, grillrunda tomtepengar)
Varje spelare börjar med 0 tomtepengar. Allt tjänas i minispel (pott 50 per spelare, 40/30/20/10 %). Gissningsavgiften är oförändrat 20. Att Julcharader i dag bara ger 1 tomtepeng (`server/src/charades.ts`) stämmer inte med beslutet om potten och rättas i #17.

## 2026-12-20 – (ersatt av posten nedan; ordet minirunda används inte längre, se ”Tur” i ordlistan) När potten delas ut: efter minirunda när minispelet bestämmer värdet (godkänt av ägaren, grillrunda tomtepengar)
Delas ett minispel i minirundor (till exempel Julcharader, en tur per spelare) och minispelet bestämmer i förväg vad varje minirunda ger, delas den rundans pott ut direkt efter minirundan. Vet man inte värdet förrän minispelet är slut, delas potten ut först då. Varje minispel anger själv vilket som gäller.
- Öppet: om varje minirunda får en egen full pott på 50 per spelare, eller om minispelets pott på 50 per spelare delas upp på minirundorna.

## 2026-12-20 – Potten delas ut en gång, när hela minispelet är slut (godkänt av ägaren; ersätter posten ovan om utdelning per tur)
Allt delas ut efter varje minispel, inte efter varje tur. Ett minispel med flera turer (till exempel Julcharader, en tur per spelare) har en enda pott på 50 tomtepengar per spelare (200 med fyra), som delas 40/30/20/10 % när hela minispelet är slut. Det gör att frågan om full pott per tur faller bort. Gissningsavgiften är oförändrat 20.

## 2026-12-20 – Kahoot-lik ställning efter minispelet (godkänt av ägaren, grillrunda tomtepengar)
Efter ett minispel visas en animerad ställning i Kahoot-stil som visar placeringen i just det minispelet. Ställningen är bara en visning, inte en egen valuta: det finns fortfarande inga poäng, bara tomtepengar, som delas ut när hela minispelet är slut. Ställningen visas inte efter varje tur.
- Förslag, inte beslut: gissning på mysteriet är stängd medan ett minispel pågår, så att fokus ligger på minispelet. Väntar på ägarens ja.

## 2026-12-20 – Gissning stängd under minispel, och tom mobil medan TV:n berättar (godkänt av ägaren, grillrunda tomtepengar)
- **Gissning under minispel:** gissning på mysteriet är stängd medan ett minispel pågår (det går inte att trycka på). Gissningen görs mellan minispelen. Ersätter förslaget i posten ovan.
- **Tom mobil:** när TV:n går igenom spelregler eller berättaren (älven) talar ska mobilen vara så tom som möjligt, utan knappar och utan något att komma åt. Mobilen visar bara en transkription av det TV:n säger.
- **Gemensam text:** all text som är lika för alla ska stå på TV:n och läsas upp. Minimalt med text och minimalt med saker som tar fokus på mobilen.
- Gäller medan man ska titta på TV:n. Detta skärper Q6 (mobilens symbolknappar) för just de ögonblicken; designspecen är uppdaterad.
- Öppet: om Pausa och Lämna ska nås även då, hur transkriptionen visas, och vilka privata ögonblick (egna ledtrådar, hemliga uppdrag) som får bryta tystnaden.

## 2026-12-20 – Pausa och Lämna på den tomma mobilen (godkänt av ägaren, ersätter öppen punkt i posten ovan)
Pausa och Lämna finns kvar även när mobilen är tom, men som pyttesmå symbolikoner. Före Lämna visas en bekräftelseruta med en kontrollfråga som spelaren måste godkänna. Designspecen är uppdaterad.
- Öppet: om Pausa också ska ha en bekräftelseruta, och själva texten i kontrollfrågan.

## 2026-12-20 – Ingen paus mitt i ett minispel (godkänt av ägaren)
Det går inte att pausa medan ett minispel pågår. Då finns bara Lämna (som pyttesmå ikon, med bekräftelseruta). Pausa finns i övriga ögonblick enligt posten ovan. Designspecen är uppdaterad.
- Öppet: om Pausa utanför minispel ska ha bekräftelse, och hur nätavbrott i minispel hanteras (där pausas redan alla enligt GAME_SPEC.md).

## 2026-12-20 – Ordet minirunda ersätts av tur (godkänt av ägaren)
Ordet minirunda används inte. En spelares del av ett minispel kallas tur. Huvudrunda, minispel och tur är definierade i `GLOSSARY.md`.

## 2026-12-20 – Omgång och tur (godkänt av ägaren, förtydligar posten ovan)
Ett minispel kan ha flera **omgångar**, och i en omgång är det olika spelares **tur**. Ordet minirunda används inte. Omgång är inte samma sak som spelomgång (hela spelet). Potten delas fortfarande ut först när hela minispelet är slut. Definierat i `GLOSSARY.md`.

## 2026-12-20 – Ett minispel per huvudrunda (godkänt av ägaren, grillrunda tomtepengar)
Varje huvudrunda har exakt ett minispel. Det ersätter "minst ett" i posten 2026-12-16. Efter tre huvudrundor har en spelare alltså tjänat 20–80 tomtepengar innan gissning öppnas i runda 4.
- Ett minispel kan spelas en spelare i taget (turer i omgångar) eller i lag. Det är en spelform inom ett minispel och ändrar inte antalet minispel.
- Öppet: hur potten (50 per spelare, 40/30/20/10 %) delas när ett minispel spelas i lag, och om "såvida det inte är…" avsåg något annat än spelformen.

## 2026-12-20 – Spel i stället för spelomgång (godkänt av ägaren)
Hela spelet, från rum till avslöjande, kallas **spel**. Ordet spelomgång används inte, eftersom det förväxlas med omgång i ett minispel. Levande specar (`GAME_SPEC.md`, `docs/specs/`) och ordlistan är rättade; äldre loggposter och en kodkommentar i `server/src/server.ts` är orörda.

## 2026-12-20 – Pott när ett minispel spelas i lag (godkänt av ägaren, grillrunda tomtepengar)
Spelas ett minispel i lag delar bara det vinnande laget potten (50 tomtepengar per spelare i spelet), lika mellan dem som tar del av vinsten. Man måste klara uppdraget för att få del av vinsten; att bara vara med räcker inte. Förlorarlaget får ingenting. Detta är ett undantag från att alla får något i minispel där spelarna konkurrerar var för sig, där placeringsandelarna 40/30/20/10 % gäller oförändrat.
- Öppet: vad det innebär att "klara uppdraget" för en enskild spelare i ett lagspel, och vart den andel går som tillhör en lagmedlem som inte klarade det (förslag: den delas lika mellan lagkamraterna som klarade det).
- Öppet: oavgjort mellan lag, och hur lagen bildas.

## 2026-12-20 – Hela potten delas alltid ut i lagspel (godkänt av ägaren, förtydligar posten ovan)
I ett lagspel delas hela potten alltid ut, lika, till det vinnande laget. Inget försvinner. En lagmedlem som inte klarat uppdraget får ingen andel; hens andel delas lika mellan lagkamraterna som klarade det.
- Öppet: vad "klara uppdraget" betyder för en enskild spelare i ett lagspel; om ägarens ord "till laget" också avsåg lagmedlemmar som inte klarat det (då gäller i stället lika delning mellan alla i laget).
- Öppet: oavgjort mellan lag, och hur lagen bildas.

## 2026-12-20 – Avrundning i lagspel (godkänt av ägaren, förtydligar posten ovan)
Varje spelares andel är ett helt antal tomtepengar. Andelen avrundas nedåt, så att utdelningen aldrig blir större än potten men är så nära potten som möjligt. Samma avrundning som i övriga minispel (”decimaler avrundas nedåt”). Exempel: pott 200 delas lika på tre i vinnarlaget, 66 var, 198 delas ut och 2 försvinner.

## 2026-12-20 – Alla i vinnarlaget får lika mycket (godkänt av ägaren, ersätter tolkningen i posterna ovan)
I ett lagspel delas potten lika mellan alla spelare i vinnarlaget som har tävlat, oavsett hur det gick för den enskilda spelaren. Vissa lagtävlingar bygger på att någon offrar sig för en annan, och det ska inte straffas. Det gäller alltså inte att den enskilde "klarat uppdraget"; det är lagets resultat som räknas. Hela potten delas ut, avrundat nedåt per spelare enligt posten ovan. Förlorarlaget får ingenting.
- Öppet: hur lagen bildas, oavgjort mellan lag, och vad som gäller för en lagmedlem som lämnat eller kopplat från under minispelet.

## 2026-12-20 – Lagen slumpas (godkänt av ägaren)
När ett minispel spelas i lag slumpar spelet lagen, så lika stora som möjligt.
- Öppet: lagindelning vid udda antal spelare (till exempel tre), oavgjort mellan lag, och vad som gäller för en lagmedlem som lämnar eller kopplar från under minispelet.

## 2026-12-20 – Antal lag beror på antalet spelare, och önskan om upp till 30 spelare (grillrunda tomtepengar)
- **Beslutat (ägaren):** i lagspel är det inte alltid två lag. Antalet lag beror på hur många spelare som är med (två, tre, fyra eller fler lag). Lagen slumpas fortfarande av spelet. Exakta regler för antal lag per antal spelare återstår.
- **Önskan, inte avgjort:** ägaren vill ändra gränsen för MVP och bygga för upp till 30 deltagare samtidigt. Gällande beslut är MVP 2–4 spelare, med arkitektur förberedd för 30 (posterna 2026-12-16). Omfattningen är inte bekräftad och beslutet i posterna 2026-12-16 gäller tills ägaren bekräftar.
- **Följder att avgöra innan ändringen görs:** pottfördelningen är bara definierad för 2–4 spelare (40/30/20/10 %), TV:ns spelarlista och stora spelarpanel, hur många som kan gissa mysteriet och hur finalen avgörs med många vinnare, lagbildning vid många spelare, och hur många nissar som behövs (30 finns beslutade).

## 2026-12-20 – MVP stödjer 2–30 spelare (godkänt av ägaren; ersätter MVP-gränsen 2–4 i posterna 2026-12-16)
Ägaren valde att höja MVP direkt till 2–30 deltagare samtidigt, i stället för 2–4 med arkitektur för 30 senare. Specarna (`GAME_SPEC.md`, `docs/specs/`) är rättade från 2–4 till 2–30. Äldre loggposter är historik.
Följderna avgörs en i taget i grillrundan om tomtepengar och design, och tills dess gäller reglerna nedan bara för 2–4 spelare:
1. Pottfördelning för 5–30 spelare (nu definierad bara för 2–4).
2. TV:ns spelarlista och stora spelarpanel för många spelare.
3. Hur många som kan gissa mysteriet, och hur finalen avgörs med många helt rätta eller många spelare.
4. Antal lag per antal spelare, och udda antal spelare.
5. Test av stora grupper (e2e, belastning) och serverkapacitet på gratisnivåer.

## 2026-12-20 – Alla får något vid 5–30 spelare (godkänt av ägaren: principen; formeln är förslag)
**Beslutat:** vid 5–30 spelare ska alla spelare få en del av potten i ett minispel (inte bara de bästa).
**Förslag, inte beslut:** linjär nedtrappning efter placering. Plats 1 får N delar, plats 2 får N−1, och så vidare till plats N som får 1 del; potten är 50 tomtepengar per spelare, andelarna avrundas nedåt. Fördelningen för 2–4 spelare ändras inte. Exempel: 10 spelare, pott 500 ger 90, 81, 72, 63, 54, 45, 36, 27, 18, 9; 30 spelare, pott 1500 ger 96 till plats 1 och 3 till plats 30. Väntar på ägarens ja till formeln.

## 2026-12-20 – Pottfördelning vid 5–30 spelare: vinnaren får 50 % (godkänt av ägaren; ersätter förslaget ovan om ren linjär trappa)
Vid 5–30 spelare gäller i ett minispel som spelas var och en för sig:
- Plats 1 får **50 %** av potten (50 tomtepengar per spelare).
- De övriga 50 % delas på platserna 2 till N i en linjär trappa: plats 2 får N−1 delar, plats 3 får N−2 delar, och så vidare ner till 1 del för plats N. Alla får något.
- Andelarna avrundas nedåt till hela tomtepengar. Delad placering delar lika på de upptagna placeringarnas andelar, som tidigare beslutat.
- Exempel: 10 spelare, pott 500: 250, 50, 44, 38, 33, 27, 22, 16, 11, 5. 30 spelare, pott 1500: 750, 50, 48, 46 … 3, 1.
- Fördelningen för 2–4 spelare (60/40, 50/30/20, 40/30/20/10 %) ändras inte. Lagspel följer posten om lagspel.
- Öppet: fördelningen för precis fem spelare är den formeln ger (125, 50, 37, 25, 12); om ägaren vill ha en jämnare övergång mellan 4 och 5 spelare (vinnare 40 % vid fyra, 50 % vid fem) avgörs senare.

## 2026-12-20 – Vinnarens andel: behåll hoppet mellan fyra och fem spelare (godkänt av ägaren)
Fördelningen för 2–4 spelare (60/40, 50/30/20, 40/30/20/10 %) och för 5–30 spelare (plats 1 får 50 %, resten linjärt) gäller var för sig. Hoppet i vinnarens andel mellan fyra spelare (40 %) och fem (50 %) behålls, eftersom det är enklast. Principen från ägaren: det ska vara klart bättre att vinna, komma tvåa och trea än att komma sist, och alla som klarat uppdraget får något.

## 2026-12-20 – TV:ns spelarlista vid många spelare: alla syns (godkänt av ägaren)
Medan man spelar ska alla spelare synas på TV:n, även med upp till 30 spelare. Den kompakta spelarlistan visar alla som små porträtt i ett rutnät som växer med antalet spelare. Ingen göms bakom ett "+N". Designspecen är uppdaterad.
- Öppet: porträttstorlek vid 30 spelare, om namn och tomtepengar visas när det är många (läsbarhet på avstånd), och hur rutnätet samspelar med berättaren nere till vänster och titelskylten.

## 2026-12-20 – Placeringsnummer i kanten av spelarrutnätet (godkänt av ägaren, tillägg till posten ovan)
Rutnätet med spelare på TV:n har placeringsnummer i kanten av varje rad, så att man förstår hur raderna går. Designspecen är uppdaterad.
- Öppet: vad placeringen baseras på (saldo av tomtepengar, eller placering i senaste minispelet), om raderna sorteras efter placering, och om placeringen alltid är synlig eller bara efter ett minispel. Notera att tomtepengar inte läses upp enligt tidigare beslut, och att bara en Kahoot-lik ställning visas efter minispelet.

## 2026-12-20 – Vad som avgör vem som vinner, bekräftat av ägaren
I första hand vinner den som gissat mysteriet rätt. I andra hand, om flera gissat rätt, vinner den som har mest tomtepengar. Ställningen eller rutnätet på TV:n avgör inte vinsten. Detta bekräftar posterna om "Gissning och vinst" (utslagsminispel vid exakt lika saldo gäller som tidigare).
- Öppet: vad ställningen i spelarrutnätet visar (saldo av tomtepengar, en separat nissepoäng, eller ingen).

## 2026-12-20 – Poängställningen räknas i tomtepengar (godkänt av ägaren, avgör den öppna punkten ovan)
Spelarrutnätet på TV:n är en poängställning där spelaren med mest tomtepengar står överst, med placeringsnummer i kanten. Poängen räknas i tomtepengar; det finns ingen separat nissepoäng, så "inga poäng, bara tomtepengar" står kvar. Ställningen avgör inte vem som vinner (det gör rätt gissning på mysteriet), men saldot ger en fördel: det avgör när flera gissat rätt. Designspecen och ordlistan är uppdaterade.
- Öppet: om saldot visas som siffra (mynt med siffra) eller bara som ordning, och om ställningen alltid är synlig eller bara mellan minispel (spelarna kan annars se vad som återstår av andras gissningar via saldo).

## 2026-12-20 – Gissningsstatus syns för alla (godkänt av ägaren)
I poängställningen på TV:n ska alla kunna se om en spelare har gissat och hur många gissningar hen har kvar (0–2). Det påverkar vilka som köper fördelar. Det som visas är bara status och antal, aldrig vad någon gissat; antal rätta delar vid fel är offentligt som tidigare beslutat. Designspecen är uppdaterad.
- Öppet: hur det ritas (symbol per gissning, till exempel en eller två markeringar, och hur det samspelar med de små porträtten vid 30 spelare), och om saldot visas som siffra (fråga 15).

## 2026-12-20 – Spelarkortets utseende och att saldot syns för alla (godkänt av ägaren, avgör fråga 15)
- **Saldot syns för alla** som mynt med siffra i poängställningen (alternativ B i fråga 15), tillsammans med placeringsnummer och gissningsstatus.
- **Stående kort** i stället för liggande: rad 1 större profilbild så att man ser vilken nisse det är; rad 2 anslutningsprick (grön/röd, "tillgänglighetsprick") före namnet; rad 3 tomtepengar (mynt med siffra) och antal gissningar kvar. Gäller spelarpanelen under pågående spel. Designspecen är uppdaterad.
- Tolkning att bekräfta: "på rad 3" avser kortets tredje rad (tomtepengar och gissningar). Prickens betydelse är anslutning (grön/röd) enligt designspecen.
- Öppet: kortens storlek vid 30 spelare (rutnätets rader och läsbarhet på avstånd), och hur gissningar kvar ritas (symbol per försök).

## 2026-12-20 – Gissningar kvar ritas som symbol med siffra (godkänt av ägaren, avgör fråga 16)
Antal gissningar kvar visas på spelarkortet som en symbol med siffran i mitten (0–2). Har spelaren inga gissningar kvar är symbolen grånad (släckt). Designspecen är uppdaterad.
- Öppet: själva symbolen (emoji är tillfälliga ikoner enligt tidigare beslut) och kontrast på den grånade symbolen enligt tillgänglighetskraven.

## 2026-12-20 – Lagspel vid udda antal spelare (godkänt av ägaren)
Spelet slumpar lagen så lika stora som möjligt. Vid udda antal spelare blir något lag en spelare större. Potten är oförändrat 50 tomtepengar per spelare i spelet och delas lika mellan alla i vinnarlaget, så ett större vinnarlag får lite mindre per person. Detta gäller för alla antal lag.
- Öppet: vad som gäller för en lagmedlem som lämnar eller kopplar från under ett minispel, och oavgjort mellan lag.

## 2026-12-20 – Lagmedlem som lämnar eller kopplar från (godkänt av ägaren)
En lagmedlem som lämnar eller kopplar från under ett lagspel räknas fortfarande som med i laget. Vinner laget får hen sin lika andel av potten, eftersom alla som har tävlat får lika mycket och ingen ska straffas för att någon offrar sig. Den som aldrig hunnit tävla får ingen andel. Minispelet pausas inte av att en enskild lagmedlem kopplar från (nätavbrott i tävling hanteras som tidigare beslutat).
- Öppet: oavgjort mellan lag.

## 2026-12-20 – Bara anslutna spelare räknas inför ett minispel (godkänt av ägaren)
Inför varje minispel räknas bara spelare med grön prick vid namnet (anslutna). Pausade eller ej tillgängliga spelare räknas inte. Väljer spelarna att starta utan en spelare ("Starta ändå") slumpas den spelaren inte in i något lag och räknas inte med i det antal som ska delas upp i lag, och inte i antalet för potten (50 tomtepengar per spelare som deltar) eller för placeringsandelarna. Detta gäller vid minispelets start; regeln om att en lagmedlem som kopplar från under pågående minispel räknas kvar står kvar.
- Öppet: vad som händer med spelaren som var utanför minispelet när hen kommer tillbaka (hen står över det minispelet, får ingen pott, och är med i nästa).

## 2026-12-20 – Oavgjort mellan lag: kort omtävling (godkänt av ägaren)
Blir det oavgjort mellan lag i ett lagspel spelas en kort omtävling mellan de lag som är lika, i en kraftigt förkortad version av samma minispel (som tidigare beslutat för omspel: aldrig ett helt minispel). Hela potten delas sedan ut till vinnarlaget enligt posterna ovan. Detta avslutar de öppna frågorna i grillrundan om tomtepengar.
- Öppet: om omtävlingen också blir oavgjort (förslag: ny kort omtävling tills ett lag vinner, som utslagsminispelet).

## 2026-12-20 – Ej tillgänglig spelare i ett minispel i turordning (godkänt av ägaren, tillägg till posten om anslutna spelare)
Är en spelare inte tillgänglig under ett minispel som spelas en i taget (till exempel Julcharader) räknas hen inte in: hen får ingen tur, inga samtal och inga uppgifter. Spelaren är bara med och får instruktioner på mobilen först när hen är tillgänglig i spelet igen. Spelet väntar inte på hen.
- Öppet: vad en spelare som missar sin tur får i resultat och pott (förslag: hen placeras sist i det minispelet och får sista platsens andel, så att potten och antalet deltagare inte ändras mitt i spelet), och om en missad tur kan tas igen när hen är tillbaka.

## 2026-12-20 – Slumpad rollfördelning och jämn aktivitet över hela spelet (godkänt av ägaren)
I alla minispel gäller att inte alla gör allt: spelet slumpar vem som gör vilken del. I lagspel slumpas det inom laget vem som gör uppgiften (i Julcharader den som gestaltar). Över hela spelets gång ska aktiviteten bli ungefär lika för alla spelare, så slumpen ska vägas så att den som varit mindre aktiv oftare får en uppgift senare.
- **Obekräftat (sagt i samtalet, inte skrivet av ägaren):** Julcharader har högst 8 omgångar oavsett antal spelare, ibland färre, i snitt ungefär 2 omgångar per lag. Då är det bara laget som gissar, och en slumpad lagmedlem försöker berätta vad nissen gör eller ska säga. Väntar på ägarens bekräftelse innan det räknas som beslut.
- Öppet: hur jämn aktivitet mäts och vägs (antal uppgifter per spelare över hela spelet), och hur det samspelar med att frånvarande spelare inte får någon tur.

## 2026-12-20 – Förslag, inte beslut: "Would you rather" före spelet styr roller (ägarens idé, grillas)
Idé från ägaren: innan spelet börjar spelas ett "Would you rather" med jultema som avslöjar personligheter. Svaren används sedan för att utse vem som gör charader och andra minispel, till exempel vem som gärna gör saker inför publik och vem som absolut inte vill det. Gruppens samlade svar visas i procent, men ingen får veta vem som svarat vad.
- Hänger ihop med de beslutade frågeställningarna om personligheter i början och med posten om slumpad rollfördelning och jämn aktivitet.
- Att väga mot innan beslut: tidigare beslut att quizsvar är privata och att delade svar inte ensamma får identifiera en spelare; procent går att härleda med få spelare (två spelare ger 0, 50 eller 100 %); att jämn aktivitet över spelet är beslutat; att tomtepengar inte tjänas genom personlighetsbeteende; och att ingen ska tvingas framträda mot sin vilja.

## 2026-12-20 – Den som inte är med i ett minispel får ingenting (godkänt av ägaren, avgör fråga 19)
En spelare som inte är med i ett minispel, till exempel genom att vara otillgänglig och missa sin tur, får ingenting av potten i det minispelet. Det ersätter förslaget att hen skulle placeras sist och få sista platsens andel. Den som kopplar från i ett lagspel räknas dock kvar i laget enligt posten ovan, eftersom det är lagets resultat som räknas.
- Öppet: vad som händer med den andel av potten som skulle tillfallit spelaren (förslag: potten är fortfarande 50 per spelare som räknades vid start och delas ut mellan dem som tävlade, enligt samma placeringsregler), och hur placeringarna räknas när en spelare står över.

## 2026-12-20 – Would you rather styr rollerna före slumpen (godkänt av ägaren: principen; avgör fråga 21)
Svaren i "Would you rather" före spelet styr vem som får vilka uppgifter, före slumpen: för varje uppgift (till exempel att gestalta inför publik) är det de i laget som är mer okej med den som kommer i fråga, och slumpen väljer sedan bland dem. Den som inte vill göra något inför publik får det inte. Det ersätter förslaget i posten ovan där svaren bara skulle väga slumpen.
- Gruppens samlade svar visas i procent, och ingen får veta vem som svarat vad.
- Detta begränsar posten om jämn aktivitet: aktiviteten ska vara ungefär jämn över hela spelet så långt svaren tillåter.
- Öppet: vad som gäller när ingen i laget är okej med en uppgift (förslag: den som minst motsätter sig tar den, eller så väljs en uppgift som passar laget), hur "mer okej" avgörs av svaren, och hur procenten visas med få spelare (två spelare ger 0, 50 eller 100 % och avslöjar svar; förslag: visa procent först från fyra spelare).

## 2026-12-20 – Den som inte är med bidrar inte heller till potten (godkänt av ägaren, avgör öppen punkt i posten ovan)
En spelare som inte är med i ett minispel och inte är tillgänglig bidrar inte med sina 50 tomtepengar till potten, och får ingenting av den. Potten är 50 tomtepengar per spelare som deltar. Därmed finns ingen andel att fördela om för den som står över.
- Öppet: gränsdragningen för den som kopplar från mitt i ett minispel efter att ha räknats vid start (i lagspel räknas hen kvar enligt tidigare beslut; i minispel i turordning får hen ingen tur och ingenting).

## 2026-12-20 – Would you rather: fyra svar, och man ser vems nisse som valde vad (godkänt av ägaren, ändrar posterna ovan)
- Varje fråga i "Would you rather" har **fyra svarsalternativ**.
- På TV:n syns det **vem som valt vad**: varje spelares nisse står i rutan för det alternativ hen valt. Det ersätter att ingen fick veta vem som svarat vad. Procenten per alternativ kan visas ihop med nissarna.
- Svaren styr fortfarande rollerna före slumpen, enligt posten ovan. Eftersom svaren nu är synliga för alla gäller det för just detta test och ändrar inte att de privata quizsvaren om mysteriet är privata.
- Öppet: när det avslöjas (förslag: alla nissar placeras samtidigt när alla har svarat, så ingen kopierar någon annan), och om en spelare kan välja ett svar som betyder "hellre inte" utan att det syns som ovilja.

## 2026-12-20 – När ingen i laget är okej med en uppgift (godkänt av ägaren, avgör fråga 22)
Är ingen i laget okej med en uppgift tar den som minst motsätter sig den. Motsätter sig alla lika mycket, och helt, slumpar spelet bland dem. Öppna punkter från posten ovan om hur "mer okej" avgörs av svaren kvarstår.

## 2026-12-20 – Lagen blandas så att de har olikheter (godkänt av ägaren, preciserar "lagen slumpas")
Lagen slumpas fortfarande, men fördelas så att varje lag får lite olikheter: spelare med olika svar i "Would you rather" ska finnas i samma lag. Det ger varje lag någon som är okej med olika slags uppgifter, och minskar att en uppgift saknar frivillig. Lagen ska också vara så lika stora som möjligt (tidigare beslut).
- Öppet: hur olikhet mäts från svaren och vägs mot slumpen, och vad som gäller i minispel som inte spelas i lag.

## 2026-12-20 – Olikheter mäts med "Would you rather" i början (godkänt av ägaren, preciserar posten ovan)
Olikheterna som lagen blandas efter mäts med "Would you rather"-spelet som spelas i början av spelet. Samma svar används för att blanda lagen och för att välja vem som gör vilken uppgift.
- Öppet: exakt hur svaren omsätts till olikhet (till exempel en enkel poängskala per fråga), och hur många frågor testet har.

## 2026-12-20 – Julcharader: högst 8 omgångar (godkänt av ägaren, avgör fråga 20)
Julcharader har högst 8 omgångar oavsett antal spelare, och kan ha färre: i snitt ungefär 2 omgångar per lag. Det är bara laget som gissar, och en slumpad lagmedlem (valt enligt svaren i "Would you rather", se posten ovan) försöker berätta vad nissen gör eller ska säga. Detta ersätter "obekräftat" i posten om slumpad rollfördelning.

## 2026-12-20 – Lika många omgångar per lag är den viktigaste regeln i Julcharader (godkänt av ägaren, preciserar posten ovan)
Alla lag får lika många omgångar i Julcharader. Det är den viktigaste regeln. Därför är antalet omgångar antalet lag gånger omgångar per lag, med två omgångar per lag som utgångspunkt och högst 8 omgångar totalt. Exempel: 2 lag ger 4 omgångar, 3 lag ger 6, 4 lag ger 8.
- Öppet: vid fler än 4 lag räcker inte 8 omgångar för två per lag. Förslag: en omgång per lag (5 lag ger 5 omgångar, upp till 8 lag), och vid fler än 8 lag avgörs det separat eftersom taket på 8 då inte räcker för att alla lag ska få en omgång.

## 2026-12-20 – "Would you rather": alla nissar placeras samtidigt (godkänt av ägaren, avgör fråga 23)
När alla har svarat på en fråga i "Would you rather" placeras alla nissar samtidigt i sina svarsrutor på TV:n, så att ingen kan kopiera någon annan. Svaren är hemliga tills avslöjandet.
- Öppet: om en spelare som är otillgänglig under testet räknas ur (gäller samma regel som före minispel: bara anslutna spelare räknas).

## 2026-12-20 – Julcharader: taket höjs så att alla lag får två omgångar (godkänt av ägaren, avgör fråga 24; ersätter taket på 8)
Alla lag får två omgångar i Julcharader. Antalet omgångar är därför antalet lag gånger två, och taket på 8 omgångar gäller inte längre. Lika många omgångar per lag är fortfarande den viktigaste regeln. Exempel: 2 lag ger 4 omgångar, 4 lag 8, 8 lag 16.
- Öppet: med många lag (upp till 15 lag vid 30 spelare, alltså 30 omgångar) blir minispelet långt. Förslag att avgöra senare: en gräns på hur långt ett minispel får vara i tid, eller färre lag när spelarna är många.

## 2026-12-20 – Would you rather: man ser inte vem som valde vad, och gissar det senare (godkänt av ägaren, ändrar posten "fyra svar, och man ser vems nisse som valde vad")
Man ska **inte** kunna se vilken spelare som hamnar var. På TV:n står en **grå nissemall** (utan ansikte eller namn) i svarsrutan för varje spelare som har svarat. Den visar bara att någon har svarat det här alternativet, aldrig vem. Man ser alltså **hur många** som står på varje ställe.
- Detta ersätter att varje spelares egen nisse står i rutan för det alternativ hen valt. Att alla placeras samtidigt när alla har svarat gäller fortfarande (beslutet "alla nissar placeras samtidigt").
- **Senare moment (gissning):** vem som svarade vad får man försöka lista ut i ett senare skede, där man gissar så mycket som möjligt om vad en **slumpad person** har svarat. Det är ett eget moment som ännu inte är grillat eller specificerat.
- Svaren styr fortfarande rollerna och lagblandningen i det tysta (besluten ovan). Det samlade svaret är anonymt, i linje med tidigare beslut att privata svar inte ensamma får identifiera en spelare.
- Öppet: gissningsmomentet (när det spelas, hur många gissningar, om det ger tomtepengar, hur den slumpade personen väljs och om hen får veta att hen blivit vald). Med få spelare går antalen ändå att härleda (två spelare: står en mall i varje ruta vet var och en vad den andra valde); förslag att köra testet först från fyra spelare. Öppet även om spelaren ser sitt eget val på sin mobil, och hur mallen ser ut enligt `docs/design/DESIGN_SYSTEM.md`.

## 2026-12-20 – Would you rather: placera dig själv och gissa en slumpad nisse (godkänt av ägaren, preciserar posten ovan om gissning)
Gissningen sker direkt efter att man placerat sig, i samma fråga, och inte i ett separat senare skede. Flödet per fråga:
1. **Placera dig själv** i den ruta du väljer (hemligt, enligt beslutet att alla placeras samtidigt).
2. Du får också **en slumpad nisse** på din egen mobil och placerar den i den ruta du tror att den spelaren valde.
3. **Varje spelare får en unik nisse att gissa:** två spelare får inte samma. Ingen får sig själv.
4. När alla har placerat sig och gissat visar TV:n **först hur nissarna har ställt sig**, alltså hur många som valt varje alternativ (grå nissemallar, inte vem).
- Öppet: vad som visas efter det (får man veta om gissningen var rätt, och vem som svarade vad avslöjas först då eller aldrig), om rätt gissning ger tomtepengar, om den som blev gissad får veta det, och hur det fungerar med tre spelare eller färre (då kan inte alla få en unik annan nisse på ett meningsfullt sätt).

## 2026-12-20 – Would you rather: tomtepengar för rätt gissning, per fråga (godkänt av ägaren, avgör öppen punkt i posten ovan)
För varje fråga i "Would you rather" får man tomtepengar för en rätt gissning, alltså när den slumpade nissen du placerade står i den ruta den spelaren faktiskt valde. Det är en prestation, inte ett personlighetsdrag, så det följer tidigare beslut om hur tomtepengar tjänas.
- Öppet: hur många tomtepengar en rätt gissning ger, om det passar in i potten på 50 per spelare eller är ett eget belopp, och om man får något för att själv placera sig (förslag: nej, bara för gissningen).

## 2026-12-20 – Would you rather: ingen grå mall, alla visas vid avslöjandet (godkänt av ägaren, ersätter posterna om grå nissemallar och "först antal")
Den grå nissemallen behövs inte. Varje spelare placerar i stället **sin egen nisse** i det svarsalternativ som stämmer med hen, och placerar också **en nissekompis** (den slumpade, unika nissen) i den ruta hen tror att kompisen väljer för sig själv. Efter det **ser alla var alla ställde sig**.
- Svaren är hemliga tills avslöjandet (beslutet "alla nissar placeras samtidigt"). Vid avslöjandet visas nissarna i sina rutor, så vem som valde vad syns då, vilket återställer posten "man ser vems nisse som valde vad" men först efter att alla har placerat och gissat.
- Tomtepengar för rätt gissning per fråga gäller fortfarande.
- Öppet: om själva gissningarna också visas vid avslöjandet (vem gissade vad om vem) eller bara vilka som hade rätt, och de öppna punkterna om belopp och få spelare i posterna ovan. Frågan om anonymitet med få spelare faller bort, eftersom svaren nu avslöjas för alla.

## 2026-12-20 – Would you rather: avslöjandet visar träffarna och poängen, sedan nästa fråga (godkänt av ägaren, preciserar posten ovan)
Efter att alla har placerat sig och gissat, och alla har sett var alla ställde sig, visas **träffarna**: de spelare vars nisse hamnade i samma ruta som den som gissade på dem placerade den. Då syns också vilka som får **tomtepengar** för rätt gissning. Därefter tas **nästa fråga**, och så fortsätter det fråga för fråga.
- Det är den som gissade rätt som får tomtepengarna (beslutet om tomtepengar per fråga gäller).
- Öppet: om man ser alla gissningar eller bara träffarna (förslag: bara träffarna), om den som blev rätt gissad också får något, hur många frågor testet har, och beloppet per rätt gissning.

## 2026-12-20 – Would you rather: köp en nackdel åt en annan spelare med tomtepengar (godkänt av ägaren; principen)
Efter varje fråga i "Would you rather" kan en spelare använda tomtepengar för att **köpa en nackdel åt en annan spelare**, till exempel att hen får göra något obekvämt. Man väljer själv vem, utifrån vad man har lärt sig om spelaren i testet (till exempel att hen inte gärna gör saker inför andra). Köpet dyker sedan upp i spelet, **mellan omgångarna**.
- Gäller efter varje fråga, inte bara i slutet av spelet.
- Obekräftat (sagt i samtalet, inte skrivet av ägaren): bara den som gissade rätt får tomtepengar, inte den som blev rätt gissad. Väntar på bekräftelse.
- Kravkonflikt att lösa innan bygge: tidigare beslut säger att ingen ska tvingas framträda mot sin vilja (se posten "Would you rather före spelet styr roller"). Nackdelen får därför inte tvinga fram något spelaren inte vill; den måste vara frivillig att utföra, eller ha ett val att avstå.
- Öppet: vad en nackdel kostar, vilka nackdelar som finns, om man kan köpa mer än en, om den som drabbas får veta vem som köpte, och hur man avstår.

## 2026-12-20 – Nackdelen är att styra vem som gör charaden (godkänt av ägaren, preciserar posten "köp en nackdel")
Nackdelen man köper med tomtepengar är att **styra vem som ska göra charaden** i Julcharader. Med en knapp köper man en nackdel åt en annan spelare, så att just hen väljs att göra charaden, även om hen helst slapp. Man styr alltså spelet och väljer vem som gestaltar.
- Detta går före rollfördelningen efter svaren i "Would you rather" (att den som inte vill framträda inte får uppgiften). Det är ett medvetet, köpt undantag, inte slumpen. Ersätter därmed i det avseendet förslaget att nackdelen ska kunna avstås från.
- Kvarstår: köpet kostar tomtepengar, görs efter varje fråga och dyker upp mellan omgångarna.
- Öppet: om den som väljs ändå kan avstå, vad köpet kostar, om man kan köpa mer än en gång per omgång (och vad som gäller när två vill välja olika personer), om den som väljs får veta vem som köpte, och om andra nackdelar än charader finns.

## 2026-12-20 – Vem gör charaden: köp först, annars testet, annars slumpen (godkänt av ägaren, preciserar posterna ovan)
Ordningen för vem som gör charaden:
1. **Har någon köpt det** (nackdelen ovan) gör den utpekade charaden.
2. **Har ingen köpt det** avgör "Would you rather"-svaren: den som motsätter sig minst får uppgiften.
3. **Vill ingen, alla motsätter sig, eller alla står på samma nivå** slumpar spelet (stämmer med beslutet "när ingen i laget är okej med en uppgift").
- **Bekräftat av ägaren:** den som pekas ut genom ett köp **måste** göra charaden och kan inte avstå. Det ersätter förslaget i posten "nackdelen är att styra vem som gör charaden" att den skulle kunna avstås, och undantar köpet från regeln att ingen ska tvingas framträda mot sin vilja.

## 2026-12-20 – Den utpekade kan köpa sig fri med tomtepengar (godkänt av ägaren, preciserar posten ovan)
Den som pekas ut att göra charaden genom ett köp måste göra den, **om hen inte avstår genom att betala tomtepengar**. Att avstå kostar alltså tomtepengar.
- Ersätter "kan inte avstå" i posten ovan: det är inte gratis att slippa, men det går.
- **Att köpa sig fri kostar 200 % av priset för att köpa nackdelen** (ägaren), alltså dubbelt så mycket. Kostar köpet 100 tomtepengar kostar det 200 att köpa sig fri.
- Öppet: själva priset för köpet, vem som gör charaden i stället (förslag: ordningen testet, sedan slumpen), om köparen får tillbaka sina tomtepengar, och om det går att köpa sig fri utan att ha tomtepengar (förslag: nej).

## 2026-12-20 – Startsaldot är 150 tomtepengar (godkänt av ägaren, ersätter "Startsaldot är noll tomtepengar")
Varje spelare börjar med **150 tomtepengar** i stället för 0. Skälet är att köp av nackdelar (och att köpa sig fri för 200 % av priset) kräver att spelarna har något att använda från början. Övriga tomtepengar tjänas som tidigare i minispel (pott 50 per spelare, 40/30/20/10 %) och genom rätta gissningar i "Would you rather".
- Pott, utdelning och gissningsavgift (20) är oförändrade.
- Koden är inte ändrad; startsaldot i servern och testerna ska ändras i ett eget ärende med TDD.
- Öppet: priset för att köpa en nackdel (150 räcker till ett köp på upp till 75 om man vill kunna köpa sig fri, eller till ett enda köp om priset är nära 150), och om saldot kan gå under noll (förslag: nej).

## 2026-12-20 – Startsaldot är 0 igen, och ett tidigt minispel ger snabbt mycket pengar (godkänt av ägaren, ersätter "Startsaldot är 150 tomtepengar")
Varje spelare börjar med **0 tomtepengar**, som i beslutet "Startsaldot är noll tomtepengar". Beslutet om 150 gäller alltså inte. För att det ska finnas tomtepengar att köpa nackdelar med läggs minispelen så att man **snabbt kan tjäna mycket pengar**, med ett spel tidigt där man kommer upp i en stor summa.
- Köp av nackdelar och friköp (200 %) bygger på att spelarna hunnit tjäna pengar. Före dess kan ingen köpa.
- Pott, utdelning och gissningsavgiften (20) är oförändrade, om inte det tidiga spelet beslutas annorlunda.
- Öppet: vilket minispel som ger de snabba pengarna, hur mycket (en stor pott eller högre utdelning), om det är första minispelet, om det passar ihop med potten på 50 per spelare, och vad en nackdel kostar.

## 2026-12-20 – Målet för de snabba pengarna: nog för att köpa och köpa bort nackdelar (godkänt av ägaren, preciserar posten ovan)
Det tidiga minispelet behöver inte ge "mycket" i sig, men **tillräckligt** för att en spelare ska kunna **köpa en nackdel** åt någon och **köpa bort en nackdel** som köpts åt hen (friköp, 200 % av köpet).
- Det ger en konkret måttstock: efter det tidiga spelet ska en typisk spelare ha minst så mycket att hen kan göra båda sakerna. Med friköp på 200 % måste alltså summan räcka till ett friköp, inte bara ett köp.
- Öppet: de exakta beloppen (pris för köp, därmed friköp och vad spelet ska ge), och vilket minispel som ger dem.

## 2026-12-20 – Förslag, inte beslut: rätten att välja vem som gör utmaningen säljs på auktion (ägarens idé, grillas)
Idé från ägaren ("kanske"): i stället för ett fast pris auktioneras rätten att välja vem som ska göra en utmaning (till exempel charaden) ut. Den som bjuder högst får välja.
- Skulle ersätta det fasta priset för att köpa en nackdel. Hänger ihop med beslutet om köp, friköp (200 %), och att pengar tjänas snabbt tidigt. Nisseauktionen finns redan som spelidé.
- Att avgöra innan beslut: om det är en öppen eller sluten auktion, om vinnaren betalar sitt bud, om den utpekade fortfarande kan köpa sig fri (200 % av vad?, budet), om det auktioneras efter varje fråga, och vad som händer när ingen bjuder (testet och slumpen, enligt ordningen ovan).

## 2026-12-20 – Förtydligande av förslaget: det som säljs är en fördel, att styra spelet (ägarens ord, fortfarande förslag)
Det som auktioneras är en **fördel för köparen**: att få **välja vem som ska utföra en tävling** (till exempel charaden), alltså att **styra spelet**. Det är samma mekanik som "köp en nackdel åt en annan spelare", men sedd från köparens sida: köparen vinner något, och den utpekade drabbas som följd.
- Ordvalet i spelet kan därför vara "fördel" eller "styrning" snarare än "nackdel". Ordlistan uppdateras när ordet är bestämt.
- Gäller fortfarande som förslag tills ägaren avgör auktion eller fast pris (se posten ovan). Beslutet om att den utpekade måste göra den, med friköp för 200 %, står kvar.

## 2026-12-20 – Förslag: en andra fördel att sälja är att slippa göra något (ägarens idé, tillhör förslaget om fördelar)
Förutom att styra vem som utför en tävling kan en **fördel** vara att **slippa göra något i en utmaning** (till exempel en charad).
- Hänger ihop med friköpet (200 % av priset) som redan är beslutat för den som pekats ut: att slippa är då samma sak sett som en fördel som säljs.
- Att avgöra innan beslut: om "slippa" är samma sak som friköpet eller en egen sak man kan köpa i förväg (innan man pekats ut), vad den kostar, om den säljs på auktion eller till fast pris, och vem som gör uppgiften i stället (testet och sedan slumpen, enligt ordningen ovan).
- Gäller som förslag tills ägaren avgör fördelarna.

## 2026-12-20 – Fördelar säljs på sluten auktion, alla bjuder samtidigt (godkänt av ägaren, avgör förslaget om auktion; ersätter fast pris)
Fördelarna (att välja vem som utför en tävling, och att slippa något i en utmaning) säljs genom **slutanbudgivning där alla bjuder samtidigt**. Ingen ser de andras bud innan alla har bjudit. Den som bjuder högst får fördelen. Det ersätter tanken på ett fast pris för att köpa en nackdel.
- Samma mekanism som "alla placeras samtidigt": ingen kan kopiera någon annan.
- Beslutet om att den utpekade måste göra charaden (med friköp för 200 %) står kvar. Friköpets pris räknas nu på det vinnande budet i stället för ett fast pris (tolkning, att bekräfta).
- Öppet: vinnaren betalar sitt eget bud eller näst högsta; vad som gäller vid lika bud (förslag: slump); lägsta bud; om alla bjuder efter varje fråga och i så fall på vad; om fördelen "slippa" också säljs på auktion eller bara som friköp; vad som händer när ingen bjuder (testet och sedan slumpen); och att man bara kan bjuda med pengar man har.

## 2026-12-20 – Auktionen hålls efter första spelomgången (godkänt av ägaren, preciserar posten ovan)
Den slutna auktionen på fördelar hålls **efter första spelomgången**, alltså när spelarna har tjänat sina första pengar. Det passar med att startsaldot är 0 och att ett tidigt minispel ger snabbt pengar nog att bjuda.
- Detta ersätter tanken i posten ovan att auktion skulle hållas efter varje fråga.
- **Bekräftat av ägaren:** "första spelomgången" är det första minispelet, inte "Would you rather"-frågorna.
- Öppet: om det hålls fler auktioner senare (till exempel efter varje minispel eller före varje charad), vad som auktioneras första gången, och hur länge en köpt fördel gäller (en utmaning eller resten av spelet).

## 2026-12-20 – Vinnaren betalar sitt eget bud (godkänt av ägaren, avgör öppen punkt i auktionsposten)
Den som vinner en auktion på en fördel betalar **sitt eget bud**, alltså det högsta budet, inte det näst högsta. Friköpet (200 %) räknas på det vinnande budet.
- Öppet: vad som gäller vid lika bud (förslag: slump), lägsta bud, hur länge en köpt fördel gäller, och om fördelen att slippa också säljs på auktion eller bara som friköp.

## 2026-12-20 – Gissningar är gratis; andra försöket låses upp i finalen (godkänt av ägaren, ersätter gissningsavgiften på 20)
Reglerna för **när** man får gissa är **oförändrade** (första försöket låses upp efter tredje huvudrundan). Skillnaden är att **det kostar ingenting att gissa**. Spelaren har **två försök**, och **det sista låses upp i finalen**.
- Det ersätter avgiften på 20 tomtepengar per tidig gissning ("Gissningsavgift, tidpunkt och saldo") och att första gissningen kostar alla tomtepengar. Tomtepengar används därmed bara till fördelar.
- Gäller kod, texter och design som nämner avgiften: mobilens bekräftelse ("Gissa för 20 tomtepengar?"), spelarkortets gissningssymbol (0–2) och saldokravet för att få gissa. Koden är inte ändrad; det görs i ett eget ärende med TDD.
- **Bekräftat av ägaren:** det andra försöket är finalens förseglade slutgissning (gratis, hemlig). Spelaren har alltså **bara en gissning under spelets gång** (efter tredje huvudrundan), och den sista är i finalen. Andra försöket låses inte längre upp efter nästa huvudrunda.
- Öppet: vad som händer med en spelare som gissat fel i första försöket och därför bara har finalgissningen kvar (stämmer med att finalgissning är samtidig och förseglad), och att "tredje delen" ska vara samma som tredje huvudrundan.

## 2026-12-20 – De köpta fördelarna används också till sabotage (godkänt av ägaren, preciserar auktionsposterna)
De fördelar som säljs på auktion används **också till att sabotera** andra spelare, utöver att styra vem som utför en tävling och att slippa en utmaning. Sabotage finns redan som beslut (tomtegröt och snöstorm; köparen väljer motspelare, den drabbade får veta vem; sabotage påverkar bara minispel, aldrig bevis eller lösning).
- Det betyder att tomtepengar går till fördelar och sabotage, och att dessa köps i blindo genom den slutna auktionen efter första minispelet, utan att man vet vilka tävlingar som kommer.
- Tolkning att bekräfta: att befintligt sabotage (tomtegröt, snöstorm) nu också säljs via auktionen i stället för att köpas direkt, med regeln att den drabbade får veta vem som köpte.
- Öppet: om utmaningsstyrning (som är ett tvång) också gäller som sabotage och därför följer samma begränsningar (bara minispel, aldrig bevis eller lösning), och om "Rån" (att stjäla tomtepengar) är ett sabotage.

## 2026-12-20 – Antal alternativ per kategori och alibin som första ledtrådar (godkänt av ägaren; Mystery Creator och Validator tar hänsyn)
- **Alternativ per kategori:** de fyra kategorierna (skyldig, föremål, plats, motiv) kan ha **olika många alternativ**. Alla fyra måste vara rätt för en helt rätt gissning.
- **Miniminivå:** chansen att gissa helt rätt på måfå ska vara **minst 1 på 16**, så att gissningen inte blir för lätt. Tolkning att bekräfta: att 1 på 16 är ett golv för hur lätt det får vara (inte ett tak), och att färre alternativ än så, till exempel 2 × 2 × 2 × 2, inte är tillåtet för ett mysterium som ska vara svårare.
- **Alibin kommer först:** de **första ledtrådarna** visar **vilka nissar som har alibi** och alltså inte kan ha med händelsen att göra. Det gör att skyldig kan snävas in ganska snabbt.
- **Svårare delar:** föremål (hur), plats och motiv ska däremot inte gå att lista ut lika snabbt; de kräver fler ledtrådar.
- Öppet: golvet för antal alternativ per kategori (förslag: skyldig minst lika många som spelare plus bybor, övriga minst 4), hur många nissar som får alibi i första ledtrådarna, och att Validatorn ska kontrollera dessa gränser. Tidigare beslut om att exakt en lösning ska återstå efter femte rundan står kvar.

## 2026-12-20 – Tidig gissning får inte vara säker: redskap, var och motiv är oklara i början (godkänt av ägaren, preciserar posten ovan)
I de första rundorna vet man **inte** redskap, var (plats) eller motiv. Ledtrådarna i början ska därför **inte** göra lösningen så tydlig att man gissar rätt bara man använder sin gissning i förväg (efter tredje huvudrundan). Alibina snävar in skyldig, men resten ska fortfarande vara osäkert då.
- Det skyddar att den tidiga gissningen är en chansning och att finalen och de senare ledtrådarna fortfarande betyder något.
- Kravet gäller Validatorn: efter tredje huvudrundan får de ledtrådar som delats ut inte räcka för att entydigt härleda alla fyra delarna. Det stämmer med att flera lösningar ska återstå före femte rundan.
- Ordval: ägaren säger "redskap" för det som i dokumenten heter föremål; ordlistan bör avgöra vilket som gäller. Förslag: behåll "föremål" tills ägaren väljer.
- Öppet: om en tidig gissning som råkar vara rätt ändå ska vinna direkt (tidigare beslut: ja, en korrekt gissning avslutar spelet i förtid).

## 2026-12-20 – Den tidiga gissningen ska vara en riktig chansning på cirka 10 % (godkänt av ägaren, preciserar posterna ovan om 1 på 16)
Man ska **inte** kunna gissa rätt genom att följa ledtrådarna fram till den tidiga gissningen (efter tredje huvudrundan). Den ska vara en **riktig chansning** med en träffchans på **cirka 10 %** för en spelare som utgår från de ledtrådar som finns då.
- Detta är ett mål för Mystery Creator och Validator: efter tredje huvudrundan ska ledtrådarna lämna så många kvarvarande möjliga lösningar att en välgrundad gissning träffar ungefär var tionde gång (i snitt omkring 10 kombinationer kvar).
- Det preciserar och ersätter tolkningen "minst 1 på 16" i posten ovan: det var en chans på måfå; 10 % gäller en gissning med ledtrådarna i hand. Antalet alternativ per kategori får vara olika, så länge målet nås.
- Öppet: hur 10 % mäts (till exempel genom att Validatorn räknar kvarvarande kombinationer efter tredje rundan, där 10 kvar motsvarar 10 %), och hur stor avvikelse som är tillåten.

## 2026-12-20 – Förslag: gissningen ger en fördel, man får utesluta saker (ägarens idé, grillas)
Idé från ägaren: den tidiga gissningen kan ge spelaren en **fördel i form av att hen får utesluta saker**, till exempel några alternativ som inte stämmer. Det gör gissningen mer värd att chansa på än att vänta, även om träffchansen bara är cirka 10 %.
- Hänger ihop med att den tidiga gissningen är gratis och en riktig chansning (posterna ovan).
- Att avgöra innan beslut: vad som utesluts (hela gissningen är fel, eller feedback per kategori, vilket skulle avslöja hur nära man var), om det bara gäller den som gissar fel eller också den som gissar rätt (som vinner direkt), om det utesluts privat på den egna mobilen, och hur det samspelar med att finalgissningar är förseglade och utan återkoppling.
- Risk: för mycket återkoppling gör den tidiga gissningen till ett sätt att lista ut lösningen och bryter målet om en chansning på cirka 10 %.

## 2026-12-20 – Förtydligande av förslaget: gissningen ger också information att byta med andra (ägarens idé, fortfarande förslag)
Förutom att få utesluta saker kan den tidiga gissningen ge spelaren **information att utbyta med andra**: det man får veta av gissningen kan man dela, byta eller sälja till medspelare. Det gör gissningen socialt värdefull, inte bara en privat chansning.
- Tillhör förslaget om att gissningen ger en fördel. Fortfarande förslag, inte beslut.
- Att avgöra: om informationen kan bevisas (spelaren kan ljuga om vad hen fick veta, vilket passar detektivkänslan), om utbyte sker fritt i samtal eller via ett spelmoment, om tomtepengar får användas i bytet, och att det ska vara förenligt med att privata ledtrådar inte får delas automatiskt.
- Risk: att dela information gör den tidiga gissningens träffchans högre för gruppen som helhet; kontrollera mot målet på cirka 10 %.

## 2026-12-20 – De fyra kategorierna och antal alternativ (godkänt av ägaren, avgör frågan om antal alternativ)
En gissning består av fyra kategorier som alla måste vara rätt: **skyldig, föremål, plats och motiv**.
- **Skyldig:** spelarnissarna som är med (2–30 enligt beslutet om spelarantal).
- **Plats:** de **sex miljöerna vi har bilder på**: byn, gamla biblioteket, skogsstigen, tomteverkstaden, frusna sjön och kyrkan (`web/public/bakgrunder/`, `docs/design/BAKGRUNDER.md`).
- **Föremål och motiv:** **minst lika många som platserna**, alltså minst 6 vardera.
- Utvecklingsinnehållet i `server/src/story-blocks.ts` (3 föremål, 3 platser, 2–3 motiv) är för litet och ska bytas ut i #11 (granskade mysterier). Koden tillåter dessutom bara 2–4 spelare mot beslutet 2–30. Inget av det är ändrat.
- Målet på cirka 10 % träffchans efter tredje rundan kontrolleras mot dessa antal av Validatorn.
- Öppet: vilka sex föremål och sex motiv (och om samma föremål och motiv gäller i alla mysterier), om fler miljöer (torget, pepparkaksbageriet, med flera) läggs till senare och därmed höjer antalet platser, och att Mystery Creator och Validator ska definieras separat.

## 2026-12-20 – Föremål och motiv i två versioner, barnläge och vuxenläge (godkänt av ägaren, preciserar posten om de fyra kategorierna)
Föremål och motiv finns i **två versioner**, en för **barnläge** och en för **vuxenläge**, med **sex av varje** i varje läge. Spelet ska gå att spela i antingen barnläge eller vuxenläge (läget finns redan i koden som ton).
- **Barnläge:** snälla föremål och motiv, utan våld.
- **Vuxenläge:** djärvare, med brott som tema (det handlar ofta om mord och brott), men fortfarande med julskimmer över.
- Platser och skyldig är samma i båda lägena (sex miljöer, spelarna).
- Förslag, inte beslut (sagt i samtalet, ännu inte skrivet av ägaren): barnföremål pepparkaka, lykta, band, korg, släde och julstjärna; vuxenföremål järnspett för is, snörstump, glögg med något i, brevöppnare, tung ljusstake och spikad pepparkaksform.
- Öppet: de sex motiven per läge (i barnläge i dag bara misstag och bus), om vuxenläget ska ha ett mordmysterium enligt befintliga beslut om tonen, och att innehållet granskas i #11.

## 2026-12-20 – Förslag: föremålsledtrådar om egenskaper, hårt, mjukt eller kantigt (ägarens idé, grillas)
Idé från ägaren ("kanske"): ledtrådar om föremålet kan beskriva dess **egenskaper**, till exempel att det är **hårt, mjukt eller kantigt**, i stället för att säga vilket föremål det är.
- Varje föremål får då egenskaper i innehållet (till exempel lykta: hård; band: mjukt; brevöppnare: kantig) och egenskapsledtrådar utesluter grupper av föremål utan att peka ut ett.
- Passar målet om en chansning på cirka 10 % efter tredje rundan: egenskaper snävar in men avgör inte.
- Att avgöra: vilka egenskaper som finns (hård/mjuk/kantig, fler?), att varje föremål har tydliga egenskaper så att listan går att härleda, att Validatorn räknar kvarvarande föremål efter egenskapsledtrådar, och hur det samspelar med den fördel att få utesluta saker.
- Fortfarande förslag, inte beslut. Föremålslistorna är också förslag.

## 2026-12-20 – Alla kategorier ska kunna delas in i egenskapsgrupper med flera alternativ (ägarens krav på innehållet)
En egenskapsledtråd (till exempel "hårt", "mjukt", "kantigt") ska **passa in på flera alternativ**, inte peka ut ett enda. Därför måste **allt innehåll i alla fyra kategorierna** (skyldig, föremål, plats, motiv) kunna **delas in i egenskapsgrupper där flera alternativ ingår i varje grupp**.
- Gäller Mystery Creator och Validator: varje alternativ ska ha egenskaper, och varje egenskap ska delas av minst två alternativ i kategorin. Annars pekar ledtråden ut ett alternativ och bryter målet om en chansning på cirka 10 %.
- Exempel (förslag): föremål hårt, mjukt, kantigt; plats inomhus eller utomhus, varmt eller kallt; motiv snällt eller självisk, planerat eller spontant; skyldig egenskaper som alibi (se alibibeslutet).
- Egenskaperna kan överlappa (ett föremål kan vara både hårt och kantigt).
- Öppet: vilka egenskaper som finns per kategori, hur många alternativ som minst får dela en egenskap (förslag: minst två och högst hälften av kategorin), och att Validatorn kontrollerar detta. Egenskapsledtrådarna är fortfarande ett förslag; kravet på innehållets struktur är det som gäller om de används.

## 2026-12-20 – Varje egenskap delar kategorin ungefär på mitten (godkänt av ägaren, avgör öppen punkt i posten ovan)
Varje egenskap ska ha **likheter för hälften** av alternativen i kategorin och **olikheter för den andra hälften**: den delar alltså kategorin **ungefär mitt itu**. Med sex alternativ har en egenskap tre som har den och tre som inte har den.
- Det ersätter mitt förslag "minst två och högst hälften". Nu gäller ungefär hälften.
- Varje alternativ ska få egenskaper så att man kan hitta likheter inom en halva och skillnader mot den andra halvan.
- Varje ledtråd om en egenskap halverar ungefär de kvarvarande alternativen, vilket ger Validatorn ett enkelt sätt att räkna mot målet på cirka 10 %: två till tre egenskapsledtrådar i en kategori snäver in från 6 till cirka 1–2 alternativ, så antalet och tidpunkten för ledtrådarna måste vägas så att målet inte överskrids.
- **Bekräftat av ägaren:** "ungefär hälften" får avvika: med sex alternativ är en delning på 2 mot 4 också okej, inte bara 3 mot 3.
- Öppet: hur många egenskaper per kategori som behövs för att ledtrådarna ska räcka till alla fem rundorna.

## 2026-12-20 – En egenskap delar kategorin 40–60 % (godkänt av ägaren, ersätter "2 mot 4 är också okej")
Gränsen för hur en egenskap får dela en kategori anges i procent i stället för antal: **hälften, mellan 40 och 60 %** av alternativen ska ha egenskapen. Det fungerar för kategorier av olika storlek, till exempel skyldig med upp till 30 spelare.
- Med sex alternativ ger det bara **3 mot 3** (50 %). En delning på 2 mot 4 är 33/67 % och ryms inte, så den bekräftelsen i posten ovan gäller inte längre.
- Med 5 alternativ går 2 mot 3 (40/60 %); med 10 går 4–6 av 10; med 30 går 12–18 av 30.
- Öppet: att bekräfta att sexalternativskategorierna därmed alltid ska delas 3 mot 3 (om 2 mot 4 ändå ska tillåtas måste gränsen vidgas till ungefär 33–67 %).

## 2026-12-20 – Barnlägets motiv: utkast (ägaren valde två nya, listan är inte klar)
Utkast till motiv i barnläget, som ännu inte är fullt bekräftat av ägaren:
- misstag, bus, nyfikenhet, avund, att vilja ha uppmärksamhet, rädsla för att åka dit (att bli påkommen) och att vilja vara först.
- "Att vilja hjälpa fel" stryks, eftersom det överlappar med misstag (ägaren).
- Ägaren sa ja till de två nya, **rädsla för att åka dit** och **att vilja vara först**. Listan blir då **sju** motiv, men beslutet är sex per läge, så ett måste bort eller så ändras antalet.
- Egenskapskravet (40–60 %) gäller även motiv: varje motiv ska få egenskaper (till exempel snällt eller självisk, planerat eller spontant) så att de delar listan på mitten; kontrolleras när listan är klar.
- Öppet: vilket motiv som tas bort för att få sex (förslag: nyfikenhet, som minst liknar ett brott), och vuxenlägets sex motiv.

## 2026-12-20 – Samma motiv i alla mysterier; variationen kommer från slump och spelarnas val (godkänt av ägaren, avgör öppen punkt om samma föremål och motiv)
**Motiven är samma i alla mysterier** (per läge, barn och vuxen). Variationen mellan spelomgångar kommer i stället från två håll:
- **Innehåll som styrs av spelet, med slump:** vilket motiv, föremål, plats och skyldig som blir lösningen, och hur ledtrådarna delas ut.
- **Innehåll som styrs av spelarna själva:** deras val under spelet (till exempel "Would you rather", auktionen, vem som styr charaden, sabotage och gissningar) gör att **olika scenarier utspelar sig**.
- Syftet är att spelet ska kunna spelas många gånger utan att bli likadant varje gång.
- Tolkning att bekräfta: att även föremål och platser är samma fasta uppsättning i alla mysterier (ägaren nämnde motiv), så att det är kombinationen och spelarnas val som skiljer spelomgångarna åt.
- Öppet: vilka spelarval som styr berättelsen och hur, och hur "olika scenarier" ska ritas i Mystery Creator; ersätter inte regeln att lösningen låses vid spelstart och aldrig ändras av spelet.

## 2026-12-20 – Barnlägets sex motiv (godkänt av ägaren, avgör öppen punkt i utkastet)
"Nyfikenhet" tas bort, eftersom den går att räkna som misstag. Barnlägets motiv är därmed **sex**: **misstag, bus, avund, att vilja ha uppmärksamhet, rädsla för att åka dit och att vilja vara först**. De är samma i alla mysterier (beslutet ovan).
- Egenskapskravet (40–60 %, hälften har varje egenskap) kontrolleras när egenskaperna för motiven är definierade.
- Öppet: vuxenlägets sex motiv, och egenskaperna per motiv.

## 2026-12-20 – Motiv byggs utifrån en känsla; vuxenlägets sex motiv (godkänt av ägaren)
Varje motiv byggs utifrån **en känsla** (avund, girighet, rädsla med flera). Det gör dem begripliga och lätta att dela in i egenskaper.
- **Vuxenläget, sex motiv:** avund, girighet, hämnd, rädsla för att bli avslöjad, makt och svartsjuka. Avund är samma motiv som i barnläget (ägaren).
- **Barnläget** står kvar: misstag, bus, avund, att vilja ha uppmärksamhet, rädsla för att åka dit och att vilja vara först.
- Motiven är samma i alla mysterier inom ett läge.
- Risk att åtgärda: avund och svartsjuka ligger nära varandra, så en gissning på det ena kan kännas rätt eller fel. Definiera dem tydligt eller byt ut ett (förslag: byt svartsjuka mot en tydligare känsla, till exempel skam eller stolthet).
- Öppet: egenskaperna per motiv (40–60 %-regeln), och om vuxenläget ska ha ett motiv som är värre än barnlägets.

## 2026-12-20 – En gemensam motivlista för barn och vuxna: sex tydliga känslor utan överlapp (godkänt av ägaren, ersätter separata motivlistor)
Motiven ska **passa både barn och vuxna**, så det blir **en gemensam lista med sex motiv**, och ersätter de separata barn- och vuxenlistorna i posterna ovan (föremålen har fortfarande två versioner).
- **Varje motiv är en tydlig känsla** (en enda), och **motiven får inte överlappa varandra**.
- **Varje känsla ska omfatta mycket**, så att många handlingar kan förklaras med den.
- Följd: "misstag" och "bus" är inte känslor och faller bort som motiv, och rädsla för att åka dit/bli avslöjad är samma sak och ska bli en rädsla. Det avgörs i listan nedan när ägaren valt.
- Utkast, inte beslut: avund, girighet, rädsla, ilska (hämnd), stolthet (att vilja vara först eller bäst) och längtan efter uppmärksamhet (ensamhet). Alla sex är olika grundkänslor, kan tolkas barnvänligt eller mörkare, och delas lätt i egenskaper (till exempel "vill ha något, vill inte förlora något").
- Öppet: slutlig lista, hur barn- och vuxenläget får olika tolkningar av samma känsla, och egenskaperna per känsla (40–60 %).

## 2026-12-20 – Motivlistan: sex känslor som går fel (godkänt av ägaren, avgör utkastet ovan)
Den gemensamma motivlistan för barn och vuxna är: **girighet** (vill ha mer), **hämnd** (vill straffa), **rädsla för att åka dit** (vill gömma något), **avund** (unnar sig det någon annan har), **förtvivlan** (gör något i desperation) och **att vilja ha uppmärksamhet** (vill synas). Det är känslor som ofta ligger bakom att något går fel.
- Ersätter utkastet (avund, girighet, rädsla, ilska, stolthet, uppmärksamhet) och de tidigare separata listorna. Samma lista i alla mysterier och båda lägena; barn- och vuxenläget får olika tolkningar.
- Känd risk: **avund och uppmärksamhet ligger nära varandra** (ägaren sa det själv). Om det inte går att definiera dem tydligt åtskilda byts uppmärksamhet mot **skam** eller **ilska**.
- Öppet: tydliga definitioner som skiljer avund från uppmärksamhet, barn- respektive vuxentolkning av varje känsla, och egenskaper per motiv enligt 40–60 %-regeln.

## 2026-12-20 – Uppmärksamhet byts mot skam i motivlistan (godkänt av ägaren, preciserar posten ovan)
"Att vilja ha uppmärksamhet" byts mot **skam**, eftersom den låg nära avund. Motivlistan är därmed: **girighet, hämnd, rädsla för att åka dit, avund, förtvivlan och skam**. Samma lista i barnläge, vuxenläge och alla mysterier.
- Skam: man gör något för att dölja eller släta över något man skäms för.
- Röstassistenten nämnde ilska som ersättare i samtalet, men ägaren svarade ja på skam i texten, så skam gäller. Vill ägaren hellre ha ilska ändras det.
- Öppet: definitioner som skiljer rädsla för att åka dit från skam (båda handlar om att dölja något), barn- och vuxentolkning, och egenskaper per motiv (40–60 %).

## 2026-12-20 – Ilska ersätter förtvivlan i motivlistan (godkänt av ägaren, preciserar posten ovan)
"Förtvivlan" byts mot **ilska**, eftersom förtvivlan var diffus och liknade både rädsla och skam. Motivlistan är därmed: **girighet, hämnd, rädsla för att åka dit, avund, ilska och skam**. Samma lista i barnläge, vuxenläge och alla mysterier.
- Ilska: man gör något i stundens hetta.
- Risk: **hämnd och ilska** kan ligga nära varandra (båda handlar om att slå tillbaka). Definiera hämnd som något planerat och ilska som något impulsivt.
- Öppet: definitioner som skiljer hämnd från ilska och rädsla för att åka dit från skam, barn- och vuxentolkning, och egenskaper per motiv (40–60 %).

## 2026-12-20 – Misstag ersätter ilska i motivlistan (godkänt av ägaren, preciserar posten ovan)
Ilska tas bort och **misstag** läggs till, så att alla sex motiv är olika. Hämnd behålls (klassiskt brottsmotiv). Motivlistan är därmed: **girighet, hämnd, rädsla för att åka dit, avund, skam och misstag**. Samma lista i barnläge, vuxenläge och alla mysterier.
- Misstag är det enda motivet utan avsikt, vilket gör det tydligt skilt från de andra. Det är inte en känsla, så det avviker medvetet från regeln att varje motiv är en tydlig känsla.
- Rädsla för att åka dit handlar om straffet efteråt; skam handlar om hur man ser på sig själv inför andra (ägaren): de är olika och står kvar båda.
- Tolkning: ägaren svarade "Bra." och "Mm." på förslaget att ta bort ilska. Säg till om det i stället var hämnd som skulle bort.
- Öppet: barn- och vuxentolkning av varje motiv, och egenskaper per motiv enligt 40–60 %-regeln.

## 2026-12-20 – Åtta föremål per läge (godkänt av ägaren, ändrar posten om de fyra kategorierna)
Föremål får gärna vara **åtta** i stället för sex, i varje läge (barn och vuxen, med två versioner enligt tidigare beslut). Åtta är fler än platserna (6), vilket uppfyller att föremål ska vara minst lika många som platserna.
- Förslagen i posten "Föremål och motiv i två versioner" har sex vardera och behöver två till per läge. De är fortfarande förslag.
- Med åtta alternativ ger 40–60 %-regeln bara delningen **4 mot 4** (50 %). 3 mot 5 (37,5/62,5 %) ryms inte. Vill ägaren tillåta 3 mot 5 måste gränsen vidgas till ungefär 37–63 %.
- Platser (6), motiv (6) och skyldig (spelarna) är oförändrade.
- Öppet: de åtta föremålen per läge, och egenskaper som delar åtta föremål 4 mot 4.

## 2026-12-20 – Föremålen är specifika för sitt mysterium (godkänt av ägaren, avgör öppen punkt om samma uppsättning i alla mysterier)
**Föremålen är specifika för varje mysterium**: ett mysterium har sina egna åtta föremål, som passar just dess händelse (till exempel stöld, försvinnande, kidnappning eller mord). Det skiljer dem från motiven, som är samma sex i alla mysterier.
- Det ersätter tolkningen att föremål skulle vara en fast uppsättning i alla mysterier, och gör att barn- och vuxenversionerna av föremål hör till mysteriets händelse och ton.
- Åtta föremål per mysterium (beslutet ovan). Egenskaperna (hårt, mjukt, kantigt med flera) definieras per mysterium så att de delar de åtta ungefär 4 mot 4.
- Mystery Creator och Validator ska därför kontrollera varje mysteriums föremållista och egenskaper. Variationen mellan spelomgångar kommer fortfarande från slump och spelarnas val.
- Öppet: om **platserna** också är specifika för mysteriet eller de sex miljöerna är fasta i alla mysterier (tills vidare fasta, utifrån bilderna), och hur många mysterier som ska finnas.

## 2026-12-20 – Gränsen för delning vidgas till cirka 37–63 % (godkänt av ägaren, ändrar "40–60 %")
Gränsen för hur en egenskap får dela en kategori vidgas **lite grann**, från 40–60 % till ungefär **37–63 %** av alternativen.
- **Åtta föremål:** både 4 mot 4 och **3 mot 5** (37,5/62,5 %) går nu.
- **Sex alternativ (platser och motiv):** fortfarande bara 3 mot 3. 2 mot 4 är 33/67 % och ryms inte.
- Större kategorier (till exempel skyldig med upp till 30): 11–19 av 30.
- Öppet: om sexalternativskategorierna också ska få 2 mot 4 (då måste gränsen vidgas till ungefär 33–67 %).

## 2026-12-20 – Platserna är fasta, men alla används inte i varje mysterium (godkänt av ägaren, avgör öppen punkt)
**Platserna är en fast uppsättning** (de sex miljöerna vi har bilder på, med fler som kan tillkomma senare) som är samma i alla mysterier. **Ett mysterium använder dock inte alla platser**: det väljer ut en del av dem som är möjliga i just det mysteriet.
- Det gör att antalet platser i en gissning kan vara färre än sex i ett enskilt mysterium. Antalet per mysterium är öppet.
- Skillnad mot föremål: föremål är specifika för mysteriet (åtta egna), medan platser och motiv är fasta (motiven alla sex, platserna ett urval).
- Målet på cirka 10 % träffchans efter tredje rundan räknas på det antal platser mysteriet faktiskt använder. Validatorn kontrollerar det.
- Öppet: hur många platser ett mysterium använder (förslag: minst fyra), hur urvalet görs (slump eller författat), och att delningsgränsen (cirka 37–63 %) gäller det urvalets storlek. Ägaren svarade "ja" men det är oklart om det gällde 2 mot 4 för sexalternativskategorier; tills det bekräftas gäller bara 3 mot 3 för sex alternativ.

## 2026-12-20 – Delningsgränsen vidgas till cirka 33–67 % (godkänt av ägaren, ändrar "37–63 %")
Gränsen för hur en egenskap får dela en kategori vidgas till ungefär **33–67 %** av alternativen.
- **Sex alternativ (motiv, och platser om sex används):** både 3 mot 3 och **2 mot 4** går nu.
- **Åtta föremål:** 3 mot 5 och 4 mot 4 går; 2 mot 6 (25/75 %) ryms inte.
- **Tio platser:** 4 mot 6 och 5 mot 5 går; 3 mot 7 (30/70 %) ryms inte.
- Öppet: antalet platser per mysterium. Ägaren sa "10 stycken", men om det är tio i uppsättningen eller tio som varje mysterium använder är inte bekräftat (se frågan om platser ovan).

## 2026-12-20 – Ett spel på varje plats, ledtrådar i anslutning till spelet (godkänt av ägaren; kräver att tidigare rundbeslut ses över)
Eftersom det finns **10 platser** blir det **10 spelomgångar** före finalen, där man gissar. **På varje plats sker ett spel**, och **ledtrådar kommer i anslutning till spelet**, alltså före eller efter men **inte under** spelet.
- Ett minispel per plats, tio totalt. "Första spelomgången" (där auktionen hålls efteråt) är då spelet på första platsen.
- Ledtrådar delas ut runt varje spel, aldrig mitt i det, så att spelet inte avbryts.
- Krockar som måste lösas innan bygge (inte avgjorda): (1) tidigare beslut om **fem huvudrundor** och att finalen kommer efter femte; (2) att **den första gissningen låses upp efter tredje huvudrundan**; (3) att **platserna är ett urval** (alla tio används nu); (4) målet på cirka 10 % träffchans, som räknades efter tredje rundan; (5) att pott och tomtepengar delas ut per minispel, vilket nu sker tio gånger; (6) hur lång spelkvällen blir.
- Öppet: om de tio spelomgångarna ersätter de fem huvudrundorna (en huvudrunda per plats), vilken omgång den tidiga gissningen låses upp efter (förslag: efter sjätte, så att proportionen är densamma som efter tredje av fem), och i vilken ordning platserna besöks (fast eller slump).

## 2026-12-20 – Ledtrådarna ska göra det möjligt att utesluta saker (godkänt av ägaren, preciserar posten ovan)
Ledtrådarna som kommer i anslutning till varje spel ska göra det möjligt att **utesluta saker** ur kategorierna (skyldig, föremål, plats, motiv), inte peka ut svaret direkt.
- Det passar egenskapsledtrådarna (en egenskap delar en kategori 33–67 % och utesluter den ena delen) och alibina för skyldig.
- Med tio spelomgångar kan utestängningen fördelas så att antalet återstående kombinationer sjunker stegvis; Validatorn räknar kvarvarande kombinationer efter varje omgång och kontrollerar målet på cirka 10 % för den tidiga gissningen.
- Öppet: hur många ledtrådar per spelomgång, vilken kategori varje omgång utesluter ur, och att alla fyra kategorier hinner snävas in före finalen.

## 2026-12-20 – Tio minispel, ett per plats; ett minispel är en spelrunda (godkänt av ägaren, avgör öppen punkt i posten ovan)
Det blir **10 minispel**, ett per plats. **Ett minispel är en spelrunda**, även om minispelet självt har många turer eller omgångar inuti (till exempel Julcharader, som har flera turer). De tio spelomgångarna före finalen är alltså de tio minispelen.
- Tolkning, att bekräfta: de tio spelrundorna **ersätter de fem huvudrundorna**, så att en huvudrunda är ett minispel på en plats med ledtrådar i anslutning till det (ägaren svarade "precis").
- Detta ersätter tidigare beslut om fem huvudrundor och att finalen kommer efter den femte. De beslut som refererar till "tredje huvudrundan" (till exempel att den första gissningen låses upp) och "femte rundan" (till exempel att exakt en lösning ska återstå) måste räknas om till tio rundor.
- Förslag, inte beslut: första gissningen låses upp efter sjätte minispelet (samma proportion som tredje av fem), och exakt en lösning återstår efter det tionde.
- Öppet: att tio olika minispel finns (i dag finns bara några få, se `docs/specs/MINIGAMES_SPEC.md`), i vilken ordning platserna och spelen kommer, och hur lång spelkvällen blir med tio minispel.

## 2026-12-20 – Tio minispel ersätter de fem huvudrundorna; gissning efter sjätte (godkänt av ägaren, bekräftar posten "Tio minispel, ett per plats")
Ägaren svarade "ja, ja på alla" och bekräftade därmed:
- De **tio minispelen ersätter de fem huvudrundorna**. Finalen kommer efter det tionde.
- **Första gissningen låses upp efter sjätte minispelet** (samma proportion som tredje av fem).
- **Exakt en lösning ska återstå efter det tionde minispelet.**
- Besluten som nämner tredje och femte huvudrundan gäller nu sjätte och tionde minispelet. Målet på cirka 10 % träffchans räknas efter sjätte.
- Öppet: att tio olika minispel finns (i dag bara några få), i vilken ordning platserna och spelen kommer (fast eller slump), hur lång kvällen blir, och att kod och spec som utgår från fem rundor (`server/src/story-blocks.ts` har ledtrådsrundor 1–5, `web/src/scenes.ts` har fem miljöer) ska ändras i eget ärende med TDD.

## 2026-12-20 – Första minispelet är Would you rather (godkänt av ägaren, preciserar posterna om Would you rather och auktionen)
Det **första av de tio minispelen är "Would you rather"**, på första platsen. Det ersätter tidigare formulering att det spelas "före spelet" eller "i början".
- Auktionen på fördelar hålls efter första minispelet, alltså **efter "Would you rather"**.
- Tomtepengar från "Would you rather" kommer från rätta gissningar per fråga (beslutet om tomtepengar för rätt gissning). Det är därmed det **tidiga spelet som ger de snabba pengarna** som auktionen kräver.
- Svaren används fortfarande till lagblandning och rollfördelning (besluten ovan), vilket nu sker redan efter första minispelet och gäller de nio följande.
- Öppet: att pengarna från "Would you rather" räcker till auktionen. Beloppet per rätt gissning är inte bestämt, och med gissning på bara en slumpad nisse per fråga och till exempel åtta frågor blir summan liten om beloppet är lågt. Antalet frågor i testet är inte heller bestämt. Beloppet och antalet frågor måste väljas så att en typisk spelare har råd att bjuda.

## 2026-12-20 – Would you rather: 50 tomtepengar till båda vid rätt gissning (godkänt av ägaren, avgör beloppet och ersätter "bara den som gissade")
Vid en rätt gissning får **både den som gissade rätt och den som blev rätt gissad** tomtepengar. Beloppet är **50 tomtepengar** (ägaren valde alternativ D).
- **Bekräftat av ägaren:** 50 gäller **var och en av de två** (100 totalt per träff). Det ska medvetet bli **mycket pengar i första spelomgången**, så att det räcker till auktionen.
- Det ersätter det obekräftade att bara den som gissade rätt får tomtepengar, och svarar på frågan om den som blev rätt gissad också får något.
- Följd: med sex frågor kan en spelare få upp till 300 som gissare och 300 som gissad, alltså högst 600 från ett enda minispel. Det är mycket mot en pott på 50 per spelare i andra minispel, men det är avsiktligt (ägaren). Antalet frågor är inte bestämt och kan sänkas för att hålla summorna rimliga.
- Öppet: antalet frågor, om beloppet ska vara lägre (till exempel 20) om det ska delas ut till båda, och att den som får höga summor fortfarande har något att spela för i de nio följande minispelen.

## 2026-12-20 – Would you rather har åtta frågor (godkänt av ägaren, avgör antalet frågor)
"Would you rather" har **åtta frågor**, med fyra svarsalternativ per fråga. Rätt gissning ger 50 tomtepengar till båda (beslutet ovan).
- Full pott: 400 som gissare och 400 som gissad, alltså högst 800 per spelare från första minispelet. Det är avsiktligt mycket pengar inför auktionen.
- Åtta frågor ger underlag för lagblandning och rollfördelning (svaren används i de nio följande minispelen).
- Öppet: att frågorna är skrivna (åtta frågor med fyra alternativ vardera), om frågorna är samma i alla mysterier, och hur lång första spelet blir (förslag: cirka 10–15 minuter).

## 2026-12-20 – Platsernas ordning slumpas; första platsen är fast (godkänt av ägaren, avgör ordningen)
Ordningen på de tio platserna och minispelen **slumpas i varje spel**. **Första platsen är fast** och har "Would you rather". Platserna efter den slumpas.
- Det ger variation mellan spelomgångar utöver lösning, ledtrådar och spelarnas val.
- Kravet på rättvis ledtrådsprogression kvarstår: Validatorn ska kontrollera att ledtrådarna efter slumpad ordning fortfarande leder till exakt en lösning efter tionde minispelet, och att målet på cirka 10 % träffchans gäller efter sjätte, oavsett ordning.
- Ledtrådar hör till platsen och spelet, så ordningen avgör när varje ledtråd kommer. Kontrollera att ingen ordning gör lösningen tydlig före sjätte minispelet.
- Öppet: hur ledtrådar fördelas på platser så att varje slumpad ordning är rättvis (förslag: varje plats har en ledtrådsuppsättning, och Validatorn kontrollerar de tio platsernas alla möjliga ordningar eller ett stickprov), och att tio olika minispel finns att para ihop med platserna (slumpas också, eller fast per plats).

## 2026-12-20 – Minispelen slumpas till platserna (godkänt av ägaren, avgör parningen av spel och plats)
Minispelen **slumpas till platserna** (efter "Would you rather" på första platsen). Samma plats kan alltså få olika minispel i olika spel. Detta stämmer med ägarens önskan om fler olika spelomgångar som slumpas fram.
- Minispelen får inte vara knutna till en plats i berättelsen; de måste fungera på vilken plats som helst (bakgrunden byts, regler och poäng är desamma).
- Öppet: om samma minispel får förekomma flera gånger i ett spel eller om de nio följande ska vara olika (förslag: olika), hur många olika minispel som behöver finnas (minst nio vid olika spel, i dag några få), och om vissa minispel utesluts på vissa platser (till exempel ett glidspel utan is).

## 2026-12-20 – Alla tio minispel är olika (godkänt av ägaren, avgör upprepning)
Samma minispel förekommer **högst en gång** i ett spel: "Would you rather" på första platsen och **nio olika minispel** på de övriga nio, slumpade till platserna.
- Det krävs därmed minst **tio olika minispel** totalt (Would you rather plus minst nio andra). I dag finns bara några få (se `docs/specs/MINIGAMES_SPEC.md`), så resten behöver idéer och ärenden. Fler än nio går också, och då slumpas nio ur dem.
- Öppet: vilka minispel det blir (förslag: samla idéer i ett eget ärende och grilla dem ett i taget), och vilka som passar ihop med alla platser.

## 2026-12-20 – Skilj på plats och spel; 50 tomtepengar gäller i båda riktningarna (godkänt av ägaren, preciserar posterna ovan)
- **Plats** är var man är (en av de tio platserna, till exempel skogsstigen). **Spel (minispel)** är det man spelar där. **Man spelar ett spel på varje plats.** Platsen och spelet hålls isär: platsens ordning och spelets val slumpas var för sig (beslut ovan), och ledtrådarna hör till platsen och spelet i anslutning till varandra.
- **Would you rather, 50 tomtepengar:** beloppet delas ut **oavsett åt vilket håll träffen går**: både när någon annan satte dig i rätt ruta, och när du gissade någon annan i rätt ruta. Båda parter får 50 var (stämmer med beslutet ovan).
- Glossariet: **Minispel** beskrivs som "avgränsad utmaning inom en huvudrunda", men huvudrundorna ersätts av tio minispel, ett per plats. Glossariet bör uppdateras i samma ärende som koden.

## 2026-12-20 – Fingerstyrning utan reglage (ägarens krav, sagt i samtalet)
All styrning som går att göra med fingrar på skärmen ska göras med gester direkt på skärmen, inte med reglage: zooma, flytta, vrida och placera (dra och släppa). Exempel från ägaren: bilden/fotot i starten, där spelaren flyttar, zoomar och vrider med fingrarna. Gester får inte vara enda sättet; ett tillgängligt alternativ ska finnas (stämmer med kraven i `docs/design/DESIGN_SYSTEM.md`).
- Tillhör designspecen och ska föras in i `docs/design/DESIGN_SYSTEM.md` i eget ärende.
- Öppet: exakta gester per vy och alternativet för den som inte kan dra.

## 2026-12-20 – Skärmen hålls vaken från QR-inloggningen (ägarens förtydligande, preciserar beslutet 2026-12-19 "Ingen skärm får slockna under spel")
Skärmen på en mobil ska hållas vaken **från att spelaren har anslutit med QR-koden** och under hela spelet, inte först när spelet startar. Skärmen får alltså inte slockna i lobbyn och väntan före start.
- Lösningen per enhet är oförändrad: Screen Wake Lock, därefter dold ljudlös video som reserv, därefter en uppmaning att stänga av automatiskt skärmlås (beslutet 2026-12-19).
- Detta ändrar tidpunkten i förslaget 2026-12-18, där skärmlåset begärdes "när spelet har startat". Det begärs nu vid anslutning, begärs igen när sidan blir synlig, och släpps när spelet är slut eller spelaren har lämnat.
- Gäller TV:n på samma sätt: den ska inte slockna i lobbyn.
- Koden är inte ändrad. Ändringen görs i eget ärende med TDD.

## 2026-12-20 – Would you rather: vad svaren ska användas till (ägarens förtydligande, preciserar posterna om roller, lag och fördelar)
Ägaren förklarade vad meningen "svaren ska både spelas och utmanas utifrån vad de har svarat" betyder. Svaren i Would you rather används till tre saker:
1. **Skydd:** ingen ska få göra något hen absolut inte vill. Exemplet är att uppträda för andra, alltså allt som handlar om att stå i centrum offentligt när man inte tycker om det. Det stämmer med beslutet att svaren styr rollerna före slumpen ("Would you rather styr rollerna före slumpen").
2. **Underlag för att köpa fördelen att styra:** svaren avgör också om någon vill köpa fördelen att bestämma vem som ska göra vad, eftersom man utifrån svaren ser vem som skulle ogilla en uppgift (auktionsbesluten).
3. **Laguppsättning:** svaren behövs för att lagen ska bli en bra laguppsättning, med olikheter (beslutet om lagblandning).
- Ändrar inga tidigare beslut. Det köpta styrandet gäller som förut: den som pekas ut genom ett köp måste göra charaden om hen inte köper sig fri för 200 % (beslutet "Den utpekade kan köpa sig fri").
- Skillnaden mellan skydd och köp är en möjlig konflikt: skyddet säger "absolut inte vill", köpet kan tvinga fram just det. Det avgjordes tidigare till köpets fördel (ett medvetet, köpt undantag) men är inte bekräftat för det som ägaren nu kallar "absolut inte vill".
- Öppet: om skyddet ska gälla även mot köpt styrning för det man absolut inte vill (till exempel att uppträda), eller bara mot slumpen och testet.

## 2026-12-20 – Fördel: passa uppgiften vidare till någon annan (ägaren, preciserar fördelarna i auktionsposterna)
Ägaren: en fördel ska också kunna vara att **passa en uppgift vidare till någon annan**, om man får en uppgift man inte tycker om att göra. Ägaren bekräftade med "Och så är det" när detta sammanfattades som ett tredje sätt, utöver att styra vem som gör vad och att slippa en utmaning.
- Hänger ihop med skyddet i posten ovan ("vad svaren ska användas till") och med friköpet (200 %).
- Öppet: vem uppgiften passas till (köparen väljer, eller testet och sedan slumpen), vad det kostar, om det är samma sak som friköpet eller en egen fördel i auktionen, och om den som tar emot uppgiften kan avstå.
- **Avgjort 2026-12-20:** se posten "Beslut: den utpekade kan pekas ut och passa vidare" nedan.

## 2026-12-20 – Förslag, inte beslut: hemliga konstiga uppdrag via samtal, med rapportering (ägarens idé, grillas)
Idé från ägaren, sagd i samtalet och tydliggjord efter en avbruten mening: under spelets gång kan en spelare **få ett samtal med ett konstigt uppdrag** att utföra. Medspelare ska **märka** om någon gör något konstigt och kan **notera och rapportera** det.
- **Lyckas man utan att bli rapporterad** innan nästa spelomgång (minispel) börjar, får man **en stor summa pengar**.
- **Rapporterar någon först och förhindrar** att uppdraget lyckas, får den som **först rapporterar** hela summan.
- Det ligger nära befintliga beslut: bybosamtal som kan vara sanna eller falska och som endast ringer den avsedda mobilen, det köpta utgående samtalet som en chansning, diskreta ledtrådar på mobil och att tomtepengar tjänas genom prestation och samarbete (inte personlighetsbeteende). Idén ger också ett sätt att tjäna tomtepengar och att spana på varandra, vilket passar detektivkänslan.
- Att avgöra innan beslut: vad ett "konstigt" uppdrag är och vem som skapar dem (färdiga, kurerade listor per jargong, barnvänliga och inga som utsätter någon för obehag, i linje med skyddet i posten "vad svaren ska användas till"); hur uppdraget når spelaren privat och hur många som får ett; hur man rapporterar och vad som händer vid fel rapport (förslag: kostar något eller ger ingenting, annars blir det ett sätt att spamma); om flera kan få samma uppdrag; hur summan sätts så att den inte rubbar vem som vinner; vad som räknas som "kommer undan" och när "nästa spelomgång börjar"; om uppdraget får störa pågående minispel (nej enligt tidigare beslut att sabotage och effekter inte påverkar bevis eller lösning, och ett uppdrag får aldrig vara en ledtråd eller påverka mysteriet); vad som gäller med få spelare; och hur det passar med att man inte får visa sin skärm och att privat data bara går till rätt spelare.
- Öppet: hela mekaniken. Inget är beslutat och ingen kod ska byggas.

## 2026-12-20 – Förslag, tillägg: man kan passa det konstiga uppdraget vidare, men då kan man inte rapportera (ägarens idé, tillhör förslaget om konstiga uppdrag)
Ägaren: fördelen att **passa en uppgift vidare** (posten "Fördel: passa uppgiften vidare") kan också användas på ett konstigt uppdrag från ett samtal: man styr det vidare till någon annan. **Men då kan man inte rapportera.**
- Tolkning, **inte bekräftad**: den som passar vidare kan inte rapportera uppdraget (varken sig själv eller den som tar över), så man kan inte både skjuta över det och sedan fånga mottagaren för att få summan.
- Att avgöra: om "kan inte rapportera" gäller bara det uppdraget eller resten av omgången, om mottagaren får veta att uppdraget passats vidare och av vem, om mottagaren kan avstå, om summan följer med mottagaren, och vad det kostar. Samma öppna frågor som för fördelen att passa vidare.
- Fortfarande förslag. Hör till ärende #155.

## 2026-12-20 – Beslut: den utpekade kan pekas ut och passa vidare, om hen har fördelen att passa vidare (ägaren)
Ägarens svar på frågan om den som absolut inte vill uppträda: **man ska kunna pekas ut och passa vidare, om man har en sådan fördel att passa vidare.** Hen går alltså inte fri från utpekande, men kan använda fördelen att passa vidare.
- Gäller **både i spelomgången** (minispelet, till exempel charaden) **och för uppdrag som kommer** (de konstiga uppdragen via samtal).
- Uppdragen kommer **via telefon**, från bybor (samtal på mobilen, enligt beslutet om bybosamtal).
- Det avgör den tidigare öppna frågan i posterna "vad svaren ska användas till" och "Fördel: passa uppgiften vidare": skyddet mot det man absolut inte vill gäller **inte** som ett förbud mot att peka ut. Utan fördelen att passa vidare gäller att den utpekade måste göra det (eller köpa sig fri, 200 %).
- Fortfarande öppet: vem uppgiften passas till, vad det kostar, om mottagaren kan avstå, och om man kan äga fördelen från start eller måste köpa den.
- Det konstiga uppdraget är fortfarande förslag (#155); detta beslut gäller bara att passa vidare får ske både i spelomgången och för uppdragen.

## 2026-12-20 – Förslag, tillägg: ett samtal i början av varje ny miljö, olika information till alla (ägarens idé, tillhör förslaget om konstiga uppdrag)
Ägaren förklarade vad "via telefon från bybor" betyder: **i början av varje ny miljö kommer ett samtal** till spelarna, och **alla får olika information**.
- **Några får uppdrag:** att göra något **utan att det märks** (de konstiga uppdragen).
- **Några får rykten** där man **inte vet om de är sanna eller inte** (stämmer med beslutet att bybosamtal kan vara sanna eller falska).
- Resten av posterna gäller: uppdraget kan rapporteras, den som passar vidare kan inte rapportera (se tidigare tillägg).
- Tolkning, **inte bekräftad**: "miljö" betyder den plats eller det minispel som byts (tio platser). Då kommer samtalen en gång per plats.
- Att avgöra: vad "miljö" exakt är, hur många som får uppdrag respektive rykte, om alla alltid får något, om olika spelare kan få motstridiga rykten, och att samtalen aldrig är en ledtråd eller påverkar mysteriets sanning.
- Fortfarande förslag. Hör till ärende #155.

## 2026-12-20 – Förslag, tillägg: samtalet är privat på den egna mobilen, med uppläsning i örat (ägarens idé, tillhör förslaget om konstiga uppdrag)
Ägaren: bara spelaren själv vet vad samtalet innehåller. Det står i **den egna telefonen**, med möjlighet till **uppläsning i örat** som i ett telefonsamtal, **precis som rösten vid charader**.
- Gäller både uppdrag och rykten. Ingen annan ser eller hör innehållet; det följer beslutet att privat data bara går till rätt spelare och att man inte visar sin skärm.
- Att avgöra: hur det samordnas med uppläsningen vid charader (samma röst och samma sätt att lyssna), text som alternativ för den som inte vill eller kan lyssna (tillgänglighet), och att uppläsning inte hörs av andra i rummet (hörlur, lågt ljud).
- Tolkningen av "miljö" (ett samtal per plats) är fortfarande obekräftad.
- Fortfarande förslag. Hör till ärende #155.

## 2026-12-20 – Förslag, tillägg: samtal och ledtrådar delas ut jämnt, med poäng för värdet (ägarens idé, tillhör förslaget om konstiga uppdrag)
Ägaren: samtalen och ledtrådarna **måste delas ut jämnt (rättvist) mellan spelarna**.
- **Bedöm hur bra en ledtråd är** och sätt ett **poängvärde** på den.
- **Fördela ledtrådar och samtal** så att alla spelare i slutändan får **lika många poäng** av motsvarande slag.
- Tolkning, **inte bekräftad**: poängen är ett internt värde för att jämna ut, inte tomtepengar eller en synlig poäng för spelaren. Rykten, uppdrag och riktiga ledtrådar kan vägas var för sig.
- Att avgöra: vem eller vad som sätter poängen (mysteriets skapare och validatorn, eller en regel i motorn), vad ett poängvärde mäter (hur mycket ledtråden avslöjar), hur det jämnas ut när spelarantalet eller antalet ledtrådar inte går jämnt upp (2–30 spelare), om falska rykten ska ha poäng, hur det hänger ihop med beslutet att alla ska kunna lösa mysteriet och att ingen lösning eller hemlighet exponeras, och att jämn fördelning inte avslöjar något om sanningen.
- Fortfarande förslag. Hör till ärende #155 (och rör mysteriets ledtrådar i `MYSTERY_VALIDATOR_SPEC.md`).

## 2026-12-20 – Bekräftat av ägaren: ledtrådspoängen är ett internt värde som spelarna aldrig ser
Ägaren bekräftade tolkningen i posten "samtal och ledtrådar delas ut jämnt": poängen är **bara internt**, **spelarna ser den aldrig**. Syftet är att spelarna får **liknande förutsättningar att lista ut sanningen i mysteriet**.
- Det är alltså inte tomtepengar och inte en synlig poäng.
- Ersätter "inte bekräftad" i den tolkningen. Själva mekaniken (vem som sätter poängen, utjämning vid 2–30 spelare, poäng för falska rykten) är fortfarande öppen och hör till förslaget i #155.

## 2026-12-20 – Misstankar i spelboken, inspirerat av Lovable-prototypen (ägaren, #12)
- Ägaren valde att ta in Lovable-designen där den förbättrar produkten, och att börja med fliken Misstankar i spelboken (#12).
- Spelboken får flikarna Anteckningar och Misstankar. Under Misstankar visas varje nisse med porträtt och namn.
- **Fem misstankegrader (1–5) och graden 0** (ägaren). **Alla nissar börjar på grad 3** (ägaren, ersätter ”omarkerad”; det ändrar neutral startnivå i beslutet 2026-12-16 till grad 3). 0 betyder fri från misstanke och nissan blir grå.
- **Sortering** (ägaren): listan uppdateras löpande med högst grad överst och alfabetiskt inom samma grad. Fria (0) hamnar alltså sist.
- Tryckknappar i stället för dra-och-släpp tills ägaren väljer annat (förslag).
- Bedömningen sparas bara i telefonen (per rum), skickas aldrig till servern, och rensas när spelaren lämnar spelet. Ett e2e-test kontrollerar att inget skickas.
- Inte med än: sammanvägd misstankemätare, karta och relationer (layout och synlighet är fortfarande öppna beslut). Lovable-prototypens kartflik och relationstyper används bara som referens.
## 2026-12-20 – Would you rather: första bygget är frågeflödet, med Lovables utseende (ägaren valde "bara frågeflödet", #158)
- **Med:** åtta frågor, fyra svarsrutor (▲ ● ■ ◆), alla placerar sig själva hemligt och gissar var sin slumpade, unika nissekompis står, TV:n avslöjar var alla stod och vilka gissningar som träffade, sedan nästa fråga. Efter åttonde frågan börjar första rundan. Utseendet är hämtat från Lovable-prototypen (fyra symbolrutor på TV:n, 2×2-rutor på mobilen, hela nissar i rutorna vid avslöjandet, träffar som par med 🔍 ✓).
- **Inte med än:** tomtepengar (50 till båda), köp av nackdelar, att svaren styr roller och lag, frågornas slutliga innehåll och få spelare (färre än 4). De följer av besluten ovan och byggs i egna steg.
- **Mitt val, ej sagt av ägaren:** flödet ligger efter introt och före första rundan, och spelfasen heter fortfarande Introduktion medan frågorna spelas. TV:n har en knapp som hoppar över hela Would you rather (med bekräftelse). Texterna till de åtta frågorna är tillfälliga. Pausa fungerar som vanligt. En frånkopplad nisse stoppar inte avslöjandet.
- **Ändrade tester:** introt leder nu till Would you rather i stället för direkt till första rundan. Befintliga tester som startar första rundan hoppar över Would you rather (hjälpare `skipIntro` i e2e och `host skip` i enhetstester). Inga tester försvagades.
- Lovables prototyp har andra summor (startsaldo 0 mot beslutade 150) och visar inte gissningen på mobilen; de delarna följer besluten, inte prototypen.
- **Ägaren (2026-12-20, ändrar mitt val ovan):** man går inte vidare förrän alla är klara. Efter avslöjandet måste alla anslutna trycka på "Nästa fråga". En frånkopplad spelare stoppar inte de andra.
- **Ägaren (2026-12-20):** spelarpanelen uppe på TV:n visar vem som har svarat och vem man väntar på (✓ eller ⌛), före avslöjandet. Efter avslöjandet visar den vem som är klar för nästa fråga. Aldrig vad någon valde.
- **Ägaren (2026-12-20):** frågorna ska bygga på Big Five. Det är inte byggt: de åtta texterna är tillfälliga, och hur frågorna kopplas till Big Five (vilka drag, hur svaren tolkas) ska grillas först.
- **Ägaren (2026-12-20):** Would you rather kan spelas från 2 spelare. Det är vad motorn redan gör. "Upp till 30" sades på ett röstsamtal och bekräftas; spelstart tillåter fortfarande bara 2–4 spelare (MVP), så taket ändras inte nu. Logiken för frågorna fungerar för vilket antal som helst, men TV:ns spelarpanel och rutorna är inte provade med fler än 4.

## 2026-12-20 – Beslutslogg: hur Would you rather och frågorna byggs (ägaren, samlat av Claude)
**Bekräftat av ägaren i samtalen i dag:**
- **Antal:** det ska vara **8 frågor**, utformade för att ge **så bred personlighetsprofil som möjligt** på de åtta. (Avgör "8 eller 16": det blir 8.)
- **Plats i spelet:** alla Would you rather-frågor kommer **före första minispelet**. Frågorna som kommer efter det är inte Would you rather på samma sätt.
- **Senare platser:** får en annan frågetyp om misstankar, där man placerar ut en spelare som har med misstankar att göra, ungefär som i Förrädarna. Inte byggt; måste grillas först.
- **Alla måste vara klara** innan nästa fråga. En frånkopplad spelare stoppar inte de andra.
- **Spelarpanelen på TV:n** visar vem som svarat och vem man väntar på (✓ eller ⌛), aldrig vad någon valde.
- **Från 2 spelare** (motorn gör redan detta).
- **Misstankar:** grad 0–5, 0 = fri (grå), alla börjar på 3, högst överst och alfabetiskt inom graden.
- **Lovable:** ta bara in det som är bättre UX och som bekräftar det vi redan planerat. Inget som inte är beslutat hos oss.
- **Big Five** är grunden för frågorna.
- Ansiktsmålningen som nämndes under samtalet hör inte till spelet.

**Bekräftat av ägaren (röstsamtal, kan vara felhört):**
- **Frågorna ska kunna läsas och förstås av barn.**
- **Uppläsning:** barnen ska kunna lyssna på frågan och svarsalternativen **så många gånger de behöver**.
- **Fyra varianter per frågetyp, slumpade:** varje frågetyp behövs för att ta reda på en viss sak, men det finns fyra formuleringar av frågan för att ta reda på just den saken, och en slumpas fram.
- **Ett telefonsamtal per plats:** alla spelare får ett samtal samtidigt och pratar med varandra eller med någon i telefonen. Efter samtalet får man en stund att utbyta information med varandra, sedan går man vidare. Mellan spelrundorna kommer också information.
- Ägarens första beskrivning att varje plats skulle ha åtta Would you rather ändrades av henne senare: de personlighetsfrågorna kommer bara före första minispelet (se ovan).

**Fortfarande öppet:**
- **"Upp till 30" spelare:** spelstart tillåter fortfarande 2–4 (MVP), taket ändras inte nu.
- **Barnens ålder** (målgrupp för läsbarhet och uppläsning).
- Hur svaren tolkas till Big Five och hur de sedan används (lagblandning, roller, skydd för den som uppträder). Förslaget ligger i frågebanken ovan, inte beslutat.
- De nuvarande åtta frågetexterna i koden är tillfälliga.

## 2026-12-20 – Fem svarsrutor, poäng och uppläsning av alternativen (ägaren, röstsamtal, #158)
- **Fem svarsrutor** i stället för fyra, en per Big Five-drag (Öppenhet, Plikttrogenhet, Extraversion, Vänlighet, Lugn). Ersätter beslutet om fyra rutor ovan. Byggt: fem symbolrutor (▲ ● ■ ◆ ★) på TV och mobil, och val och gissning går 0–4.
- **Svaren ger poäng** så att man kan bygga bra lag och mäta det. Byggt i motorn: varje val ger ett poäng åt rutans drag, summerat över de åtta frågorna (0–8 per drag, åtta poäng totalt per spelare). Poängen sparas internt (`traits`) och syns aldrig i vyn. **Inte byggt och inte bekräftat:** hur poängen används till lagbygge (förslag: blanda efter skillnad), roller eller skydd för den som uppträder.
- **Uppläsning av alternativen** (ny regel): en knapp spelar upp **alla alternativ** högt, och **texten lyser på det alternativ som läses upp just nu**. Gäller även frågan, som barn ska kunna lyssna på hur många gånger de vill (se ovan). **Inte byggt än.** Kvar att avgöra: inspelade klipp (förslaget räknar 240 korta) eller talsyntes, och om knappen finns på TV, mobil eller båda.
- Frågetexterna i koden är fortfarande tillfälliga, nu med fem svar var. Kopplingen till de riktiga Big Five-frågorna (docs/specs/WYR_QUESTION_BANK_DRAFT.md) är inte gjord.
- **Blandade rutor på telefonen** (ägaren): vilket alternativ som hamnar i vilken ruta slumpas på varje telefon och fråga. Symbolen följer alternativet, så att telefonen går att matcha mot TV:n, som visar alternativen i fast ordning. Byggt. Val och gissning skickas som alternativets nummer, inte rutans.
- **Layout på telefonen** (ägaren, röstsamtal): rutnät med två kolumner, de fem svaren i rader om 2, 2 och 1, och **en sjätte ruta som är tom**, där man ska placera ut nissarna på spelplanen. Byggt: fem svar och en tom, reserverad ruta. **Inte byggt:** att placera ut nissar i rutan eller dra och släppa. Hur det ska fungera (dra nissen från sjätte rutan till ett svar?) och om det ersätter tryckknapparna måste grillas först; tidigare beslut om Misstankar säger tryckknappar tills ägaren väljer annat.
- **Uppläsningsordning** (ägaren): alltid från vänster till höger och sedan neråt, i den ordning rutorna visas, oavsett blandningen. Inte byggt. Röst och enhet är öppet.
- **Specifikation:** besluten ovan, vad som är byggt och vad som är öppet är samlade i `docs/specs/WYR_SPEC.md`, med förslag på ärenden att bryta ut. Inga ärenden är skapade än.
- **Svarens längd** (ägaren, röstsamtal): barn som inte kan läsa har rösten, så taket på sju ord per svar gäller inte strikt. Ungefär **en mening** per svar, hellre roligare än kortare. Ersätter sjuordsgränsen i frågebanksförslaget.
- **Uppläsning och blandade rutor** (ägarens invändning, röstsamtal): eftersom rutorna slumpas per telefon går det inte att läsa upp alternativen gemensamt från TV:n i en ordning. **Förslag, ej bekräftat:** uppläsningen sker på varje telefon, i telefonens egen ordning (vänster till höger, neråt). Hör ihop med den befintliga uppläsningsknappen för uppdrag.
- **Uppläsning: inspelade klipp, per telefon** (ägaren, röstsamtal, svarar på förslaget ovan; transkriptionen var otydlig i början): uppläsningen görs av **korta inspelade röstklipp, ett per fråga och ett per svarsalternativ**, som spelas upp på telefonen **i den ordning alternativen visas där**. Ersätter "förslag, ej bekräftat" och valet klipp eller talsyntes. Öppet: vems röst, hur klippen spelas in och lagras, och att varje fråga har fyra varianter (alltså fler klipp). Inte byggt.
- **Frågebanken är 32 frågor** (ägaren, röstsamtal): åtta frågetyper med fyra varianter var, och **en variant per grupp dras per spel**, alltså åtta frågor. Ersätter förslagets 10 grupper och 40 frågor. Dragningen är inte byggd (koden har åtta fasta frågor).
- **Symbol som passar varje svar** (ägaren, röstsamtal): alla svarsalternativ ska ha en symbol som passar texten, som bildstöd så att det blir lättare för barn. Enligt designspecen gissas inte symboler: de **väljs i designarbetet** och är inte valda. Dagens former (▲ ● ■ ◆ ★) är tillfälliga platshållare. Inte byggt.
- **Symbolen är en genererad bild, inte en emoji** (ägaren, röstsamtal): bildstödet till varje svar är en riktig bild som genereras och läggs in i spelet. Det är en bildfil per svar (160 för 32 frågor med fem svar). Hur bilderna genereras, stil och var de lagras (repot är offentligt) är öppet och hör till designarbetet. Inte byggt.

## 2026-12-20 – Svarsbilderna får AI-genereras i förväg, aldrig under spelet (ägaren, röstsamtal)
- Bilderna som bildstöd till svarsalternativen i Would you rather (160 stycken för 32 frågor med fem svar) **får göras i förväg med en AI-bildtjänst** och läggs sedan in i spelet som vanliga bildfiler.
- **Ingen AI-bildgenerering under själva spelet**, i linje med beslutet 2026-12-16 om nissebilder utan AI i spelläget.
- Ett ärende utreder vilka bilder som behövs och hur de görs smidigast och snabbast med bibehållen kvalitet (se ärendet nedan). Vilken tjänst, stil och var bilderna lagras är öppet och utreds i ärendet. Repot är offentligt: bara bilder vi får publicera, och inga hemligheter eller nycklar i repot.

## 2026-12-20 – De 32 frågorna är beslutade (ägaren, röstsamtal)
- Ägaren godkände frågebanken i den aktuella versionen av frågedokumentet: **32 frågor, åtta grupper × fyra varianter, en variant per grupp dras per spel.** De är inlagda i specen som beslutade: `docs/specs/WYR_QUESTIONS.md`. Frågeförslaget (`WYR_QUESTION_BANK_DRAFT.md`) behålls som bakgrund.
- **Big Five-kopplingen är inte validerad.** Frågorna är egna och inte hämtade ur ett prövat test, och tvingat val av ett svar av fem ger relativa poäng. Poängen är en spelprofil, inte en personlighetsmätning.
- **Inte inlagt i koden än:** koden har fortfarande åtta tillfälliga frågor. Att lägga in de 32 och dra en variant per grupp är ett eget steg (se ärendeförslagen i `docs/specs/WYR_SPEC.md`).

## 2026-12-20 – Frågebanken är 40 frågor, fem varianter per grupp (ägaren, röstsamtal, ändrar 32 till 40)
- Banken är **40 frågor: åtta grupper × fem varianter (A–E), fem svar per fråga**, så att alla fem svar på varje fråga testar ett drag var. En variant per grupp dras per spel (åtta frågor). Ersätter 32 (fyra varianter).
- Bilderna blir **200** (40 × 5) i stället för 160, och uppläsningsklippen **240** (40 frågor och 200 svar). Ärende #159 är uppdaterat.
- De 32 frågorna i `docs/specs/WYR_QUESTIONS.md` (variant A–D) är fortfarande beslutade. **Variant E är inte skriven än** och läggs in när frågedokumentet är klart. Big Five-kopplingen är fortfarande inte validerad.
- Inget är ändrat i koden.
- **Synkat:** variant E är skriven och alla 40 frågor (A–E) står nu i `docs/specs/WYR_QUESTIONS.md`. Frågeförslaget är uppdaterat till samma version och är bakgrund.


## 2026-12-20 – Sorteringskampen (godkänt)
Två skålar med en matsked föremål av olika färg eller typ i vardera. Byt plats på allt innehåll, ett föremål åt gången, en hand per förflyttning; handbyte mellan förflyttningar är tillåtet. Snabbast korrekt genomförda byte vinner. Alla samtidigt som standard, alternativt enskilt eller gruppvis, valt före start. Tydliga TV-instruktioner med uppläsning. Se [individuell spec](specs/SORTERINGSKAMPEN_SPEC.md) och [samlad spec](specs/MINIGAMES_SPEC.md).

## 2026-12-20 – Individuellt stopp och omstart i Sorteringskampen (godkänt)
Spelledaren kan via TV:n stoppa en enskild deltagares tid och ogiltigförklara en påbörjad spelrunda vid oväntat avbrott. Ogiltigförklarad spelrunda ger inget giltigt resultat; deltagaren återgår till startkön och kan flyttas med drag and drop. Vid omstart börjar tiden från noll. Övriga deltagares tider påverkas inte.
Endast deltagaren själv via sin mobil och spelledaren via TV får stoppa deltagarens tid.

## 2026-12-20 – Avbrott i lagspel (godkänt)
Vid avbrott i lagspel avgör spelledaren om det berörda lagets spelrunda ska ogiltigförklaras och startas om. Vid omstart nollställs samtliga tider för lagets aktuella spelrunda, även redan avslutade deltagares tider. Annars fortsätter laget utan den avbrutna spelaren. Andra lag påverkas inte. Ingen automatisk omstart. Vid individuell omstart bestämmer spelledaren startpositionen; deltagaren placeras inte automatiskt sist.

## 2026-12-20 – Maximal speltid och belöningspresentation (godkänt)
Tidsbaserade minispel har normalt en maximal speltid. Sorteringskampen har fem minuters maximal speltid. Efter varje minispel visas individuell utdelning och den totala potten uppdateras på spelpanelen. Befintlig tomtepengsmodell gäller. Placering vid tidsgräns och övergång efter utdelning är öppna.

## 2026-12-20 – Tvåminutersspelet (grundregler godkända)
Inga tillgängliga klockor; TV informerar om andningsfrekvens för vuxna och barn. Gemensam nedräkning tio sekunder, mobiler med baksidan uppåt, individuellt stopp vid uppskattade 120 sekunder. Namn visas i stoppordning utan tider tills alla stoppat. Därefter visas tider, vinnaren markeras efter fem sekunder och efter ytterligare fem sekunder sorteras listan efter absolut avvikelse. Se [individuell spec](specs/TVAMINUTERSKANSLA_SPEC.md). Namn, tidsgräns och återstående edge cases är öppna.

## 2026-12-20 – Sorteringskampen: tio minuter och utebliven belöning (godkänt)
Ersätter tidigare femminutersgräns för Sorteringskampen. Maximal speltid är tio minuter (600 sekunder), exklusive förberedelse och nedräkning. Vid tidsgränsen stoppas tidtagningen automatiskt; uppdrag som inte slutförts markeras som ej slutförda och deltagaren får 0 tomtepengar. Hantering av eventuell återstående pott och exakt presentation/placering är öppna. Övriga minispels tidsgränser ändras inte.

## 2026-12-20 – Omfördelning av Sorteringskampens prispott (godkänt)
Tomtepengar som inte delas ut till deltagare med ej slutfört uppdrag fördelas mellan deltagarna som slutfört uppdraget enligt befintlig fördelningsmodell. Om ingen slutför uppdraget är hanteringen av potten ännu inte beslutad.

## 2026-12-20 – Sorteringskampen: två samtidiga bollar (godkänt)
Två bollar flyttas samtidigt, en i varje hand, så länge det finns två bollar kvar att flytta. Samma hand håller respektive boll under hela förflyttningen; överlämning mellan händerna är förbjuden. Armarna får korsas. Om endast en boll återstår får den flyttas separat.
Ersätter tidigare regel om ett föremål åt gången och förbud mot samtidiga förflyttningar.

## 2026-12-20 – Presentationsmusik för tvåminutersspelet (godkänt)
Stilla natt används som presentationsmusik när tävlingen presenteras. Inspelningen ska vara egen eller ha en licens som tillåter användning och distribution enligt befintlig ljudspec. Exakt inspelning och tidpunkt för uttoning är öppna; uttoning före nedräkningen föreslås för att inte ge en tidsledtråd.


## 2026-12-20 – Tio fasta platser (godkänt av ägaren)
Den fullständiga platsuppsättningen är: byn, gamla biblioteket, skogsstigen, tomteverkstaden, frusna sjön, kyrkan, bastun, pepparkaksbageriet, renstallet och julpostkontoret. Torget ingår i byn och är inte en separat plats. Detta preciserar tidigare beslut om sex befintliga miljöer och tio platser per spel. Tidigare beslut om ett minispel per plats och slumpad ordning med fast första plats kvarstår. Nya miljöer behöver motsvarande visuella och upplästa presentationer enligt gällande design- och tillgänglighetskrav.


## 2026-12-20 – Torget i byn är fast startplats (godkänt)
Torget i byn är den fasta första platsen, där deltagarna samlas och introduceras till mysteriet och spelar Would you rather enligt tidigare beslut. Torget ingår i byn och är inte en elfte plats. De övriga nio platserna besöks i slumpad ordning.


## 2026-12-20 – Final på torget (godkänt)
Efter det tionde minispelet återvänder deltagarna till torget i byn för den slutliga anklagelsen och avslöjandet av mysteriet. Finalen är inte en extra minispelsrunda eller en elfte plats.


## 2026-12-20 – Finalens två tidsfaser (godkänt)
Finalen på torget börjar med fem minuter öppen diskussion och frågeställningar. Därefter får deltagarna fem minuter att tänka och lämna sin slutliga röst. Öppet: om diskussionen måste upphöra under betänketiden, om röster får ändras före tidsgränsen, om finalen kan avslutas tidigare när alla röstat samt hantering av utebliven röst. Avslöjandet sker efter röstfasen enligt tidigare beslut.


## 2026-12-20 – Nedräkning i finalen (godkänt)
TV visar en tydlig nedräkning under båda finalfaserna, fem minuter vardera. När diskussionsfasen löper ut börjar betänke- och röstfasens nedräkning från 05:00. Ljudsignaler, mobilvisning och eventuell tidigare avslutning återstår att besluta.


## 2026-12-20 – Inledande fråga i finalen
Ägarens formulering för den öppna diskussionen: ”Vill ni fråga varandra någonting innan vi bestämmer oss?” Frågan visas på TV och läses upp enligt gemensamma tillgänglighetskrav. Föreslagen placering: direkt före start av diskussionens femminuterstimer.


## 2026-12-20 – Automatiskt avslut av finalröstningen (godkänt)
Finalens röstfas avslutas automatiskt när samtliga deltagare skickat in sina slutliga svar/röster, även om tid återstår. Fem minuter är maximal rösttid. Avslöjandet följer enligt tidigare beslut. Hantering av uteblivna eller ofullständiga röster vid tidsgränsen återstår att besluta.


## 2026-12-20 – Varierade mysteriescenarier
Vid spelstart slumpas ett scenario ur en scenariobank och nissarna tilldelas olika bybor slumpmässigt. Varje scenario utgår från en negativ händelse i Tomteland, inte nödvändigtvis ett mord. Barnanpassade, icke-våldsamma mysterier är föreslagen inriktning. Scenariots sanning och ledtrådar måste vara konsekventa inom spelomgången. Exakta scenariomallar, rollkombinationer och motiv återstår att besluta.


## 2026-12-20 – Barnversionens mysteriescenarier (godkänt)
Barnversionen får inte innehålla mord eller personskador. Mysterierna ska istället handla om olycksamma, tokiga missöden och otur, där nissarnas olika känslor kan driva deras handlingar. Föreslagen pedagogisk princip: skilj känslor, avsikter och handlingars konsekvenser åt, utan att stämpla någon som ond. Föreslagen säker innehållsgräns är även att utesluta våld. Exakta scenarier och motiv återstår att fastställa.


## 2026-12-20 – Fyra obligatoriska mysteriekategorier (godkänt)
Alla scenarier i alla spellägen ska besvara VEM, FÖREMÅL, PLATS OCH MOTIV. Varje scenario ska ha ett entydigt facit i dessa fyra kategorier. Ledtrådar, rykten, telefonsamtal och finalens svar ska vara förenliga med facit och tidigare beslut om källors sanningshalt. Ingen ytterligare obligatorisk mysteriekategori införs.


## 2026-12-20 – Motivfilter för barnläget (godkänt)
Mörka motiv ska uteslutas från barnläget. Endast barnanpassade motiv får förekomma i scenarier, facit, ledtrådar, rykten, samtal och svarsalternativ. Föreslagen teknisk lösning är en uttrycklig tillåtelselista för barnläget med filtrering före scenarioslumpning. Vanliga känslor som avundsjuka, oro och frustration får inte automatiskt likställas med mörka motiv. Exakt motivlista återstår att godkänna.


## 2026-12-20 – Barnlägets sex motiv (godkänt)
Barnlägets motivbank består av exakt sex alternativ med följande ordalydelse: Hade bråttom; Ville bara busa; Ville få en kompis; Var avundsjuk; Ville hjälpa till; Var nyfiken. Samma formuleringar används i svarsalternativ och uppläsning. Endast scenariokompatibla kombinationer får slumpas. Detta ersätter tidigare förslag på barnlägets motivlista.

### Idébank för vuxenspel (inte godkänd motivlista)
Den tidigare bredare listan bevaras som idéer: Hade bråttom, Var avundsjuk, Var nyfiken, Ville bara busa, Var rädd, Ville hjälpa till, Ville synas, Ville passa in, Ville överraska, Ville få en kompis, Blev arg, Missförstod något. Även tidigare föreslagna vuxenmotiv som stress och uppmärksamhetsbehov bevaras som idéer. Vuxenlägets slutliga urval är inte beslutat.


## 2026-12-20 – Händelsestyrd startplats och föremålskategori (godkänt)
Spelet startar på platsen där händelsen skett. Detta ersätter tidigare beslut om torget som fast startplats. Resten av platsordningen slumpas. Alla får veta vad som hänt vid introduktionen. VAD/FÖREMÅL avser vilket föremål som användes vid händelsen, inte nödvändigtvis det som försvann eller förstördes. Tidigare beslut om Would you rather som första minispel och final på torget kvarstår tills annat beslutas. Öppet: hur VAR ska vara en okänd lösningskategori när händelsens plats är känd vid start.


## 2026-12-20 – Fast startplats återställd och granskningsprincip
Torget i byn är åter fast startplats. Händelsens plats får inte avslöjas vid introduktionen eftersom VAR är en obligatorisk okänd lösningskategori. Detta ersätter beslutet om händelsestyrd startplats; förtydligandet om föremålskategorin kvarstår. Övriga nio platser slumpas, Would you rather är första minispel och finalen hålls på torget enligt tidigare beslut.
Vid grill-with-docs ska nya förslag kontrolleras mot befintliga beslut och spelmekanik före dokumentation som godkänt beslut. Vid konflikt eller orimlighet ska en motfråga ställas och konflikten lösas innan beslutet fastställs.


## 2026-12-20 – Fast föremålsbank per story och olika kategoriantal
Samma föremål används inom storyn Tomteland. Tolkning: en fast bank med åtta föremål per spelläge, gemensam för dess scenarier, med kompatibilitetskontroll av lösningar. Detta ersätter tidigare krav på scenariospecifika föremålsuppsättningar. Kravet på minst lika många föremål och motiv som platser tas bort; Validator kontrollerar svårighetsgrad och lösbarhet. Exakta föremål återstår att godkänna.


## 2026-12-20 – Spridningsgräns för privat information
Identisk privat information får tilldelas högst två unika spelare vid 2–10 deltagare, fyra vid 11–20 och sex vid 21–30. Gränsen gäller sammantaget över bybosamtal, privata ledtrådar och köpta informationsfördelar, inklusive Alibikollen (verifierat giltigt alibi för en nisse). Samma sakuppgift räknas gemensamt även om formulering eller kanal skiljer sig. Upprepad visning eller uppläsning för samma mottagare ökar inte antalet unika mottagare. Gemensamma ledtrådar på TV och muntlig informationsdelning mellan spelare omfattas inte. Avgörande information ska fortsatt kunna upptäckas gemensamt. Acceptans: kontrollera gränserna vid 2, 10, 11, 20, 21 och 30 deltagare samt samma sakuppgift över flera privata kanaler. Öppet: hur deltagarantalet fastställs vid permanent utträde och hur Alibikollens nisse väljs.


## Specifikationshierarki och spårbarhet
GAME_SPEC.md är överordnad grundspecifikation för hela spelet. Alla delspecifikationer, inklusive varje minispel, ska uttryckligen förankras i relevanta gemensamma krav i GAME_SPEC.md och får inte motsäga dem. Gemensamma regler definieras i grundspecifikationen; delspecifikationer beskriver tillämpning och detaljer. DECISIONS.md dokumenterar beslut och motiveringar, GLOSSARY.md gemensamma begrepp. Tickets och acceptanskriterier ska kunna härledas till gällande specifikationer. Vid konflikt eller oklarhet ska frågan lösas innan implementation; nya godkända gemensamma beslut ska införas i GAME_SPEC.md och berörda delspecifikationer hållas synkroniserade. Granskning inför implementation och merge ska kontrollera denna förankring.


## Misstänktpool – samtliga 30 nissar
Samtliga 30 nissar i mysteriets karaktärsbank är möjliga skyldiga oavsett deltagarantal, även nissar utan tilldelad spelare. Mystery Creator väljer en kompatibel skyldig ur hela poolen och Validator samt detektivbok och gissningsvy ska utgå från hela poolen. Endast faktiska deltagare ingår i aktiva spelmoment. Detta ersätter tidigare beslut som begränsade skyldig till deltagande spelares nissar. Hur den tidigare designbanken med 60 visuella nissevarianter förhåller sig till de 30 mysteriekaraktärerna är ännu inte avgjort.


## Beslut – 30 unisexnissar
Exakt 30 visuellt unika unisexnissar utgör den gemensamma karaktärsbanken för spelare och misstänkta. Alla är valbara oavsett kön; ingen könsuppdelad tilldelning. Varierade kläder, frisyrer, färger och personligheter. Samtliga 30 kan vara skyldiga oavsett deltagarantal. Detta ersätter tidigare mål om 60 respektive 32 nissar.


## Redigerbara spelarinställningar före spelstart
Spelaren kan välja nisseutseende, välja ett fördefinierat nissenamn eller ange eget visningsnamn, byta foto samt justera fotots storlek och placering. Sparade inställningar kan öppnas och redigeras igen; sparande låser inte valen. Samtliga valbara karaktärsinställningar är redigerbara fram till spelstart, då de låses. Mysteriets interna karaktärsidentitet ska vara oberoende av visningsnamnet. Befintliga regler för bildlager och ansiktsplacering gäller även vid redigering. Acceptans: spara, öppna igen, ändra varje val inklusive foto, storlek och placering, spara på nytt och verifiera att senaste sparade inställningar används vid spelstart. Kontrollera att redigering inte är tillgänglig efter spelstart. Unikhetsregler anges i avsnittet Unika nissar och nissenamn inom spelsessionen.


## Realtidssynkronisering av spelarinställningar i lobbyn
När en spelare sparar ändringar av namn, nisseutseende eller foto (inklusive storlek och placering) före spelstart ska den gemensamma TV-lobbyn uppdateras direkt i realtid utan omladdning. Acceptans: ändra och spara varje inställning från mobilen och verifiera att TV-lobbyn visar den senaste sparade versionen utan manuell omladdning.


## Unika nissar och nissenamn inom spelsessionen
Inga dubbletter av valda nissekaraktärer eller nissenamn tillåts inom samma spelsession, inklusive egenskrivna namn. Upptagna val är inte valbara för andra spelare. Vid lyckat sparande av ett nytt val frigörs det tidigare valet; servern kontrollerar unikhet atomärt även vid samtidiga sparanden. Acceptans: två spelare kan inte spara samma nisse eller namn, inte heller vid samtidiga försök; ett frigjort val kan väljas igen. Öppet: exakt namnnormalisering, visuell presentation av upptagna val samt hantering av namn för nissar utan spelare.


## Unika slumpade nissenummer
Vid varje ny spelomgång tilldelas samtliga 30 nissar, även nissar utan spelare, ett unikt slumpat nummer 1–30 genom en permutation utan dubbletter. Numret är skilt från permanent karaktärs-ID och visningsnamn, används endast i backend, exponeras inte i klientdata eller användargränssnitt och förblir oförändrat under hela mysteriet, inklusive vid återanslutning. En ny spelomgång gör en ny slumpning. Acceptans: alla 30 nummer förekommer exakt en gång, oavsett deltagarantal; samma spelomgång behåller tilldelningen vid omladdning och återanslutning. Fördelningen får inte avslöja lösningen.


Förtydligande – slumpade nissenummer: endast backend. Numren visas inte på TV, mobil eller i detektivboken och skickas inte i klientdata. Acceptans: kontrollera att slumpade nissenummer inte exponeras i klienternas API-svar eller realtidsmeddelanden. Detta ersätter tidigare förslag om visning i detektivboken.


## Nisseidentitet och slumpad byroll
Nissenamnet är den synliga identiteten i spelet och ska vara unikt bland samtliga 30 nissar. Vid varje ny spelomgång slumpas byroller åt nissarna, även nissar utan spelare. Byrollen kopplas till nissens interna slumpade nisse-ID i backend. Permanent karaktärs-ID identifierar grafik och utseende; namn används för synlig identifiering i samtal, ledtrådar, alibin, detektivbok och gissningsvy. Rolltilldelningen ska vara kompatibel med scenariot och låsas under spelomgången, inklusive återanslutning. Öppet: exakt lista över byroller, namnval för nissar utan spelare samt uppläsning av egenskrivna namn.


## Storyanknutna unika byroller
Varje spelomgång har 30 unika byroller, en per nisse, utan dubbletter. Byroller får vara knutna till den aktuella storyn (exempelvis Tomteland) och dess miljöer, relationer och berättelseinnehåll. Rollerna slumpas till samtliga 30 nissar enligt grundspecifikationen och scenariots kompatibilitetskrav. Acceptans: exakt 30 olika roller tilldelas, varje nisse har exakt en roll, tilldelningen är stabil under spelomgången och förenlig med scenariot. Tomteland har en fast bank med 30 unika byroller gemensam för samtliga scenarier inom storyn. Exakta roller återstår att definiera.


## Fast storyspecifik rollbank
Tomteland återanvänder samma 30 byroller i alla sina mysterier. Rollernas identiteter är fasta inom storyn, men kopplingen mellan nisse och byroll slumpas vid varje ny spelomgång. Illustrationer, röster och rollanknutet berättelseinnehåll kan återanvändas. Andra stories kan ha egna rollbanker. Exakt rollista återstår.


## Storyspecifika platskopplingar för byroller och föremål
Varje byroll och varje föremål i storyns fasta banker ska ha naturliga kopplingar till minst en av storyns platser och får vara förknippad med flera platser. Kopplingarna är fasta inom storyn och oberoende av slumpad nisse–roll-tilldelning och aktuell lösning. Mystery Creator använder dem för trovärdiga berättelser, relationer, samtal och ledtrådar. En naturlig platskoppling är inte bevis för närvaro vid händelsen eller för händelseplatsen. Validator ska kontrollera kompatibilitet och att platskopplingar inte i sig avslöjar lösningen i strid med grundspecifikationens svårighetskrav. Acceptans: varje roll och föremål har minst en giltig platsreferens; flera platsreferenser stöds. Exakta kopplingar och eventuell jämn fördelning av roller mellan platser återstår att besluta.


## Storyspecifika relationer mellan byroller
Berättelsens fasta relationer knyts till byroller, inte till nissarnas permanenta karaktärs-ID, namn eller utseende. När byroller slumpas till nissar följer rollernas relationer med till respektive nisse i spelomgången. Relationer kan återanvändas för samtal, ledtrådar och relationskartan och ska vara kompatibla med scenariot. Acceptans: vid ändrad rolltilldelning följer relationerna rollerna, inte tidigare nissar; relationerna är stabila under spelomgången och vid återanslutning. Exakt relationsbank och eventuella scenariospecifika tillägg återstår att definiera.


## Offentliga och dolda relationer i detektivboken
Samtliga 30 nissar och deras offentliga grundrelationer är synliga i detektivbokens relationskarta från spelstart. Offentliga relationer omfattar yrkesroller, samarbeten och vardagliga kontakter. Dolda relationer, exempelvis konflikter och hemligheter, upptäcks genom samtal och ledtrådar; de får inte exponeras i klientdata innan behörig upptäckt. Privata upptäckter omfattas av grundspecifikationens gemensamma spridningsgräns. Validator ska kontrollera att offentliga relationer inte avslöjar lösningen för tidigt. Acceptans: alla 30 nissar och offentliga relationer visas från start; dolda relationer visas först efter behörig upptäckt. Exakta relationer och presentation återstår.


## Visuell referens för Tomteland
https://github.com/zaida-wiss/tomtelandets-hemliga-nissar är visuell och UX-mässig referens. Eftersträva samma minimalistiska julstil, färgpalett, typografi, komponentuttryck, TV-layout, responsiva mobilflöden och konsekventa övergångar. GAME_SPEC.md styr funktionalitet och godkända tillgänglighetskrav; referenslösningar anpassas vid konflikt. Referensrepot är endast läsreferens och får inte ändras. Tickets för UI ska ange relevanta referensvyer och verifiera TV och mobil.


## Would you rather – mobilspelplan (#173)
En skärm med fem svar. Dra från den svarta sjätte rutan, först din egen nisse och därefter kompisens. Bild över text utan vita kanter. Leonardo använder stilprompt tillsammans med Dynamic eller Creative. Se WYR_SPEC.md och DESIGN_SYSTEM.md.

## Fast mobilvy
Från anslutning till final ska mobilvyn ligga still i alla nuvarande och framtida lägen, inklusive berättarläge, spelläge, gissningsläge och röstningsläge. Hela spelet ska gå att spela utan skrollning. Använd flikar för skilda vyer som anteckningar, misstänkta och relationer. Båda nissarna i Would you rather dras på samma fasta yta. Se GAME_SPEC.md.

## Flytta nissar fram till Klar (#173)
Endast första placeringen är styrd. När den egna nissen placerats får spelaren flytta valfri nisse fritt fram till Klar. Den andra står kvar.

## Träffmarkering i Would you rather
Ingen träff visas med enbart vit namntext på svart skylt, utan symbol eller färgmarkering. Förslag för träffarna är blått för enbart egen rätt gissning, gult för att enbart ha blivit rätt gissad och grönt för båda. Förklara endast de tre träffutfallen på TV:n med färg, symbol och text. Använd ljus namntext på svart skylt för alla utfall. Alla nissar visas samtidigt. Se WYR_SPEC.md.

## Belöning per fråga i Would you rather
Detta ersätter alla tidigare belopp på 50 i Would you rather. Spelaren får 100 tomtepengar för sin egen rätta gissning och 100 om någon gissar rätt om spelaren. Beloppen är oberoende och summeras till högst 200 per spelare och fråga.

## Spelarens namn och nissens utseende före spelstart

- I mobilens inställningar skriver spelaren sitt riktiga namn i ett eget fält. Det hålls åtskilt från nissenamnet.
- Spelaren väljer nissenamn ur spelets befintliga lista eller slumpar ett ledigt namn från samma lista. Eget nissenamn får också anges enligt GAME_SPEC.md. Två spelare får inte ha samma nissenamn i samma rum.
- Spelaren kan slumpa om nissens utseende oberoende av namnen. Välj endast lediga utseenden. Servern ska förhindra dubbletter även när två spelare slumpar samtidigt. Behåll valen vid återanslutning.
- I presentationsrundan visas spelarens riktiga namn följt av nissenamnet inom citattecken, exempelvis **Kim ”Kanel-Nisse”**.
- Varje nisse får en slumpad roll i tomtebyn före presentationen. Visa rollen tillsammans med båda namnen. Rollens platskopplingar och relationer följer GAME_SPEC.md.

## Bybor i tomtebyn
Tomtebyn har exakt 30 invånare. De 30 nissarna är byborna och har varsin roll i byn. Spelade och ospelade nissar ingår i samma grupp. Nissens roll ger en ledtråd om vilken plats nissen hör till.

## Vem kan vara skyldig?

Det finns 30 nissar. Den skyldiga kan vara en nisse som någon spelar eller en nisse som ingen spelar. Lösningen låses vid spelstart. Ingen spelare får veta om den skyldiga finns bland deltagarna, inte ens den som själv spelar den skyldiga nissen. Alla undersöker samma mysterium. Händelsen följer spellägets krav i GAME_SPEC.md; barnläget innehåller inga mord eller personskador.

Nissarna ska vara indelade i kategorier så att frågor under spelets gång kan hjälpa spelarna att avgränsa vilka som är misstänkta. Exakta kategorier återstår att precisera.

## Nissarna ringer under spelet

En spelad nisse får bara ringa andra spelare. När spelet väljer mottagare ska det alltid utesluta spelaren som gestaltar den uppringande nissen.

Spelet låter både spelade och ospelade nissar ringa spelarnas mobiler och lämna information. Samtalet sker i rollfigurens namn utan att spelaren som gestaltar nissen behöver medverka. Mottagaren kan få uppgifter som väcker misstankar om den som ringer. Den spelare som gestaltar nissen får ingen automatisk förhandsinformation om samtalet, misstankarna eller sin eventuella skuld. Spelaren kan själv upptäcka detta genom ledtrådarna precis som alla andra.

En nisse kan ringa oavsett om den är skyldig eller oskyldig. Samtalen följer spelets regler för privata besked, signaler och ”Jag är redo”.

## 2026-12-21 – WYR: 50 tomtepengar per person vid träff (godkänt av ägaren)
Ersätter beslutet om 100 per person. Gissaren får 50 vid korrekt placering av medspelaren och den korrekt gissade får 50. Totalt 100 per träff; båda träffutfallen ger spelaren 100. Övriga minispels potter påverkas inte. Kod och tester ska verifieras mot detta beslut före release.

## 2026-12-21 – Tester vid ändrade beslut (godkänt av ägaren)
När ett befintligt test uttryckligen kräver ett äldre beteende som ersatts av ett godkänt beslut får just den förväntningen uppdateras. Behåll minst samma testtäckning. Det gäller bland annat mobilens saldo, skärmlåset, WYR-spelplanen och skyddet av hemliga uppdrag.

## 2026-12-21 – Privat uppläsning i Julcharader (#177)

Ägaren vill att den som visar charaden ska kunna välja ”Läs upp” efter eget tryck. ”Jag är redo” visar enbart texten. Uppläsningen kräver ett separat tryck även efter återanslutning. Telefonen kan spela ljudet i högtalaren.
