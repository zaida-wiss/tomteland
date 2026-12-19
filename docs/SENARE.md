# Senare: idéer och val som vi kan skapa och förbättra efteråt

Det här är inte beslut för nuvarande bygge. Det som står här är pausat eller önskat till senare. Flytta en post till `docs/DECISIONS.md` först när ägaren uttryckligen godkänner den.

## Jargongval på förstasidan (pausat 2026-12-19)
Tidigare kunde gruppen välja jargong i lobbyn: Barnvänligt, Traditionellt eller Busigt, och valet visades som en liten text under spelet. Ägaren vill ta bort det från förstasidan när spelet ställs in och spara det till senare. Spelet startar nu alltid med den traditionella tonen och visar ingen tonetikett.
- **Kvar i koden:** servern och spelmotorn stöder fortfarande ton (`family`, `traditional`, `playful`) och blir bara aktiverade om klienten skickar ett val. Berättelseblock och minispel har fortfarande variationer per ton.
- **Om det tas tillbaka:** vilken skärm det ska sitta på (inte förstasidan, kanske som symbol i lobbyn?), om Barnvänligt ska ha enklare mysterier, och om berättarens klipp ska finnas i flera toner.
- **Tidigare beslut:** se ”Jargong och svårighetsgrad” och ”Jargonganpassade minispel” i `docs/DECISIONS.md`. De gäller som bakgrund men är inte i bruk i gränssnittet just nu.

## Andra idéer till senare
- Små symboler i ramens marginal (föreslagna muntligt 2026-12-19): ljud av/på så alla ser om berättaren hörs, en tydlig paussymbol, en nedräkningsring för omröstningar och minispel, och en diskret anslutningsikon som bara varnar när någon tappar kontakten. Att bekräfta av ägaren.
- Lobbyns knapp ”Ring i klockan” och räknarna Mobiler/Klockslag är en anslutningstest. Gör den till en liten klocksymbol eller göm den. Att bekräfta av ägaren.
- Målade och rörliga tillgångar, en riktig alv och dess namn (#85).
