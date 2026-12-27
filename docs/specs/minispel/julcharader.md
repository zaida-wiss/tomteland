[Gemensamma regler](README.md)

# Julcharader (#14)
En nisse visar sin privata julfras utan ord, och det egna laget gissar på [bildkort i mobilen](#gissa-på-bildkort-beslut-2026-12-26). Vid 2 och 3 spelare gissar alla övriga. Det rätta svaret visas direkt efter gissningen, i gul text, så att alla ser vad det var (beslut 2026-12-24, #667). Gul text är uppmärksamhet i andra hand, enligt [designsystemet](../../design/DESIGN_SYSTEM.md#kanter-fokus-och-uppmärksamhet-beslut-2026-12-23). Den som visar har 10 sekunder att läsa uppdraget, därefter går klockan i 2 minuter (beslut 2026-12-19). Poängen delas ut direkt vid [rätt gissning](#poäng-beslut-2026-12-26). Ett lag som tappat nätet när dess omgång börjar pausar spelet. Vem som visar växlar mellan rundorna. Frasen lottas bland minst 30 [fraser](JULCHARADER_FRASER.md) för vald jargong, utan upprepning. Barn får egna, lättare fraser (beslut 2026-12-23, #558). Det finns 30 per jargong och 30 barnfraser (#561). Inget sabotage eller ledtrådspris i detta nöjesmoment.

Vid paus fryser klockan. Om en deltagare tappar nätet pausas tävlingen automatiskt. Efter återstart får den som fortfarande saknades följa charaden som åskådare. Om den som visar eller sista gissaren saknas vid återstart eller lämnar permanent avslutas charaden utan pris. Under två deltagare går gruppen vidare utan charad.

Mobilen rapporterar när sidan blir dold eller synlig via `visibilitychange`. Om servern har fått signalen att sidan är dold när kontakten bryts fortsätter klockan. Vid återanslutning efter ett sådant appbyte får spelaren direkt fortsätta. Om operativsystemet bryter anslutningen före signalen kan servern inte särskilja ett appbyte från ett nätfel. Detta behöver testas på fysiska enheter i #4.

## Gissa på bildkort (beslut 2026-12-26)
Ersätter att man gissar högt och att den som visar markerar vem som var först. Därmed finns inte heller något val att överklaga eller rösta om (bekräftat av ägaren 2026-12-27). Byggt i [#906](https://github.com/zaida-wiss/tomteland/issues/906).

- De som gissar väljer i sin mobil: 20 kort, barn får 10. Ett kort är den visade frasen, de andra lottas ur samma fraslista.
- Under varje kort finns en liten högtalarsymbol som läser upp frasen med nissrösten (ägaren 2026-12-27, [#928](https://github.com/zaida-wiss/tomteland/issues/928)). Den är en egen knapp: att lyssna gissar aldrig och ger aldrig lås. Ljudet stoppas när korten försvinner.
- Fel tryck låser den spelaren i 10 sekunder. Under låset syns inga alternativ, bara att svaret var fel och hur länge det är kvar (ägaren 2026-12-27).
- Varje kort visar en bild och frasen (ägaren 2026-12-27). Tills bilden finns visas en enkel symbol. Bilden läggs in som `web/public/charader/<lista>-<nr>.webp` (512 × 512), utan kodändring. `<lista>` är `family`, `traditional`, `playful` eller `child`, och `<nr>` är frasens nummer i [fraslistan](JULCHARADER_FRASER.md) med två siffror, till exempel `child-05.webp` för ”En katt”. Prompter finns i [bildprompterna](JULCHARADER_BILDPROMPTAR.md).
- Första rätta trycket vinner och avslutar omgången direkt. Går tiden ut vinner ingen.
- Det går att trycka först när klockan går, alltså efter läsningen (tolkning).
- Svaret och vem som valde rätt först visas medan nästa omgång förbereds.

## Poäng (beslut 2026-12-26)
Ersätter potten på 50 tomtepengar per spelare, även fördelningen efter placering vid 2 och 3 spelare. Byggt i [#905](https://github.com/zaida-wiss/tomteland/issues/905). Poängen kommer direkt vid rätt tryck.

- Vid varje rätt gissning får hela laget, även den som visade, 50 tomtepengar var, direkt.
- Vid 2 och 3 spelare får den som visade och den som gissade rätt 50 var.
- Tolkning: redan utdelade poäng ligger kvar om TV:n hoppar över resten. Utslaget avgör bara vem som vinner minispelet, och rätta gissningar där ger också 50.

## Lag och omgångar
- Lagen spelar i ordningen 1, 2, 3, 1, 2, 3. Ett lag med en enda kvar hoppar över sina omgångar. Den som lämnar får inga fler poäng.
- Två lag från 6 spelare och tre lag från 9 (beslut 2026-12-24, #771, ersätter #240 för charader). Aldrig fler än tre lag. Vid 2 och 3 spelare spelar man var för sig, enligt [Spelarantal](../SPELARANTAL_SPEC.md). Då visar alla två charader var, även den som inte gärna står i centrum. Både den som visar och den som gissar rätt först får ett poäng, och flest poäng vinner. Två spelare får alltid lika, utan utslagsspel (beslut 2026-12-23, #240).
- Vid 2 och 3 spelare (#577, beslut enligt rekommendation, delegerat av ägaren 2026-12-26):
  - Man visar i tur och ordning, två varv. Alla andra gissar.
  - TV:n visar varje nisses poäng på samma sätt som lagen i lagspelet, med symbol, namn och vem som visar. Mobilen visar den egna poängen.
  - TV:n visar under spelet och efter sista charaden varje nisses poäng och tomtepengar, och mobilen det egna beloppet.
- Lagen slumpas så lika stora som möjligt, och så att varje lag får minst en som är okej med att visa. De som inte gärna står i centrum sprids så jämnt som möjligt mellan lagen. Ägaren: lagindelningen är väldigt viktig (beslut 2026-12-23, #240).
- Alla lag får två omgångar, så antalet omgångar är antalet lag gånger två (beslut 2026-12-20). Tre lag ger sex omgångar, ungefär 13 minuter.
- Från 6 spelare spelas det i två lag, och från 9 spelare i tre lag. Varje lag får två charader totalt, och bara en person per omgång visar. Det gäller även när det är upp till 30 spelare. Vid 2–4 spelare gäller det ovan (beslut 2026-12-24, #771).
- Det lottas vem i laget som visar. Alla behöver inte visa en charad (beslut 2026-12-23, #240).
- Den som enligt svaren i [Would you rather](would-you-rather.md#från-svar-till-lag-och-roller) inte gärna står i centrum ska inte behöva visa. Det lottas bland de andra i laget (beslut 2026-12-23, #240). Det gäller den som inte valde ”stå i centrum”-svaret (Extraversion) i någon av de åtta frågorna (beslut 2026-12-23, #240). Räcker de som är okej med att visa inte till alla lag lottas det ändå bland alla i laget, och den som lottas måste visa (beslut 2026-12-23, #240, bekräftat av ägaren). Alla andra i laget har lika stor chans i lotten, oavsett hur många ”stå i centrum”-svar de har valt (beslut 2026-12-23, #240). Den som lottas kan slippa med [Friköp](../MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22). Då lottas en ny person i samma lag (beslut 2026-12-23, #240).
- Lagets andra charad visas av någon annan än den första. Det lottas i första hand bland de andra som är okej med att visa. Finns ingen sådan lottas det bland övriga i laget (beslut 2026-12-23, #240).
- [Peka ut](../PEKA_UT_SPEC.md) går före lotten och skyddet: även den som inte gärna står i centrum kan bli utpekad och får då göra charaden, enligt reglerna för Peka ut (beslut 2026-12-23, #240).
- Bara det egna laget gissar (beslut 2026-12-20).
