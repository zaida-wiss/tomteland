# Tomteland – GAME_SPEC
Status: To-spec, första sammanställning efter avslutad Grill-me för MVP. Underlag: docs/DECISIONS.md (blob 2b54783dd519d4f7d45a2cbc715a6a270f352939, uppdaterad 2026-12-20 i #144), GLOSSARY.md och AGENTS.md. Senaste uttryckliga beslut gäller; öppna frågor är inte nya beslut.

## Specifikationshierarki och spårbarhet
GAME_SPEC.md är överordnad grundspecifikation för hela spelet. Alla delspecifikationer, inklusive varje minispel, ska uttryckligen förankras i relevanta gemensamma krav i GAME_SPEC.md och får inte motsäga dem. Gemensamma regler definieras i grundspecifikationen; delspecifikationer beskriver tillämpning och detaljer. DECISIONS.md dokumenterar beslut och motiveringar, GLOSSARY.md gemensamma begrepp. Tickets och acceptanskriterier ska kunna härledas till gällande specifikationer. Vid konflikt eller oklarhet ska frågan lösas innan implementation; nya godkända gemensamma beslut ska införas i GAME_SPEC.md och berörda delspecifikationer hållas synkroniserade. Granskning inför implementation och merge ska kontrollera denna förankring.

## Mål och omfattning
Kontofritt socialt julmysterium i webbläsaren, gemensam TV och privata mobiler/surfplattor. MVP 2–30 spelare (beslut 2026-12-20), 30 färdigdesignade spelarnissar. Mys, humor, intresse, glädje och detektivkänsla. Kostnadsfri drift och inga AI-anrop i spelläge.

## Session och flöde
Välj spel på startsidan. Varje nytt spel får ett eget rum med unikt spelnummer. Anslut via spelnummer, QR eller länk. Välj barnvänlig, traditionell eller busig jargong; barnvänligt enklare. Tilldela unika nissar slumpmässigt, frivilligt foto vid spelstart eller förvald profil (endast fiktiva platshållare i utveckling), roll, hem och relationer. Lekfullt privat situationsquiz. Introduktion, tio platser med ett minispel var, final; ingen vald speltid. De tio minispelen ersätter de fem huvudrundorna (beslut 2026-12-20). Första platsen är torget i byn och har minispelet Would you rather; övriga platsers ordning och minispel slumpas, alla tio minispel är olika. Gemensam julig upptakt; första minispelet introducerar byn, relationer och minispel; en slumpad kompatibel bybo larmar om mysteriet vid dess slut, och därefter hålls en sluten auktion på fördelar. Neutral berättarröst binder samman momenten. Motiven och gissningar öppnas efter sjätte minispelet. Efter tionde minispelet fryses opinionsunderlaget, finalbudgivning och samtidig slutgissning om ingen redan vunnit. Alla erforderliga deltagare måste slutföra momentet innan första tryck på nästa går vidare. Vanliga val saknar tidsgräns.
 
## Mysterium
Slumpa ett kompatibelt scenario ur scenariobanken för valt spelläge; välj kompatibel skyldig, motiv, föremål och plats vid start och lås sanningen. Förskrivna kombinerbara berättelseblock, ledtrådar och sidoberättelser. Mystery Creator och Validator specificeras separat. Verifierbara fakta skiljs från rykten. Nödvändig information får inte permanent förloras genom tävlingsresultat. Rättvist antal individuella observationsmöjligheter; diskreta ledtrådar på TV och mobil, även före avslöjandet och i minispel. Efter sjätte minispelet ska en tidig gissning vara en chansning på cirka 10 %; ledtrådarna utan gissningsrespons får inte ge entydig lösning före tionde minispelet, oavsett slumpad ordning. Återanvänd presentationsmallar i MVP; ingen permanent mysterihistorik. Finalen förklarar sambanden.

## Privat detektivbok och socialt spel
Separata kartor för geografi och relationer, karaktärer, bevis, ledtrådar och anteckningar. Kartan visar upptäckta platser och aktuell position. Markera misstankar på graderna 0–5, där 0 betyder fri från misstanke (nissan blir grå). Alla nissar börjar på grad 3 och flera kan ha samma grad. Listan sorteras med högst grad överst och alfabetiskt inom graden (ägaren 2026-12-20, se docs/DECISIONS.md). Egen sammanvägd misstankemätare uppdateras i realtid utan mekanisk effekt. Ingen gemensam anklagelse. Muntlig informationsdelning och vilseledning tillåts utom i tysta moment; visa inte egen skärm. Privat data endast till behörig spelare. Varje spelarnisse har minst en byborelation. Relationer skiljs även utan färgseende.

## Personlighet och samtal
Quizsvar privata; fiktiv profil dold även för spelaren fram till gemensam final. Antydningar baserade på delade svar får inte ensamma identifiera en spelare; ersätt olämpliga ledtrådar. Profilbaserade par kan presenteras lekfullt utan enskilda svar. Bybor har konsekvent pratstil och kan ringa endast avsedd mobil; uppgifter kan vara sanna eller falska. Två lyssningar totalt, missat/avvisat samtal förbrukar första; andra kan väljas senare. Frivillig privat anteckning. Ett köpt utgående samtal per spelare och session är en Chansning, inte garanterad fördel. Privat lyssning ska stödjas, metod behöver verifieras.

## Tomtepengar och minispel
Tomtepengar tjänas genom prestation och samarbete, inte personlighetsbeteende. Vinnare belönas med pengar. Bud på tävlingsföremål efter antydan om nästa tävling, inte full instruktion. Köpta mekaniska effekter ska fungera som utlovat; inga oväntade extra kostnader. Sabotage endast i minispel, aldrig bevis eller lösning; välj motspelare, mottagaren får veta avsändare. Tomtegröt och snöstorm. Rita-gissa, julcharader och rörelsestyrt Nisserace ingår; rena nöjesmoment tillåts. Opinionskollen sammanställer aktiva misstankar per kategori, inte strykningar, utan namn eller rätt svar; kan sakna majoritet. Slutna finalbud, högsta bud vinner, även två spelare; anonymitet då begränsad.

## Gissning och vinst
Högst två försök per spelare. Gissningar är gratis (beslut 2026-12-20). Första försöket öppnas efter sjätte minispelet; det andra är finalens förseglade slutgissning. Korrekt tidig gissning avslutar spelet. Vid fel offentliggörs antal rätta delar, aldrig kombinationen. Ett fel tidigt utesluter varken finalgissningen eller deltagande i minispel och tomtepengar. Efter tionde minispelet får berättigade spelare lämna alla återstående gissningar (0–2) hemligt före samtidig bedömning. Högst en vinnare: korrekt lösning, därefter högsta kvarvarande saldo vid flera korrekta slutgissningar, därefter utslagsminispel vid lika saldo. Ingen korrekt lösning innebär ingen vinnare. Om alla förbrukat försök spelas ändå tionde minispelet klart.

## Tillstånd och robusthet
Spara hela sessionen i 72 timmar från senaste spelaktivitet även när alla enheter stängts av. Återanslut automatiskt med identitet och framsteg. Manuell paus och återupptagning efter timmar. Vid nätavbrott i tävling pausas alla; återstart kräver att en strikt majoritet av samtliga kvarvarande spelare väljer Starta, inklusive frånkopplade i totalen. Återvändare kan följa pågående tävling som åskådare och återinträda efteråt, undantag per minispel om rättvist. Medspelare berättar missad gemensam information, ingen automatisk sammanfattning. Fysisk förflyttning är inte frånkoppling. Ingen permanent historik, minimera lagring.

## Design och tillgänglighet
Gemensam TV-spelpanel med progression, plats, gemensamma moment och gruppens förflyttning. Mobil privat och responsiv. Tecknad verklighetstrogen stil (beslut 2026-12-19), 30 permanenta nissar, tre karaktärsblad, gemensamma proportioner och ansiktsplacering. Palett och komponenter enligt beslutslogg och docs/design/CHARACTERS.md. Återanvändbart bildbibliotek och DESIGN_SYSTEM.md. NPF-vänligt, stora tryckytor, reducerade animationer. Förinspelade röster, textning, repeterbara instruktioner utan återvisning av tillfälliga ledtrådar i vuxenläge. Separata volymer; TV gemensamt ljud, mobil berättarröst av som standard. Egen traditionellt klingande julsång, säkrade rättigheter och tillgängliga alternativ till ljudledtrådar. Återkommande miljöer enligt beslutsloggen.

## Verifierbara acceptanskriterier
- Två till 30 spelare kan ansluta och spela en hel session från introduktion till avslöjande.
- Testa tidig korrekt gissning, fel tidig gissning följd av finalgissning, samtidig final, lika saldo och ingen vinnare.
- Validator visar flera möjliga lösningar före tionde minispelet och exakt en efter det tionde, för alla giltiga kombinationer.
- Testa privat dataisolering, rättvis ledtrådsfördelning, transaktioner med tomtepengar och att sabotage inte ändrar mysteriet.
- Testa återanslutning, paus, sparad session och tävlingsavbrott på iOS/Android och surfplatta; rörelsesensorer verifieras separat.
- Automatisk mobilwebb-preview och godkännande före merge; TDD och code review.

## Öppna frågor – inga nya beslut
Hosting, gratisnivåer, preview, sessionsidentitet, 72h aktivitetsdefinition/utgång, missade belöningar, inaktivitet, sensorstöd, äldre enheters testmatris. Fotobeskärning och teknisk lagring/radering; aldrig verkliga foton i offentligt repo. Exakt innehåll och jargongurval, morgon/kväll, berättarens ledtrådsroll, runda 2–5 detaljer, Creator/Validator-modell, relationers upplåsning, quiz/matchning, samtalsavbrott, priser, auktioner, lika bud, exakt gissningsavgift och avgiftstidpunkt, UI-navigering, grafiska resurser, kartlayout, ljudlicenser. Fullständig historik och övriga öppna detaljfrågor finns i beslutsloggen; lös endast blockerande frågor inför respektive vertikalt ärende.

## Nästa steg
Granska specifikationen mot beslutsloggen, godkänn planeringen och bryt ned i små vertikala GitHub-ärenden. Inga teknikval låsta. Ingen spelkod i denna ändring.


## 2026-12-18 – Gissningsrespons och ledtrådsprogression
- Godkänt: Validator kontrollerar att ledtrådarna utan gissningsrespons inte ger entydig lösning före tionde minispelet (tidigare femte rundan). Gissningsrespons får taktiskt möjliggöra tidigare lösning. Efter sjätte minispelet (tidigare tredje rundan) får spelare gissa skyldig, föremål, plats och motiv; vid fel offentliggörs endast antalet rätt, aldrig vilka kategorier eller kombinationen.


## 2026-12-18 – Utslagsminispel
Vid delad förstaplats i utslagsminispelet spelas ett nytt utslagsminispel mellan de kvarvarande förstaplacerade spelarna. Upprepa tills en ensam vinnare återstår.


## 2026-12-18 – Kort utslagsomspel
Ett omspel vid lika resultat ska vara en kraftigt förkortad version av utslagsminispelet, aldrig ett helt ordinarie spel eller ett helt minispel i full längd. Endast kvarvarande förstaplacerade deltar. Minimera väntetiden för övriga spelare. Exakt tidsgräns fastställs senare.


Förtydligande: Det korta utslagsomspelet ska använda ett liknande spelmoment som i den aktuella banan, med samma grundmekanik, inte en orelaterad utmaning.



## 2026-12-18 – Gemensam paus och återstart (ersätter tidigare omröstningsregler)
Varje spelare får pausa direkt när som helst. Nätverksavbrott under minispel pausar automatiskt. Separat omröstning ersätts av Starta-knappen. Strikt majoritet av samtliga spelare i sessionen, inklusive frånkopplade, måste välja Starta. Vid otillräckligt antal väntar spelet. Paus är alltid möjlig igen. 


## 2026-12-18 – Frivilligt permanent utträde
Endast spelaren själv får välja Lämna spelet för att permanent lämna sessionen. Övriga får inte avlägsna spelaren. Efter frivilligt utträde räknas majoriteten på kvarvarande spelare. Nätverksavbrott räknas inte som utträde. 


## 2026-12-18 – Nisse kvar vid permanent utträde
När en spelare frivilligt lämnar försvinner spelarens privata ledtrådar, anteckningar, tomtepengar och fördelar ur det aktiva spelet. Nissekaraktären finns kvar i berättelsen och som misstänkt, med oförändrad roll och relationer. Mysteriets handling och låsta lösning får inte ändras. Validator ska beakta att utträde inte får göra mysteriet olösbart; avgörande information ska kunna upptäckas gemensamt.


Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.


## 2026-12-18 – Lösbarhet oberoende av privata ledtrådar
Alla avgörande ledtrådar ska även kunna upptäckas genom gemensamma spelmoment. Privata ledtrådar ger taktiskt försprång men får inte vara nödvändiga för lösningen. Creator ska säkerställa gemensamma vägar till nödvändig information och Validator ska verifiera entydig lösbarhet senast i runda fem utan privata ledtrådar, även vid frivilligt utträde. Tidigare krav på progression gäller fortfarande.


## 2026-12-18 – Finalgissningar (ersätter tidigare begränsning till en slutgissning)
I finalen efter tionde minispelet får varje spelare använda samtliga återstående gissningar (0–2). Alla slutgissningar lämnas hemligt före gemensam bedömning. Ingen återkoppling om antal rätt ges mellan gissningarna eller till övriga spelare under finalgissningen. Tidigare regler om vinst och utslag gäller.



## 2026-12-18 – Reviderad gissningskostnad (ersätter tidigare kostnadsregler)
Tidiga gissningar före finalen kostar en rimlig, relativt låg fast summa tomtepengar, inte hela saldot. Alla återstående gissningar i finalen är kostnadsfria. Tidiga gissningar ger möjlighet till taktisk återkoppling enligt tidigare regler; finalen är förseglad utan återkoppling före avgörandet. Spelarna informeras om kostnader och skillnaden i förväg. Exakt belopp, hantering av otillräckligt saldo och när avgiften dras fastställs vid balansering av tomtepengarna.


## 2026-12-18 – Sessionens livslängd
Sessionen ska kunna återupptas inom 72 timmar från senaste aktivitet i spelet, även om samtliga enheter stängts av. Tiden räknas inte från spelstart. Exakt definition av aktivitet och teknisk utgångshantering återstår.


## 2026-12-18 – Frivilligt foto och radering
Spelare kan välja en förvald nisseprofil utan foto. Spelarfoton raderas när hela spelet avslutas eller sessionen löper ut, inte efter varje delrunda eller delmoment. Foton bevaras under paus. Teknisk lagring och rensning specificeras i TECH_SPEC.


## 2026-12-20 – Förtydligad mysteriedesign och final
- Start och final på torget i byn. Torget är inte en separat elfte plats. Övriga nio platser: Gamla biblioteket, Skogsstigen, Tomteverkstaden, Frusna sjön, Kyrkan, Bastun, Pepparkaksbageriet, Renstallet och Julpostkontoret. Ordningen slumpas.
- Alla får veta vad som hänt vid mysteriets introduktion, utan att någon av de fyra lösningskategorierna avslöjas. VEM: nisse; VAD: föremål som användes; VAR: plats för händelsen; VARFÖR: motiv. Tomteland har en fast bank med åtta föremålsalternativ per spelläge, gemensam för dess scenarier. Creator väljer endast logiskt kompatibla lösningar; illustrationer och ljud återanvänds.
- Barnläget: inga mord, personskador eller mörka motiv. Tokiga missöden och otur, känslostyrda handlingar. Exakt sex motiv: Hade bråttom; Ville bara busa; Ville få en kompis; Var avundsjuk; Ville hjälpa till; Var nyfiken. Samma formulering i uppläsning och svarsalternativ. Vuxenmotivens idébank finns i beslutsloggen, slutligt urval öppet.
- Final på torget: fem minuter öppen diskussion, inledd med frågan ”Vill ni fråga varandra någonting innan vi bestämmer oss?”; därefter högst fem minuter betänketid och hemlig slutgissning. TV visar nedräkning i båda faserna. Röstfasen avslutas automatiskt när alla skickat in sina slutliga svar. Hantering av uteblivna svar och samtal under betänketiden är öppna frågor.
- Granskningsprincip: kontrollera nya förslag mot befintliga beslut och spelmekanik; lös konflikter genom motfrågor innan nya beslut fastställs.
- Öppet: exakt tidpunkt för mysteriets introduktion i relation till första minispelet; tidigare spec anger efter första minispelet. Antalet alternativ får skilja mellan kategorier: tio platser, åtta föremål och sex barnmotiv. Validator kontrollerar svårighetsgrad och lösbarhet istället för lika antal.


## 2026-12-20 – Spridningsgräns för privat information
Identisk privat information får tilldelas högst två unika spelare vid 2–10 deltagare, fyra vid 11–20 och sex vid 21–30. Gränsen gäller sammantaget över bybosamtal, privata ledtrådar och köpta informationsfördelar, inklusive Alibikollen (verifierat giltigt alibi för en nisse). Samma sakuppgift räknas gemensamt även om formulering eller kanal skiljer sig. Upprepad visning eller uppläsning för samma mottagare ökar inte antalet unika mottagare. Gemensamma ledtrådar på TV och muntlig informationsdelning mellan spelare omfattas inte. Avgörande information ska fortsatt kunna upptäckas gemensamt. Acceptans: kontrollera gränserna vid 2, 10, 11, 20, 21 och 30 deltagare samt samma sakuppgift över flera privata kanaler. Öppet: hur deltagarantalet fastställs vid permanent utträde och hur Alibikollens nisse väljs.


## Misstänktpool – samtliga 30 nissar
Samtliga 30 nissar i mysteriets karaktärsbank är möjliga skyldiga oavsett deltagarantal, även nissar utan tilldelad spelare. Mystery Creator väljer en kompatibel skyldig ur hela poolen och Validator samt detektivbok och gissningsvy ska utgå från hela poolen. Endast faktiska deltagare ingår i aktiva spelmoment. Detta ersätter tidigare beslut som begränsade skyldig till deltagande spelares nissar. Exakt 30 visuellt unika unisexnissar utgör den gemensamma karaktärsbanken för spelare och misstänkta. Alla är valbara oavsett kön; ingen könsuppdelad tilldelning. Varierade kläder, frisyrer, färger och personligheter. Samtliga 30 kan vara skyldiga oavsett deltagarantal. Detta ersätter tidigare mål om 60 respektive 32 nissar.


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


## Mobilens signaler och hemligheter

Reglerna gäller alla nuvarande och framtida spelmoment, från anslutning till final.

- **Inkommande samtal.** Bybosamtal ska se ut och kännas som ett vanligt inkommande telefonsamtal i Tomtelands stil, med en tydlig svarsknapp, ringsignal och vibration när den är aktiverad och stöds.
- **Diskret signal.** När spelarna behöver flytta uppmärksamheten till mobilen, exempelvis efter tal på TV:n, ge endast en kort vibration om den är aktiverad och stöds. Spela inget ljud.
- **Sekretess går först.** Om bara en eller några får hemlig information ska ingen telefon ringa eller vibrera för händelsen. När alla får information samtidigt kan alla få samma signal samtidigt, även om innehållet är individuellt. Avslöja aldrig mottagare genom signalens tidpunkt, längd eller mönster.
- **Varje hemlighet kräver ett aktivt val.** Visa bara en neutral uppmaning utan avslöjande namn, bild eller text. Varje spelare måste själv trycka på ”Jag är redo” innan innehållet visas eller läses upp. Visa aldrig privat innehåll på TV:n. Spela aldrig upp hemligheter i högtalarläge. Om privat ljud inte kan säkerställas, erbjud privat läsning efter bekräftelsen.

### Presentationsrundan

Gå igenom reglerna innan första samtalet. Förslag på berättarreplik

> Stäng av ljudlöst läge och slå gärna på vibrationer. När det ringer är det dags att svara. När mobilen bara burrar, ta en titt på den. Har du fått en hemlighet? Se till att ingen annan ser skärmen och tryck på ”Jag är redo”. Håll telefonen mot örat när du lyssnar. Använd aldrig högtalaren.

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

## Roll, plats och samtal med bybor

Tomtebyn har exakt 30 invånare. De 30 nissarna är byborna och har varsin roll i byn. Spelade och ospelade nissar ingår i samma grupp. Spelarna vet från början inte vem som är skyldig.

Rollen ska ge spelarna en ledtråd om vilken plats nissen hör till. Platskopplingen säger i sig inget om var nissen var när händelsen inträffade.

Förslag att pröva i samtalssystemet (#18) — spelaren använder kartan och kända relationer för att själv välja en bybo att ringa. En bybo som arbetar i närheten kan ha sett något. En nära bekant kan känna till nissens vanor. Hur valet görs och vilken information kontakterna ger återstår att besluta.

## Vem kan vara skyldig?

Det finns 30 nissar. Den skyldiga kan vara en nisse som någon spelar eller en nisse som ingen spelar. Lösningen låses vid spelstart. Ingen spelare får veta om den skyldiga finns bland deltagarna, inte ens den som själv spelar den skyldiga nissen. Alla undersöker samma mysterium. Händelsen följer spellägets krav i GAME_SPEC.md; barnläget innehåller inga mord eller personskador.

Nissarna ska vara indelade i kategorier så att frågor under spelets gång kan hjälpa spelarna att avgränsa vilka som är misstänkta. Exakta kategorier återstår att precisera.

## Nissarna ringer under spelet

En spelad nisse får bara ringa andra spelare. När spelet väljer mottagare ska det alltid utesluta spelaren som gestaltar den uppringande nissen.

Spelet låter både spelade och ospelade nissar ringa spelarnas mobiler och lämna information. Samtalet sker i rollfigurens namn utan att spelaren som gestaltar nissen behöver medverka. Mottagaren kan få uppgifter som väcker misstankar om den som ringer. Den spelare som gestaltar nissen får ingen automatisk förhandsinformation om samtalet, misstankarna eller sin eventuella skuld. Spelaren kan själv upptäcka detta genom ledtrådarna precis som alla andra.

En nisse kan ringa oavsett om den är skyldig eller oskyldig. Samtalen följer spelets regler för privata besked, signaler och ”Jag är redo”.

## Belöning i Would you rather
Varje korrekt gissning om en medspelares placering ger 50 tomtepengar till gissaren och 50 till den korrekt gissade spelaren. Totalt 100 per träff. Vid båda träffutfallen får spelaren 100. Detta ersätter tidigare beslut om 100 per person och påverkar inte andra minispels potter.
