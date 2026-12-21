# 05. Övriga minispel och gränssnitt

> Bilaga till Lovable-prompten för Tomteland. Minispel, Sorteringskampen, Tvåminuterskänslan och UI-krav.

# Minispel
Källa: GAME_SPEC.md och docs/DECISIONS.md. Tio olika minispel spelas på var sin plats. Would you rather har egna regler för startplats, spelprofil och belöning per träff. Övriga minispel slumpas till platserna och delar ut en pott på 50 tomtepengar per spelare efter hela minispelet. Rita-gissa, julcharader och rörelsestyrt Nisserace på skridskor ingår. Jargong styr urval och svårighet. Rena nöjesmoment tillåts. Diskreta observationsledtrådar får förekomma, inte som vinstpris; nödvändig information får inte permanent förloras. Vinnare belönas med tomtepengar. Före föremålsbud ges antydan om nästa tävling, inte full instruktion.
Sabotage: tomtegröt och snöstorm; välj motspelare, mottagaren vet avsändaren. Påverkar endast minispel, aldrig bevis eller lösning. Varje minispel definierar regler, deltagare, tidsgräns, resultat, belöning, återinträde och tillåtna effekter (föreslaget kontrakt).
## Acceptans
Testa 2–30 spelare, resultat, belöning, sabotageisolering, avbrott och återinträde. Verifiera rörelsesensorer på iOS/Android.
## Öppet
Detaljerade tävlingsregler, styrning, belopp, lika resultat och sensorfallback.

## 2026-12-18 – Kort utslagsomspel
Ett omspel vid lika resultat ska vara en kraftigt förkortad version av utslagsminispelet, aldrig ett helt ordinarie spel eller ett helt minispel i full längd. Endast kvarvarande förstaplacerade deltar. Minimera väntetiden för övriga spelare. Exakt tidsgräns fastställs senare.


Förtydligande: Det korta utslagsomspelet ska använda ett liknande spelmoment som i den aktuella banan, med samma grundmekanik, inte en orelaterad utmaning.


Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.

## Testgränser för
- Spelmotorns `play` och `view` verifierar regler, tillåtna kommandon, privat information, klocka, resultat och tomtepengar.

## Julcharader
En nisse visar sin privata julfras utan ord, övriga gissar högt. Den som visar markerar vem som först gissade rätt. Vinnaren får en tomtepeng. Servern avslutar charaden efter 45 sekunder utan pris om ingen markerats. Vem som visar växlar mellan rundorna. Frasen lottas bland fem fraser för vald jargong utan upprepning. Inget sabotage eller ledtrådspris i detta nöjesmoment.

Vid paus fryser klockan. Om en deltagare tappar nätet pausas tävlingen automatiskt. Efter återstart får den som fortfarande saknades följa charaden som åskådare. Om den som visar eller sista gissaren saknas vid återstart eller lämnar permanent avslutas charaden utan pris. Under två deltagare går gruppen vidare utan charad.

Mobilen rapporterar när sidan blir dold eller synlig via `visibilitychange`. Om servern har fått signalen att sidan är dold när kontakten bryts fortsätter klockan. Vid återanslutning efter ett sådant appbyte får spelaren direkt fortsätta. Om operativsystemet bryter anslutningen före signalen kan servern inte särskilja ett appbyte från ett nätfel. Detta behöver testas på fysiska enheter i.

## Före start
TV:n visar Snart minispel och vilka som saknas. Varje mobil visar Redo och försöker vibrera eller spela en signal. Alla aktiva spelare måste vara redo innan klockan börjar gå. Alternativt kan redo spelare uttryckligen välja Starta ändå. Det kräver en strikt majoritet av alla kvarvarande spelare, inklusive frånkopplade. Den som inte är redo vid sådan start får följa charaden som åskådare. En mobil som tappar kontakten före start behöver bekräfta på nytt.


---

# Sorteringskampen
Status: godkända spelregler 2026-12-20; implementation återstår.

## Syfte och material
En fysisk precisionsutmaning. Per samtidig deltagare: två skålar med en matsked föremål i vardera, två olika färger eller typer av sorterbara bollar. Matskedsmått kan delas vid förberedelse. Anpassa materiallistan efter antal samtidiga deltagare. Använd åldersanpassade föremål.

