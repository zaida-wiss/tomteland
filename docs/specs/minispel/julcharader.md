[Gemensamma regler](README.md)

# Julcharader (#14)
En nisse visar sin privata julfras utan ord, och alla andra gissar på [bildkort i mobilen](#gissa-på-bildkort-beslut-2026-12-26). Upp till 10 spelare finns inga lag. Över 10 visar två lag samtidigt och över 20 tre, och TV:n visar alla ([Lag](#lag-över-tio-spelare-beslut-2026-12-28)). Det rätta svaret visas när charaden är slut, i gul text, så att alla ser vad det var (beslut 2026-12-24, #667). Kortets bild visas bredvid svaret på TV:n (ägaren 2026-12-27, #978 och #981). Gul text är uppmärksamhet i andra hand, enligt [designsystemet](../../design/DESIGN_SYSTEM.md#kanter-fokus-och-uppmärksamhet-beslut-2026-12-23). Den som visar har 10 sekunder att läsa uppdraget, därefter går klockan i 2 minuter (beslut 2026-12-19). [Poängen](#omgångar-och-poäng-beslut-2026-12-27) blir tomtepengar när alla charader är spelade. Är färre än två anslutna när en charad börjar pausas spelet. Vem som visar växlar mellan rundorna. Frasen lottas bland minst 30 [fraser](JULCHARADER_FRASER.md) för vald jargong, utan upprepning. Barn får egna, lättare fraser (beslut 2026-12-23, #558). Det finns 30 per jargong och 30 barnfraser (#561). Inget sabotage eller ledtrådspris i detta nöjesmoment.

Vid paus fryser klockan. Om en deltagare tappar nätet pausas tävlingen automatiskt. Efter återstart får den som fortfarande saknades följa charaden som åskådare. Om den som visar eller sista gissaren saknas vid återstart eller lämnar permanent avslutas charaden utan pris. Under två deltagare går gruppen vidare utan charad.

Mobilen rapporterar när sidan blir dold eller synlig via `visibilitychange`. Om servern har fått signalen att sidan är dold när kontakten bryts fortsätter klockan. Vid återanslutning efter ett sådant appbyte får spelaren direkt fortsätta. Om operativsystemet bryter anslutningen före signalen kan servern inte särskilja ett appbyte från ett nätfel. Detta behöver testas på fysiska enheter i #4.

Poängen följer [lika många poäng i alla spel](README.md#lika-många-poäng-i-alla-spel-ägaren-2026-12-30-1241-1242) (ägaren 2026-12-30). Äldre uppgifter här om pott, belopp eller summan av omgångarna är ersatta.

## Lag över tio spelare (beslut 2026-12-28)
Ägaren: ”endast om man är fler än 10 spelare blir det lag, men då syns två samtidigt på tv, eller 3 om det är över 20”, och ”så ska även charader vara”. Tolkningar som ägaren inte har bekräftat:

- Lagen slumpas när minispelet börjar, så lika stora som möjligt, och märks med form och nummer.
- Varje omgång visar en i varje lag samtidigt, med en egen fras. Lagets gissare får kort efter sitt eget lags fras och gissar bara på den. Den som visar gissar inte.
- Upp till sex i laget turas om i fast ordning, fler lottas som ovan.
- Omgången tar slut när alla anslutna gissare i alla lag har rätt, eller när tiden är ute. Lämnar en som visar utgår det lagets charad den omgången.
- Poäng och tomtepengar räknas som utan lag, över alla spelare.

## Gissa på bildkort (beslut 2026-12-26)
Ersätter att man gissar högt och att den som visar markerar vem som var först. Därmed finns inte heller något val att överklaga eller rösta om (bekräftat av ägaren 2026-12-27). Byggt i [#906](https://github.com/zaida-wiss/tomteland/issues/906).

- De som gissar väljer i sin mobil: 20 kort, barn får 10. Ett kort är den visade frasen, de andra lottas ur samma fraslista.
- Under varje kort finns en liten högtalarsymbol som läser upp frasen med nissrösten (ägaren 2026-12-27, [#928](https://github.com/zaida-wiss/tomteland/issues/928)). Den är en egen knapp: att lyssna gissar aldrig och ger aldrig lås. Ljudet stoppas när korten försvinner.
- Fel tryck låser den spelaren i 10 sekunder. Under låset syns inga alternativ, bara att svaret var fel och hur länge det är kvar (ägaren 2026-12-27).
- Varje kort visar en bild och frasen (ägaren 2026-12-27). Tills bilden finns visas en enkel symbol. Bilden läggs in som `web/public/charader/<lista>-<nr>.webp` (512 × 512), utan kodändring. `<lista>` är `family`, `traditional`, `playful` eller `child`, och `<nr>` är frasens nummer i [fraslistan](JULCHARADER_FRASER.md) med två siffror, till exempel `child-05.webp` för ”En katt”. Prompter finns i [bildprompterna](JULCHARADER_BILDPROMPTAR.md).
- Charaden pågår tills alla anslutna gissare har valt rätt, eller tiden är ute (ägaren 2026-12-27). En frånkopplad väntas aldrig in. Den som har gissat rätt ser det och väntar.
- Det går att trycka först när klockan går, alltså efter läsningen (tolkning).
- TV:n visar under charaden vilka som har gissat rätt, med ansikte och namn i den ordning de tryckte. Efteråt visar TV:n ett kort per val, rätt svar först, med bild, text och nissarna som valde det under, tills alla har tryckt Klar. Upp till tre på samma val visas som hela nissar med namn, de rätta med sina poäng och ingen totalsumma (ägaren 2026-12-28, #1103); fler än tre visas bara som ansikten (ägaren 2026-12-27, #1047). Mobilen visar bara det egna resultatet och ”Titta på TV:n” (#981). TV:n kan gå vidare. Sedan börjar nästa charad. Efter den sista kommer [resultatlistan](README.md#resultat-och-poäng-beslut-2026-12-24).

Ljudknappen på bildkorten visas bara för den som spelar som barn (ägaren 2026-12-30, [#1194](https://github.com/zaida-wiss/tomteland/issues/1194)).

## Omgångar och poäng (beslut 2026-12-27)
Ägaren: ”ja, laget får 50 en gång per charad, och resultatlistan räknar ihop alla charaderomgångerna, pengarna delas ut efteråt. Här behöver det inte längre vara charader i lag, eftersom man nu får gissa via en knapp. Den som visar charadern skall få lika mycket som den som fått högst poäng.” Ersätter lagen (#554, #771), potten och direktutdelningen (#905). Byggt i [#974](https://github.com/zaida-wiss/tomteland/issues/974).

- Alla gissar för sig själva och får poäng för en rätt gissning en gång per charad. Hur många beror på [tiden](#poäng-på-tid-ägaren-2026-12-30-1218).
- Poängen summeras över alla charader. Tomtepengarna delas ut när minispelet är slut.
- Den som har visat får lika mycket som den gissare som fått mest (tolkning: det ersätter de egna gissningspoängen, det läggs inte ihop).
- Hoppar TV:n över minispelet delas det som hittills är intjänat ut. Den som har lämnat får inget (tolkning).
- Ingen vinnare utses och inget utslag spelas.

### Poäng på tid (ägaren 2026-12-30, #1218)
Den som gissar rätt får poäng efter hur snabbt det gick: 80 direkt när klockan går, ett poäng mindre varannan sekund och 20 när tiden är slut. Se [poäng på tid](README.md#poäng-på-tid-ägaren-2026-12-30-1218). Ersätter ordningspoängen 80, 70, 60 (#1201).

- Fel kort eller inget rätt svar ger 0. Fel tryck före det rätta drar inget, men tar tid.
- Tiden är den servern tar emot det rätta trycket. Ett rätt svar går inte att ändra.
- Över tio spelare gäller samma klocka i alla lag, och ordningen spelar ingen roll.
- Den som visar får hälften av bästa gissarens poäng i den charaden. Alla charader läggs ihop och delas på det man hade chansen till, där en charad man visar räknas som en halv. Högst 80 ([#1397](https://github.com/zaida-wiss/tomteland/issues/1397), 2027-01-01).
- TV:ns resultat visar var och ens poäng, mobilen den egna.

### Antal charader och vem som visar
Minst sex charader, och fler när det behövs för att alla ska få visa (ägaren 2026-12-30, [alla får köra](README.md#alla-får-köra-ägaren-2026-12-30-1288); ägaren 2026-12-27: ”Alla minispel skall vara i flera turer/omgångar. 6 omgångar.”, [#1011](https://github.com/zaida-wiss/tomteland/issues/1011)). Hur de fördelas är en tolkning:

- Upp till 6 spelare turas om i fast ordning, flera varv.
- Vid 2 och 3 spelare visar alla lika ofta, även den som inte gärna står i centrum (#577).
- Vid 4 och 5 spelare går de extra charaderna först till dem som inte är skyddade enligt nedan.
- Från 7 spelare lottas sex olika.
- Den som enligt svaren i [Would you rather](would-you-rather.md#från-svar-till-lag-och-roller) inte gärna står i centrum lottas bara om ingen annan som inte visat finns kvar (#556). Det gäller den som inte valde ”stå i centrum”-svaret (Extraversion) i någon av de åtta frågorna. Den som lottas kan slippa med [Friköp](../MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22) innan charaden visas. Då lottas en ny person i samma lag (#557, [detaljerna](../FORDELAR_SPEC.md#friköp-tolkningar-2026-12-30-ej-bekräftade-494-och-557)). Det går inte att betala sig fri från lotten.
- [Peka ut](../PEKA_UT_SPEC.md) går före lotten och skyddet: den utpekade visar den första charaden.
- Den som lämnar visar inte och får inga poäng. Charaden hen visade avbryts.
