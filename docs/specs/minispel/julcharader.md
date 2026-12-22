[Gemensamma regler](README.md)

# Julcharader (#14)
En nisse visar sin privata julfras utan ord, övriga gissar högt. Den som visar markerar vem som först gissade rätt. Den som visar har 10 sekunder att läsa uppdraget, därefter går klockan i 2 minuter (beslut 2026-12-19). Hela minispelet har en gemensam pott på 50 tomtepengar per spelare som delas ut när det är slut (beslut 2026-12-20). Dagens kod delar i stället ut ett provvärde direkt efter varje charad. Vem som visar växlar mellan rundorna. Frasen lottas bland fem fraser för vald jargong utan upprepning. Inget sabotage eller ledtrådspris i detta nöjesmoment.

Vid paus fryser klockan. Om en deltagare tappar nätet pausas tävlingen automatiskt. Efter återstart får den som fortfarande saknades följa charaden som åskådare. Om den som visar eller sista gissaren saknas vid återstart eller lämnar permanent avslutas charaden utan pris. Under två deltagare går gruppen vidare utan charad.

Mobilen rapporterar när sidan blir dold eller synlig via `visibilitychange`. Om servern har fått signalen att sidan är dold när kontakten bryts fortsätter klockan. Vid återanslutning efter ett sådant appbyte får spelaren direkt fortsätta. Om operativsystemet bryter anslutningen före signalen kan servern inte särskilja ett appbyte från ett nätfel. Detta behöver testas på fysiska enheter i #4.

## Lag och omgångar
Lagen slumpas så lika stora som möjligt. Alla lag får två omgångar, så antalet omgångar är antalet lag gånger två (beslut 2026-12-20). Öppet: hur långt spelet får bli vid många lag.