## Regler
- Byt plats på hela innehållet i de två skålarna.
- Två bollar flyttas samtidigt, en i varje hand, så länge det finns två bollar kvar att flytta. Samma hand håller respektive boll under hela förflyttningen; överlämning mellan händerna är förbjuden. Armarna får korsas. Om endast en boll återstår får den flyttas separat.
- Snabbast korrekt genomförda byte vinner.
- Detta ersätter tidigare koncept om sortering av en blandad hög.

## Tävlingsflöde
Alla samtidigt är standard. Före start kan spelledaren välja en i taget eller flera åt gången och ange gruppstorlek efter material och antal deltagare. Synkronisera valt läge till mobilerna innan start. Slumpa och visa startordning/grupper i förväg; väntande deltagare kan flyttas med drag and drop på TV:n. Pågående och avslutade deltagare flyttas inte.
60 sekunders förberedelse mellan omgångar, följt av 10 sekunders nedräkning. Starta tidtagning automatiskt. Maximal speltid är tio minuter (600 sekunder), exklusive förberedelse och nedräkning. Vid tidsgränsen stoppas tidtagningen automatiskt. Ej slutfört uppdrag ger 0 tomtepengar. Tomtepengar som inte delas ut till deltagare med ej slutfört uppdrag fördelas mellan deltagarna som slutfört uppdraget enligt befintlig fördelningsmodell. Om ingen slutför uppdraget är hanteringen av potten ännu inte beslutad. Varje aktiv deltagare kan endast stoppa sin egen tid via mobilen. Spelledaren kan via TV:n stoppa en enskild deltagares tid och ogiltigförklara en påbörjad spelrunda vid oväntat avbrott. Ogiltigförklarad spelrunda ger inget giltigt resultat; deltagaren återgår till startkön och kan flyttas med drag and drop. Vid omstart börjar tiden från noll. Övriga deltagares tider påverkas inte. Visa pågående tider på TV och respektive deltagares mobil, inte övriga mobiler. Uppdatera resultatlistan live, snabbast först. Befintliga regler för paus, återinträde, pott och lika placeringar gäller; detaljer som kräver ytterligare beslut ska inte antas.

## Avbrott och omstart i lagspel
Vid avbrott i lagspel avgör spelledaren om det berörda lagets spelrunda ska ogiltigförklaras och startas om. Vid omstart nollställs samtliga tider för lagets aktuella spelrunda, även redan avslutade deltagares tider. Annars fortsätter laget utan den avbrutna spelaren. Andra lag påverkas inte. Ingen automatisk omstart. Vid individuell omstart bestämmer spelledaren startpositionen; deltagaren placeras inte automatiskt sist.
Detta gäller när ett minispel har lagläge; innebär inte att Sorteringskampen får ett nytt lagläge.

## TV och mobil
TV visar material, tydliga visuella instruktioner, start- och målläge, valt tävlingsläge, nedräkning och resultat. Läs upp instruktionerna med berättarrösten enligt befintlig ljudspec; erbjud repetition. Mobilen visar relevant uppgift, egen tid och stoppkontroll när deltagaren är aktiv.
Instruktionsmanus (klipp-id föreslaget: sorting.instructions): ”Byt plats på hela innehållet i skålarna. Flytta två bollar samtidigt, en i varje hand, så länge det går. Byt inte hand på samma boll under förflyttningen. Du får korsa armarna. Om bara en boll återstår får du flytta den separat. Snabbast korrekt genomförda byte vinner.”

