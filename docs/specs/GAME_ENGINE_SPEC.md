# Spelmotor
Källa: GAME_SPEC.md och docs/DECISIONS.md. Introduktion, tio platser med ett minispel var (första är Would you rather, övriga slumpas i ordning, beslut 2026-12-23) och final; de tio minispelen ersätter de fem huvudrundorna. Motiven och gissningar öppnas efter sjätte minispelet. Gemensam övergång först när alla erforderliga spelare är klara; första tryck går vidare. Vanliga val saknar tidsgräns.
## Regler
Tomtepengar startar på noll (beslut 2026-12-20), tjänas genom prestation och samarbete. Köp och budgivning får inte ge oväntad extra kostnad. Mekaniska effekter fungerar som utlovat. Chansningar kan vilseleda. Opinionskollen sammanställer aktiva markeringar anonymt per kategori; underlag fryses efter tionde minispelet före slutna finalbud.
Högst två gissningar; alla gissningar är gratis (beslut 2026-12-20), korrekt tidig gissning avslutar spelet. Felrespons gemensam: antal rätt, inte kombination. Första försöket öppnas efter sjätte minispelet, det andra är finalens förseglade slutgissning. Fel gissning utesluter inte deltagande i tävlingar. Efter tionde minispelet lämnas samtliga återstående gissningar (0–2) hemligt före samtidig bedömning. Korrekt lösning vinner, vid flera korrekta högsta saldo, vid lika utslagsminispel. Ingen korrekt: se [ingen löste mysteriet](GISSNING_FINAL_SPEC.md#ingen-löste-mysteriet-i-finalen). Alla förbrukade försök innebär ändå avslut av tionde minispelet.
## Start och Snart minispel
TV:n startar spelet. Spelarna röstar inte om det (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #674.

På Snart minispel har TV:n samma hoppa över-symbol som i övriga lägen, med bekräftelse. Den startar minispelet med dem som har tryckt på gröna luren (”redo”, beslut 2026-12-25, #790). Ingen separat Redo-knapp och ingen nedräkning mellan sista redo och start (minispelets egna nedräkningar ingår i spelet). Luren har en ljudknapp bredvid sig och gäller alla redovyer, och hoppar över det om de är färre än två (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #721.

## Acceptans
Testa övergångar, samtidiga handlingar, saldo, köp, gissningsgränser, slutgissningar och att lösningen aldrig ändras. Privat information exponeras inte.
## Öppet
Första fel efter sista minispelet, utslagsminispel och exakta moment i minispelen. Budregler, lika bud och att auktion saknas efter sista platsen är beslutade 2026-12-22 (#341), se [mobilspecen](MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22).

## Utslagsminispel
Vid lika högsta saldo bland spelare med helt rätt slutgissning slumpas ett av de befintliga minispelen. Bara de lika spelarna deltar, i en kraftigt förkortad version. Blir det oavgjort igen slumpas ett nytt tills en spelare vinner.


## 2026-12-18 – Finalgissningar (ersätter tidigare begränsning till en slutgissning)
I finalen efter tionde minispelet får varje spelare använda samtliga återstående gissningar (0–2). Alla slutgissningar lämnas hemligt före gemensam bedömning. Ingen återkoppling om antal rätt ges mellan gissningarna eller till övriga spelare under finalgissningen. Tidigare regler om vinst och utslag gäller.



## Implementation av #8 – testgränser och antaganden (förslag, inga nya spelregler)
Publikt gränssnitt som testas: `play(game, command)` i `server/src/engine.ts`. Funktionen tar emot ett speltillstånd och ett kommando och returnerar nytt tillstånd, eller `undefined` om kommandot avvisas. Kommandon: `start` med spelarlistan, samt `done`, `next`, `pause`, `resume` och `leave` för en spelare. Servern kopplar kommandona till Socket.IO, sparar tillståndet i sessionsdokumentet och sänder en offentlig vy utan spelaridentiteter i händelsen `game`. Ett integrationstest via Socket.IO täcker kopplingen och att tillståndet överlever omstart.

Testerna täcker: ordningen introduktion, runda 1–5, final (dagens kod; specen har tio minispel); att nästa moment kräver att alla kvarvarande spelare är klara och att första tryck därefter går vidare; omedelbar paus för alla; återstart med strikt majoritet av kvarvarande spelare, frånkopplade inräknade; samt frivilligt utträde som räknar om krav och majoritet.

Antaganden som ägaren kan ändra:
- TV:n startar spelet när 2–30 spelare har anslutit. Därefter tas inga nya platser, men anslutna spelare kan återansluta.
- Varje moment har tills vidare bara en Klar-knapp. Minispel och berättelse fyller momenten i senare ärenden.
- Starta-markeringar nollställs när spelet återupptas. Om ett utträde gör att de kvarvarande markeringarna räcker till majoritet återupptas spelet direkt.
- Automatisk paus vid nätavbrott under minispel ingår i minispelsärendet (#14), eftersom minispel saknas ännu.
- Alla spelkommandon räknas som spelaktivitet och förlänger sessionens 14 dagar.
