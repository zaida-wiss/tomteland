# Minispel
Källa: GAME_SPEC.md och docs/DECISIONS.md. Tio minispel, ett per plats, alla olika; Would you rather är första, övriga slumpas till platserna (beslut 2026-12-20). Pott på 50 tomtepengar per spelare delas ut efter hela minispelet. Rita-gissa, julcharader och rörelsestyrt Nisserace på skridskor ingår. Jargong styr urval och svårighet. Rena nöjesmoment tillåts. Diskreta observationsledtrådar får förekomma, inte som vinstpris; nödvändig information får inte permanent förloras. Vinnare belönas med tomtepengar. Före föremålsbud ges antydan om nästa tävling, inte full instruktion.
Sabotage: tomtegröt och snöstorm; välj motspelare, mottagaren vet avsändaren. Påverkar endast minispel, aldrig bevis eller lösning. Varje minispel definierar regler, deltagare, tidsgräns, resultat, belöning, återinträde och tillåtna effekter (föreslaget kontrakt).
## Acceptans
Testa 2–30 spelare, resultat, belöning, sabotageisolering, avbrott och återinträde. Verifiera rörelsesensorer på iOS/Android.
## Öppet
Detaljerade tävlingsregler, styrning, belopp, lika resultat och sensorfallback.

## 2026-12-18 – Kort utslagsomspel
Ett omspel vid lika resultat ska vara en kraftigt förkortad version av utslagsminispelet, aldrig ett helt ordinarie spel eller ett helt minispel i full längd. Endast kvarvarande förstaplacerade deltar. Minimera väntetiden för övriga spelare. Exakt tidsgräns fastställs senare.


Förtydligande: Det korta utslagsomspelet ska använda ett liknande spelmoment som i den aktuella banan, med samma grundmekanik, inte en orelaterad utmaning.


Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.

## Testgränser för #14
- Spelmotorns `play` och `view` verifierar regler, tillåtna kommandon, privat information, klocka, resultat och tomtepengar.
- Socket.IO testar gemensam start, nätavbrott, återanslutning och serverns klocka med TV och 2–30 spelare.
- Playwright provar vad deltagarna faktiskt ser och kan göra på TV:n och mobilerna i Chromium. Fysiska enheter testas separat.

## Julcharader (#14)
En nisse visar sin privata julfras utan ord, övriga gissar högt. Den som visar markerar vem som först gissade rätt. Vinnaren får en tomtepeng. Servern avslutar charaden efter 45 sekunder utan pris om ingen markerats. Vem som visar växlar mellan rundorna. Frasen lottas bland fem fraser för vald jargong utan upprepning. Inget sabotage eller ledtrådspris i detta nöjesmoment.

Vid paus fryser klockan. Om en deltagare tappar nätet pausas tävlingen automatiskt. Efter återstart får den som fortfarande saknades följa charaden som åskådare. Om den som visar eller sista gissaren saknas vid återstart eller lämnar permanent avslutas charaden utan pris. Under två deltagare går gruppen vidare utan charad.

Mobilen rapporterar när sidan blir dold eller synlig via `visibilitychange`. Om servern har fått signalen att sidan är dold när kontakten bryts fortsätter klockan. Vid återanslutning efter ett sådant appbyte får spelaren direkt fortsätta. Om operativsystemet bryter anslutningen före signalen kan servern inte särskilja ett appbyte från ett nätfel. Detta behöver testas på fysiska enheter i #4.

## Före start
TV:n visar Snart minispel och vilka som saknas. Varje mobil visar Redo och försöker vibrera eller spela en signal. Alla aktiva spelare måste vara redo innan klockan börjar gå. Alternativt kan redo spelare uttryckligen välja Starta ändå. Det kräver en strikt majoritet av alla kvarvarande spelare, inklusive frånkopplade. Den som inte är redo vid sådan start får följa charaden som åskådare. En mobil som tappar kontakten före start behöver bekräfta på nytt.