## Acceptans och test
- Standardläge alla samtidigt; val av enskilt läge och gruppstorlek synkroniseras före start.
- Materiallistan räknas ut efter samtidiga deltagare.
- TV-instruktionerna anger två samtidiga bollar, en per hand, förbud mot överlämning mellan händerna, tillåtna korsade armar och undantag för sista ensamma bollen.
- Gemensam start, individuella stopp, obehöriga stopp avvisas, live-sorterade resultat och ändrad väntande turordning utan påverkan på tider.
- Testa individuellt spelledarstopp, ogiltigförklaring, återgång till startkö, ändrad startposition och omstart från noll utan påverkan på andra deltagare.
- I tillämpligt lagläge: testa spelledarvald omstart av endast berört lag, nollställning av redan avslutade tider och fortsatt spel utan avbruten deltagare.
- Testa omfördelning till deltagare som slutfört uppdraget enligt befintlig fördelningsmodell.
- Testa automatiskt stopp vid 600 sekunder och 0 tomtepengar för ej slutfört uppdrag; förberedelse och nedräkning räknas inte in.
- Öppet: exakt metod för att verifiera korrekt fysiskt genomförande, presentation och placering av ej slutförda resultat, pott om ingen slutför uppdraget samt återinträde i pågående fysisk omgång. Ingen ny belöningsmodell beslutad.

---

## Gemensamma tidsgränser och avslutning (beslut 2026-12-20)
Tidsbaserade minispel ska normalt ha en maximal speltid, definierad per minispel. Undantag kräver ett uttryckligt beslut. Sorteringskampens maximala speltid är tio minuter (600 sekunder), utöver förberedelse och nedräkning; ej slutfört uppdrag vid tidsgränsen ger 0 tomtepengar.
Efter varje avslutat minispel visas på TV:n vilka deltagare som får belöning och hur många tomtepengar var och en får. Spelpanelen uppdateras med den totala potten efter utdelningen. Befintliga regler för pott, fördelning och tomtepengar gäller oförändrade; inget separat poängsystem införs. Utdelning får inte dupliceras vid omladdning eller återanslutning (acceptanskrav).
Öppet: exakt presentation och animation, manuell eller automatisk övergång, samt hantering och placering av deltagare som når tidsgränsen utan att slutföra uppgiften.

---

# Tvåminuterskänslan (arbetsnamn)
Status: grundregler beslutade 2026-12-20; implementation återstår.

## Syfte och förberedelser
Tidsuppfattning och koncentration. Inga synliga eller tillgängliga klockor i spelrummet. Alla deltagare har sin mobil. TV:n informerar om normal andningsfrekvens för vuxna och barn; barnvärden är åldersberoende. Faktavärden och uppläsningsmanus ska verifieras före implementation. Deltagarna andas naturligt; ingen förändring av andningen krävs.

## Presentationsmusik
Stilla natt används som presentationsmusik när tävlingen presenteras. Inspelningen ska vara egen eller ha en licens som tillåter användning och distribution enligt befintlig ljudspec. Exakt inspelning och tidpunkt för uttoning är öppna; uttoning före nedräkningen föreslås för att inte ge en tidsledtråd.

## Spelflöde
- Alla deltar samtidigt. TV:n räknar ned från tio sekunder. Deltagarna vänder mobilen med baksidan uppåt vid start.
- Gemensam tidtagning startar efter nedräkningen. När deltagaren uppskattar att två minuter har gått vänder deltagaren mobilen och trycker Stopp.
- TV:n visar namn i stoppordning utan tider. Inga löpande tider eller klockor visas för deltagarna under momentet.
- När alla har stoppat visas tiderna i samma stoppordning.
- Fem sekunder efter tidsvisningen markeras vinnaren.
- Ytterligare fem sekunder senare sorteras listan efter absolut avvikelse från 120 sekunder, närmast först, oavsett om stoppet skedde före eller efter måltiden.
- Därefter gäller det gemensamma avslutningsflödet med belöningsutdelning och uppdaterad spelpanel.

## Acceptans
Testa gemensam start, individuella stopp, dold tid, stoppordning, tidsavslöjande först när alla stoppat, vinnarmarkering efter fem sekunder, omsortering efter ytterligare fem sekunder och korrekt absolut avvikelse på båda sidor om 120 sekunder. Testa även att samma resultat inte registreras två gånger och att återanslutning inte avslöjar dold tid.

## Öppet
Slutligt namn, maximal speltid (fem minuter föreslaget men inte beslutat för detta spel), hantering av uteblivet stopp, exakt lika avvikelse enligt befintliga utslagsregler, avbrott och återinträde, verifierade andningsfakta och uppläsningsmanus. Ingen ny belöningsmodell.


---

