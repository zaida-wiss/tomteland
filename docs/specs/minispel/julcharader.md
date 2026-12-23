[Gemensamma regler](README.md)

# Julcharader (#14)
En nisse visar sin privata julfras utan ord, och det egna laget gissar högt. Vid 2 och 3 spelare gissar alla övriga. Den som visar markerar vem som först gissade rätt. Den som visar har 10 sekunder att läsa uppdraget, därefter går klockan i 2 minuter (beslut 2026-12-19). Hela minispelet har en gemensam pott på 50 tomtepengar per spelare som delas ut när det är slut (beslut 2026-12-20). Dagens kod delar i stället ut ett provvärde direkt efter varje charad. Vem som visar växlar mellan rundorna. Frasen lottas bland minst 30 [fraser](JULCHARADER_FRASER.md) för vald jargong, utan upprepning. Barn får egna, lättare fraser (beslut 2026-12-23, #558). I dag finns fem per jargong. Inget sabotage eller ledtrådspris i detta nöjesmoment.

Vid paus fryser klockan. Om en deltagare tappar nätet pausas tävlingen automatiskt. Efter återstart får den som fortfarande saknades följa charaden som åskådare. Om den som visar eller sista gissaren saknas vid återstart eller lämnar permanent avslutas charaden utan pris. Under två deltagare går gruppen vidare utan charad.

Mobilen rapporterar när sidan blir dold eller synlig via `visibilitychange`. Om servern har fått signalen att sidan är dold när kontakten bryts fortsätter klockan. Vid återanslutning efter ett sådant appbyte får spelaren direkt fortsätta. Om operativsystemet bryter anslutningen före signalen kan servern inte särskilja ett appbyte från ett nätfel. Detta behöver testas på fysiska enheter i #4.

## Lag och omgångar
- Två lag vid 4 och 5 spelare, tre lag från 6. Aldrig fler än tre: är man många blir lagen större (beslut 2026-12-23, #240). Vid 2 och 3 spelare spelar man var för sig, enligt [Spelarantal](../SPELARANTAL_SPEC.md).
- Lagen slumpas så lika stora som möjligt, och så att varje lag får minst en som är okej med att visa. De som inte gärna står i centrum sprids så jämnt som möjligt mellan lagen. Ägaren: lagindelningen är väldigt viktig (beslut 2026-12-23, #240).
- Alla lag får två omgångar, så antalet omgångar är antalet lag gånger två (beslut 2026-12-20). Tre lag ger sex omgångar, ungefär 13 minuter.
- Det lottas vem i laget som visar. Alla behöver inte visa en charad (beslut 2026-12-23, #240).
- Den som enligt svaren i [Would you rather](would-you-rather.md#från-svar-till-lag-och-roller) inte gärna står i centrum ska inte behöva visa. Det lottas bland de andra i laget (beslut 2026-12-23, #240). Det gäller den som inte valde ”stå i centrum”-svaret (Extraversion) i någon av de åtta frågorna (beslut 2026-12-23, #240). Räcker de som är okej med att visa inte till alla lag lottas det ändå bland alla i laget, och den som lottas måste visa (beslut 2026-12-23, #240, bekräftat av ägaren). Alla andra i laget har lika stor chans i lotten, oavsett hur många ”stå i centrum”-svar de har valt (beslut 2026-12-23, #240). Den som lottas kan slippa med [Friköp](../MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22). Då lottas en ny person i samma lag (beslut 2026-12-23, #240).
- Lagets andra charad visas av någon annan än den första. Det lottas i första hand bland de andra som är okej med att visa. Finns ingen sådan lottas det bland övriga i laget (beslut 2026-12-23, #240).
- [Peka ut](../PEKA_UT_SPEC.md) går före lotten och skyddet: även den som inte gärna står i centrum kan bli utpekad och får då göra charaden, enligt reglerna för Peka ut (beslut 2026-12-23, #240).
- Bara det egna laget gissar (beslut 2026-12-20).
