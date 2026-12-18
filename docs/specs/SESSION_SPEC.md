# Session och synkronisering
Källa: GAME_SPEC.md och docs/DECISIONS.md. Kontofri webbstart, QR eller länk, ingen manuell kod i MVP. TV och 2–4 mobiler/surfplattor; framtida 30. Tillfällig identitet och automatisk återanslutning med bevarade framsteg. Hela sessionen sparas 72 timmar även om alla enheter stängs av. Ingen permanent mysterihistorik. Manuell paus och återupptagning efter timmar.
Vid nätavbrott under tävling pausas alla, anslutna röstar om att vänta eller fortsätta, majoritet avgör. Återvändare följer som åskådare tills tävlingen slutar, med rättvisa undantag per minispel. Medspelare berättar missad gemensam information. Fysisk förflyttning är inte frånkoppling. TV kan återansluta.
## Acceptans
Testa avbrott, omladdning, återanslutning, identitet, privat dataisolering, samtidiga kommandon, sparad session och paus. Äldre iOS/Android och surfplattor. Kostnadsfri drift, mobilpreview före merge.
## Öppet
Hosting, lagring, identitetsmekanism, 72h startpunkt, utgång, pausbehörighet, lika röster, uteblivna röster, missade belöningar och testmatris. Teknik ej låst.