# Sorteringskampen
Status: godkända spelregler 2026-12-20; implementation återstår.

## Syfte och material
En fysisk precisionsutmaning. Per samtidig deltagare: två skålar med en matsked föremål i vardera, två olika färger eller typer av sorterbara bollar. Matskedsmått kan delas vid förberedelse. Anpassa materiallistan efter antal samtidiga deltagare. Använd åldersanpassade föremål.

## Regler
- Byt plats på hela innehållet i de två skålarna.
- Två bollar flyttas samtidigt, en i varje hand, så länge det finns två bollar kvar att flytta. Samma hand håller respektive boll under hela förflyttningen; överlämning mellan händerna är förbjuden. Armarna får korsas. Om endast en boll återstår får den flyttas separat.
- Snabbast korrekt genomförda byte vinner.
- Detta ersätter tidigare koncept om sortering av en blandad hög.

## Tävlingsflöde
Alla samtidigt är standard. Före start kan spelledaren välja en i taget eller flera åt gången och ange gruppstorlek efter material och antal deltagare. Synkronisera valt läge till mobilerna innan start. Slumpa och visa startordning/grupper i förväg; väntande deltagare kan flyttas med drag and drop på TV:n. Pågående och avslutade deltagare flyttas inte.
60 sekunders förberedelse mellan omgångar, följt av 10 sekunders nedräkning. Starta tidtagning automatiskt. Maximal speltid är tio minuter (600 sekunder), exklusive förberedelse och nedräkning. Vid tidsgränsen stoppas tidtagningen automatiskt. Ej slutfört uppdrag ger 0 tomtepengar. Tomtepengar som inte delas ut till deltagare med ej slutfört uppdrag fördelas mellan deltagarna som slutfört uppdraget enligt befintlig fördelningsmodell. Om ingen slutför uppdraget är hanteringen av potten ännu inte beslutad. Varje aktiv deltagare kan endast stoppa sin egen tid via mobilen. Spelledaren kan via TV:n stoppa en enskild deltagares tid och ogiltigförklara en påbörjad spelrunda vid oväntat avbrott. Ogiltigförklarad spelrunda ger inget giltigt resultat; deltagaren återgår till startkön och kan flyttas med drag and drop. Vid omstart börjar tiden från noll. Övriga deltagares tider påverkas inte. Visa pågående tider på TV och respektive deltagares mobil, inte övriga mobiler. Uppdatera resultatlistan live, snabbast först. Befintliga regler för paus, återinträde, pott och lika placeringar gäller; detaljer som kräver ytterligare beslut ska inte antas.

## Avbrott och omstart i lagspel
Vid avbrott i lagspel avgör spelledaren om det berörda lagets spelrunda ska ogiltigförklaras och startas om. Vid omstart nollställs samtliga tider för lagets aktuella spelrunda, även redan avslutade deltagares tider. Annars fortsätter laget utan den avbrutna spelaren. Andra lag påverkas inte. Ingen automatisk omstart. Vid individuell omstart bestämmer spelledaren startpositionen; deltagaren placeras inte automatiskt sist.
Detta gäller när ett minispel har lagläge; innebär inte att Sorteringskampen får ett nytt lagläge.

## TV och mobil
TV visar material, tydliga visuella instruktioner, start- och målläge, valt tävlingsläge, nedräkning och resultat. Läs upp instruktionerna med berättarrösten enligt befintlig ljudspec; erbjud repetition. Mobilen visar relevant uppgift, egen tid och stoppkontroll när deltagaren är aktiv.
Instruktionsmanus (klipp-id föreslaget: sorting.instructions): ”Byt plats på hela innehållet i skålarna. Flytta två bollar samtidigt, en i varje hand, så länge det går. Byt inte hand på samma boll under förflyttningen. Du får korsa armarna. Om bara en boll återstår får du flytta den separat. Snabbast korrekt genomförda byte vinner.”

