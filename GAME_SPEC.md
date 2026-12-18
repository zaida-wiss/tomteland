# Tomteland – GAME_SPEC
Status: To-spec, första sammanställning efter avslutad Grill-me för MVP. Underlag: docs/DECISIONS.md (blob 137bb35b772b1d7cf1fcd57a38027a537f056b2e), GLOSSARY.md och AGENTS.md. Senaste uttryckliga beslut gäller; öppna frågor är inte nya beslut.

## Mål och omfattning
Kontofritt socialt julmysterium i webbläsaren, gemensam TV och privata mobiler/surfplattor. MVP 2–4 spelare, 30 färdigdesignade spelarnissar; arkitektur för framtida 30 deltagare. Mys, humor, intresse, glädje och detektivkänsla. Kostnadsfri drift och inga AI-anrop i spelläge.

## Session och flöde
Start via webbadress, anslutning via QR/länk. Välj barnvänlig, traditionell eller busig jargong; barnvänligt enklare. Tilldela unika nissar slumpmässigt, foto vid spelstart (endast fiktiva platshållare i utveckling), roll, hem och relationer. Lekfullt privat situationsquiz. Introduktion, fem huvudrundor, final; ingen vald speltid. Gemensam julig upptakt; runda ett introducerar byn, relationer och minispel; en slumpad kompatibel bybo larmar om mysteriet vid rundans slut. Neutral berättarröst binder samman rundor. Minst ett minispel per runda. Motiven och gissningar öppnas efter runda tre. Efter femte rundan fryses opinionsunderlaget, finalbudgivning och samtidig slutgissning om ingen redan vunnit. Alla erforderliga deltagare måste slutföra momentet innan första tryck på nästa går vidare. Vanliga val saknar tidsgräns.
 
## Mysterium
Slumpa huvudhändelse bland de fyra typerna i beslutsloggen; välj kompatibel skyldig, motiv, föremål och plats vid start och lås sanningen. Förskrivna kombinerbara berättelseblock, ledtrådar och sidoberättelser. Mystery Creator och Validator specificeras separat. Verifierbara fakta skiljs från rykten. Nödvändig information får inte permanent förloras genom tävlingsresultat. Rättvist antal individuella observationsmöjligheter; diskreta ledtrådar på TV och mobil, även före avslöjandet och i minispel. Lösningen kan anas runt runda tre men får inte vara entydigt härledbar före runda fem även vid informationsdelning. Återanvänd presentationsmallar i MVP; ingen permanent mysterihistorik. Finalen förklarar sambanden.

## Privat detektivbok och socialt spel
Separata kartor för geografi och relationer, karaktärer, bevis, ledtrådar och anteckningar. Kartan visar upptäckta platser och aktuell position. Stryk alternativ och markera misstankar; nissar börjar neutralt och kan placeras på samma nivå. Egen sammanvägd misstankemätare uppdateras i realtid utan mekanisk effekt. Ingen gemensam anklagelse. Muntlig informationsdelning och vilseledning tillåts utom i tysta moment; visa inte egen skärm. Privat data endast till behörig spelare. Varje spelarnisse har minst en byborelation. Relationer skiljs även utan färgseende.

## Personlighet och samtal
Quizsvar privata; fiktiv profil dold även för spelaren fram till gemensam final. Antydningar baserade på delade svar får inte ensamma identifiera en spelare; ersätt olämpliga ledtrådar. Profilbaserade par kan presenteras lekfullt utan enskilda svar. Bybor har konsekvent pratstil och kan ringa endast avsedd mobil; uppgifter kan vara sanna eller falska. Två lyssningar totalt, missat/avvisat samtal förbrukar första; andra kan väljas senare. Frivillig privat anteckning. Ett köpt utgående samtal per spelare och session är en Chansning, inte garanterad fördel. Privat lyssning ska stödjas, metod behöver verifieras.

## Ekonomi och minispel
Tomtepengar tjänas genom prestation och samarbete, inte personlighetsbeteende. Vinnare belönas med pengar. Bud på tävlingsföremål efter antydan om nästa tävling, inte full instruktion. Köpta mekaniska effekter ska fungera som utlovat; inga oväntade extra kostnader. Sabotage endast i minispel, aldrig bevis eller lösning; välj motspelare, mottagaren får veta avsändare. Tomtegröt och snöstorm. Rita-gissa, julcharader och rörelsestyrt Nisserace ingår; rena nöjesmoment tillåts. Opinionskollen sammanställer aktiva misstankar per kategori, inte strykningar, utan namn eller rätt svar; kan sakna majoritet. Slutna finalbud, högsta bud vinner, även två spelare; anonymitet då begränsad.

## Gissning och vinst
Högst två försök per spelare. Första felgissningen kostar alla tomtepengar; rätt gissning behåller saldot och avslutar spelet. Vid fel offentliggörs antal rätta delar, aldrig kombinationen. Andra försök öppnas efter nästa avslutade huvudrunda. Efter två fel fortsätter spelaren delta i minispel och ekonomi men kan inte vinna mysteriet. Efter runda fem lämnar berättigade spelare samtidiga hemliga slutgissningar. Högst en vinnare: korrekt lösning, därefter högsta kvarvarande saldo vid flera korrekta slutgissningar, därefter utslagsminispel vid lika saldo. Ingen korrekt lösning innebär ingen vinnare. Om alla förbrukat försök spelas ändå femte rundan klart.

