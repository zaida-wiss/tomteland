# Historik 2026 – 18 december

[Beslut och senare ändringar](DECISIONS.md)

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