## Acceptans och test
- Standardläge alla samtidigt; val av enskilt läge och gruppstorlek synkroniseras före start.
- Materiallistan räknas ut efter samtidiga deltagare.
- TV-instruktionerna anger två samtidiga bollar, en per hand, förbud mot överlämning mellan händerna, tillåtna korsade armar och undantag för sista ensamma bollen.
- Gemensam start, individuella stopp, obehöriga stopp avvisas, live-sorterade resultat och ändrad väntande turordning utan påverkan på tider.
- Testa individuellt spelledarstopp, ogiltigförklaring, återgång till startkö, ändrad startposition och omstart från noll utan påverkan på andra deltagare.
- I tillämpligt lagläge: testa spelledarvald omstart av endast berört lag, nollställning av redan avslutade tider och fortsatt spel utan avbruten deltagare.
- Testa omfördelning till deltagare som slutfört uppdraget enligt befintlig fördelningsmodell.
- Testa automatiskt stopp vid 600 sekunder och 0 tomtepengar för ej slutfört uppdrag; förberedelse och nedräkning räknas inte in.
- Öppet: exakt metod för att verifiera korrekt fysiskt genomförande, presentation och placering av ej slutförda resultat, pott om ingen slutför uppdraget samt återinträde i pågående fysisk omgång. Ingen ny belöningsmodell beslutad.


---

# Tvåminuterskänslan (arbetsnamn)
Status: grundregler beslutade 2026-12-20; implementation återstår.

## Syfte och förberedelser
Tidsuppfattning och koncentration. Inga synliga eller tillgängliga klockor i spelrummet. Alla deltagare har sin mobil. TV:n informerar om normal andningsfrekvens för vuxna och barn; barnvärden är åldersberoende. Faktavärden och uppläsningsmanus ska verifieras före implementation. Deltagarna andas naturligt; ingen förändring av andningen krävs.

## Presentationsmusik
Stilla natt används som presentationsmusik när tävlingen presenteras. Inspelningen ska vara egen eller ha en licens som tillåter användning och distribution enligt befintlig ljudspec. Exakt inspelning och tidpunkt för uttoning är öppna; uttoning före nedräkningen föreslås för att inte ge en tidsledtråd.

## Spelflöde
- Alla deltar samtidigt. TV:n räknar ned från tio sekunder. Deltagarna vänder mobilen med baksidan uppåt vid start.
- Gemensam tidtagning startar efter nedräkningen. När deltagaren uppskattar att två minuter har gått vänder deltagaren mobilen och trycker Stopp.
- TV:n visar namn i stoppordning utan tider. Inga löpande tider eller klockor visas för deltagarna under momentet.
- När alla har stoppat visas tiderna i samma stoppordning.
- Fem sekunder efter tidsvisningen markeras vinnaren.
- Ytterligare fem sekunder senare sorteras listan efter absolut avvikelse från 120 sekunder, närmast först, oavsett om stoppet skedde före eller efter måltiden.
- Därefter gäller det gemensamma avslutningsflödet med belöningsutdelning och uppdaterad spelpanel.

## Acceptans
Testa gemensam start, individuella stopp, dold tid, stoppordning, tidsavslöjande först när alla stoppat, vinnarmarkering efter fem sekunder, omsortering efter ytterligare fem sekunder och korrekt absolut avvikelse på båda sidor om 120 sekunder. Testa även att samma resultat inte registreras två gånger och att återanslutning inte avslöjar dold tid.

## Öppet
Slutligt namn, maximal speltid (fem minuter föreslaget men inte beslutat för detta spel), hantering av uteblivet stopp, exakt lika avvikelse enligt befintliga utslagsregler, avbrott och återinträde, verifierade andningsfakta och uppläsningsmanus. Ingen ny belöningsmodell.


---