## Tillstånd och robusthet
Spara hela sessionen i 72 timmar även när alla enheter stängts av. Återanslut automatiskt med identitet och framsteg. Manuell paus och återupptagning efter timmar. Vid nätavbrott i tävling pausas alla; anslutna röstar om att vänta eller fortsätta, majoritet avgör. Återvändare kan följa pågående tävling som åskådare och återinträda efteråt, undantag per minispel om rättvist. Medspelare berättar missad gemensam information, ingen automatisk sammanfattning. Fysisk förflyttning är inte frånkoppling. Ingen permanent historik, minimera lagring.

## Design och tillgänglighet
Gemensam TV-spelpanel med progression, plats, gemensamma moment och gruppens förflyttning. Mobil privat och responsiv. Varm 3D-sagostil, 30 permanenta nissar, tre karaktärsblad, gemensamma proportioner och ansiktsplacering. Palett och komponenter enligt beslutslogg och docs/design/CHARACTERS.md. Återanvändbart bildbibliotek och DESIGN_SYSTEM.md. NPF-vänligt, stora tryckytor, reducerade animationer. Förinspelade röster, textning, repeterbara instruktioner utan återvisning av tillfälliga ledtrådar i vuxenläge. Separata volymer; TV gemensamt ljud, mobil berättarröst av som standard. Egen traditionellt klingande julsång, säkrade rättigheter och tillgängliga alternativ till ljudledtrådar. Återkommande miljöer enligt beslutsloggen.

## Verifierbara acceptanskriterier
- Två till fyra spelare kan ansluta och spela en hel session från introduktion till avslöjande.
- Testa tidig korrekt gissning, två fel, samtidig final, lika saldo och ingen vinnare.
- Validator visar flera möjliga lösningar före femte rundan och exakt en efter femte, för alla giltiga kombinationer.
- Testa privat dataisolering, rättvis ledtrådsfördelning, ekonomiska transaktioner och att sabotage inte ändrar mysteriet.
- Testa återanslutning, paus, sparad session och tävlingsavbrott på iOS/Android och surfplatta; rörelsesensorer verifieras separat.
- Automatisk mobilwebb-preview och godkännande före merge; TDD och code review.

## Öppna frågor – inga nya beslut
Hosting, gratisnivåer, preview, sessionsidentitet, 72h startpunkt/utgång, pausbehörighet, röstning vid lika/uteblivna röster, missade belöningar, inaktivitet, sensorstöd, äldre enheters testmatris. Fotoalternativ, beskärning, lagring/radering; aldrig verkliga foton i offentligt repo. Exakt innehåll och jargongurval, morgon/kväll, berättarens ledtrådsroll, runda 2–5 detaljer, Creator/Validator-modell, relationers upplåsning, quiz/matchning, samtalsavbrott, priser, auktioner, lika bud, första felgissning efter sista rundan, andra försökets ekonomiska konsekvens, utslagsminispel vid oavgjort, UI-navigering, grafiska resurser, kartlayout, ljudlicenser. Fullständig historik och övriga öppna detaljfrågor finns i beslutsloggen; lös endast blockerande frågor inför respektive vertikalt ärende.

## Nästa steg
Granska specifikationen mot beslutsloggen, godkänn planeringen och bryt ned i små vertikala GitHub-ärenden. Inga teknikval låsta. Ingen spelkod i denna ändring.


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


## 2026-12-18 – Finalgissningar (ersätter tidigare begränsning till en slutgissning)
I finalen efter femte rundan får varje spelare använda samtliga återstående gissningar (0–2). Alla slutgissningar lämnas hemligt före gemensam bedömning. Ingen återkoppling om antal rätt ges mellan gissningarna eller till övriga spelare under finalgissningen. Tidigare regler om vinst och utslag gäller.


## 2026-12-18 – Gissningskostnad och förhandsinformation
Första gissningen kostar alla tomtepengar om den är fel, även i finalen. Andra gissningen är riskfri. Vid två förseglade finalgissningar gäller denna ordning utan återkoppling mellan dem. Spelarna informeras i förväg om kostnaden, att gissningar öppnas efter runda tre, att tidigare felgissning ger antal rätt men att finalen saknar sådan återkoppling före avgörandet. Reglerna ska göra det tydligt att en tidigare gissning kan ge taktisk information. Påminn inför finalen om kvarvarande försök och kostnad.


## 2026-12-18 – Reviderad gissningskostnad (ersätter tidigare kostnadsregler)
Tidiga gissningar före finalen kostar en rimlig, relativt låg fast summa tomtepengar, inte hela saldot. Alla återstående gissningar i finalen är kostnadsfria. Tidiga gissningar ger möjlighet till taktisk återkoppling enligt tidigare regler; finalen är förseglad utan återkoppling före avgörandet. Spelarna informeras om kostnader och skillnaden i förväg. Exakt belopp, hantering av otillräckligt saldo och när avgiften dras fastställs vid balansering av spelekonomin.


## 2026-12-18 – Sessionens livslängd
Sessionen ska kunna återupptas inom 72 timmar från senaste aktivitet i spelet, även om samtliga enheter stängts av. Tiden räknas inte från spelstart. Exakt definition av aktivitet och teknisk utgångshantering återstår.


## 2026-12-18 – Frivilligt foto och radering
Spelare kan välja en förvald nisseprofil utan foto. Spelarfoton raderas när hela spelet avslutas eller sessionen löper ut, inte efter varje delrunda eller delmoment. Foton bevaras under paus. Teknisk lagring och rensning specificeras i TECH_SPEC.
