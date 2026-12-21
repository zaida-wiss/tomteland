# Spelmotor
Källa: GAME_SPEC.md och docs/DECISIONS.md. Introduktion, tio platser med ett minispel var (första är Would you rather, övriga slumpas) och final; de tio minispelen ersätter de fem huvudrundorna. Motiven och gissningar öppnas efter sjätte minispelet. Gemensam övergång först när alla erforderliga spelare är klara; första tryck går vidare. Vanliga val saknar tidsgräns.
## Regler
Tomtepengar startar på noll (beslut 2026-12-20), tjänas genom prestation och samarbete. Köp och budgivning får inte ge oväntad extra kostnad. Mekaniska effekter fungerar som utlovat. Chansningar kan vilseleda. Opinionskollen sammanställer aktiva markeringar anonymt per kategori; underlag fryses efter runda fem före slutna finalbud.
Högst två gissningar; alla gissningar är gratis (beslut 2026-12-20), korrekt tidig gissning avslutar spelet. Felrespons gemensam: antal rätt, inte kombination. Första försöket öppnas efter sjätte minispelet, det andra är finalens förseglade slutgissning. Fel gissning utesluter inte deltagande i tävlingar. Efter tionde minispelet lämnas samtliga återstående gissningar (0–2) hemligt före samtidig bedömning. Korrekt lösning vinner, vid flera korrekta högsta saldo, vid lika utslagsminispel. Ingen korrekt innebär ingen vinnare. Alla förbrukade försök innebär ändå avslut av tionde minispelet.
## Acceptans
Testa övergångar, samtidiga handlingar, saldo, köp, gissningsgränser, slutgissningar och att lösningen aldrig ändras. Privat information exponeras inte.
## Öppet
Priser, budregler, lika bud, första fel efter sista minispelet, utslagsminispel och exakta moment i rundorna. Inga nya regler beslutade.

## 2026-12-18 – Utslagsminispel
Vid delad förstaplats i utslagsminispelet spelas ett nytt utslagsminispel mellan de kvarvarande förstaplacerade spelarna. Upprepa tills en ensam vinnare återstår.


## 2026-12-18 – Kort utslagsomspel
Ett omspel vid lika resultat ska vara en kraftigt förkortad version av utslagsminispelet, aldrig ett helt ordinarie spel eller ett helt minispel i full längd. Endast kvarvarande förstaplacerade deltar. Minimera väntetiden för övriga spelare. Exakt tidsgräns fastställs senare.


Förtydligande: Det korta utslagsomspelet ska använda ett liknande spelmoment som i den aktuella banan, med samma grundmekanik, inte en orelaterad utmaning.



## 2026-12-18 – Finalgissningar (ersätter tidigare begränsning till en slutgissning)
I finalen efter tionde minispelet får varje spelare använda samtliga återstående gissningar (0–2). Alla slutgissningar lämnas hemligt före gemensam bedömning. Ingen återkoppling om antal rätt ges mellan gissningarna eller till övriga spelare under finalgissningen. Tidigare regler om vinst och utslag gäller.



## 2026-12-18 – Reviderad gissningskostnad (ersätter tidigare kostnadsregler)
Tidiga gissningar före finalen kostar en rimlig, relativt låg fast summa tomtepengar, inte hela saldot. Alla återstående gissningar i finalen är kostnadsfria. Tidiga gissningar ger möjlighet till taktisk återkoppling enligt tidigare regler; finalen är förseglad utan återkoppling före avgörandet. Spelarna informeras om kostnader och skillnaden i förväg. Exakt belopp, hantering av otillräckligt saldo och när avgiften dras fastställs vid balansering av spelekonomin.

## Implementation av #8 – testgränser och antaganden (förslag, inga nya spelregler)
Publikt gränssnitt som testas: `play(game, command)` i `server/src/engine.ts`. Funktionen tar emot ett speltillstånd och ett kommando och returnerar nytt tillstånd, eller `undefined` om kommandot avvisas. Kommandon: `start` med spelarlistan, samt `done`, `next`, `pause`, `resume` och `leave` för en spelare. Servern kopplar kommandona till Socket.IO, sparar tillståndet i sessionsdokumentet och sänder en offentlig vy utan spelaridentiteter i händelsen `game`. Ett integrationstest via Socket.IO täcker kopplingen och att tillståndet överlever omstart.

Testerna täcker: ordningen introduktion, runda 1–5, final; att nästa moment kräver att alla kvarvarande spelare är klara och att första tryck därefter går vidare; omedelbar paus för alla; återstart med strikt majoritet av kvarvarande spelare, frånkopplade inräknade; samt frivilligt utträde som räknar om krav och majoritet.

Antaganden som ägaren kan ändra:
- TV:n startar spelet när 2–30 spelare har anslutit. Därefter tas inga nya platser, men anslutna spelare kan återansluta.
- Varje moment har tills vidare bara en Klar-knapp. Minispel och berättelse fyller momenten i senare ärenden.
- Starta-markeringar nollställs när spelet återupptas. Om ett utträde gör att de kvarvarande markeringarna räcker till majoritet återupptas spelet direkt.
- Automatisk paus vid nätavbrott under minispel ingår i minispelsärendet (#14), eftersom minispel saknas ännu.
- Alla spelkommandon räknas som spelaktivitet och förlänger sessionens 72 timmar.