# TV och mobil
Källa: GAME_SPEC.md, docs/DECISIONS.md, GLOSSARY.md och docs/design/CHARACTERS.md. Gemensam TV-spelpanel visar progression, aktuell plats, förflyttning och gemensamma moment. Privat mobil detektivbok med separata geografiska kartor och relationskartor, karaktärer, bevis, ledtrådar, anteckningar och misstankar. Stryk nissar, föremål, platser och upplåsta motiv; dragbar misstankeskala med tillgängligt alternativ. Egen aggregerad misstankemätare live, utan mekanisk effekt. Privat samtalsuppspelning, två lyssningar, missat samtal förbrukar första. Mobil berättarröst av som standard.
30 unika nissar, slump utan dubbletter, foto endast i faktisk session, fiktiva platshållare i utveckling. Tecknad verklighetstrogen stil (beslut 2026-12-19; ersätter 3D-sagostilen, se docs/design/DESIGN_SYSTEM.md), gemensamma grafiska delar, julrödB1E20, grangrönB35, guld #D4A64A, träF, pergament #F3DEB3, vinternattC50. Stora tryckytor, reducerad rörelse, relationstyper även utan färg. Separata ljudvolymer, textning och repeterbara instruktioner utan att återvisa tillfälliga ledtrådar i vuxenläge. Gemensamt ljud på TV.
## Acceptans
Testa mobil, surfplatta och TV, privat dataisolering, responsiv spelpanel, tillgänglighet, foto utan AI i spelläge och mobilpreview.
## Öppet
Samtycke, beskärning, teknisk radering, övriga flikar utöver anteckningar, misstänkta och relationer, kartlayout, kontraster, typsnitt, ljudutgång och grafiska resurser. DESIGN_SYSTEM.md och bildbibliotek tas fram separat.

Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.



## 2026-12-18 – Reviderad gissningskostnad (ersätter tidigare kostnadsregler)
Tidiga gissningar före finalen kostar en rimlig, relativt låg fast summa tomtepengar, inte hela saldot. Alla återstående gissningar i finalen är kostnadsfria. Tidiga gissningar ger möjlighet till taktisk återkoppling enligt tidigare regler; finalen är förseglad utan återkoppling före avgörandet. Spelarna informeras om kostnader och skillnaden i förväg. Exakt belopp, hantering av otillräckligt saldo och när avgiften dras fastställs vid balansering av spelekonomin.


## 2026-12-18 – Frivilligt foto och radering
Spelare kan välja en förvald nisseprofil utan foto. Spelarfoton raderas när hela spelet avslutas eller sessionen löper ut, inte efter varje delrunda eller delmoment. Foton bevaras under paus. Teknisk lagring och rensning specificeras i TECH_SPEC.

## Fast mobilvy i hela spelet

Från anslutning till final ska mobilvyn ligga still i alla nuvarande och framtida lägen, inklusive berättarläge, spelläge, gissningsläge och röstningsläge. Hela den aktuella vyn ska rymmas på skärmen. Spelaren ska kunna se all nödvändig information och nå alla val och kontroller utan att skrolla i sidled eller höjdled. Det gäller även inne i paneler. När innehållet blir omfattande delas det upp i flikar. I spelboken växlar spelaren exempelvis mellan Anteckningar, Misstänkta och Relationer. Bevara inmatning vid flikbyte.

I Would you rather ska frågan, fem svar, den svarta startplatsen, båda nissarna och Klar synas på samma yta. Båda nissarna dras till samma fem svar. Att dra en nisse får aldrig flytta sidan. Använd inga separata flikar för placeringarna.

Verifiera på små och stora mobilskärmar med långa svar, synliga webbläsarfält och öppet tangentbord där text matas in. Anpassa layouten efter tillgänglig yta. Dölj inget innehåll för att slippa skrollning och behåll tillgänglig förstoring.

## Spelarens namn och nissens utseende före spelstart

- I mobilens inställningar skriver spelaren sitt riktiga namn i ett eget fält. Det hålls åtskilt från nissenamnet.
- Spelaren väljer nissenamn ur spelets befintliga lista eller slumpar ett ledigt namn från samma lista. Eget nissenamn får också anges enligt GAME_SPEC.md. Två spelare får inte ha samma nissenamn i samma rum.
- Spelaren kan slumpa om nissens utseende oberoende av namnen. Välj endast lediga utseenden. Servern ska förhindra dubbletter även när två spelare slumpar samtidigt. Behåll valen vid återanslutning.
- I presentationsrundan visas spelarens riktiga namn följt av nissenamnet inom citattecken, exempelvis **Kim ”Kanel-Nisse”**.
- Varje nisse får en slumpad roll i tomtebyn före presentationen. Visa rollen tillsammans med båda namnen. Rollens platskopplingar och relationer följer GAME_SPEC.md.
