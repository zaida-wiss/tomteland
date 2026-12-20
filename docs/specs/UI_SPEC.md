# TV och mobil
Källa: GAME_SPEC.md, docs/DECISIONS.md, GLOSSARY.md och docs/design/CHARACTERS.md. Gemensam TV-spelpanel visar progression, aktuell plats, förflyttning och gemensamma moment. Privat mobil detektivbok med separata geografiska kartor och relationskartor, karaktärer, bevis, ledtrådar, anteckningar och misstankar. Stryk nissar, föremål, platser och upplåsta motiv; dragbar misstankeskala med tillgängligt alternativ. Egen aggregerad misstankemätare live, utan mekanisk effekt. Privat samtalsuppspelning, två lyssningar, missat samtal förbrukar första. Mobil berättarröst av som standard.
30 unika nissar, slump utan dubbletter, foto endast i faktisk session, fiktiva platshållare i utveckling. Tecknad verklighetstrogen stil (beslut 2026-12-19; ersätter 3D-sagostilen, se docs/design/DESIGN_SYSTEM.md), gemensamma grafiska delar, julröd #8B1E20, grangrön #234B35, guld #D4A64A, trä #59351F, pergament #F3DEB3, vinternatt #142C50. Stora tryckytor, reducerad rörelse, relationstyper även utan färg. Separata ljudvolymer, textning och repeterbara instruktioner utan att återvisa tillfälliga ledtrådar i vuxenläge. Gemensamt ljud på TV.
## Acceptans
Testa mobil, surfplatta och TV, privat dataisolering, responsiv spelpanel, tillgänglighet, foto utan AI i spelläge och mobilpreview.
## Öppet
Samtycke, beskärning, teknisk radering, övriga flikar utöver anteckningar, misstänkta och relationer, kartlayout, kontraster, typsnitt, ljudutgång och grafiska resurser. DESIGN_SYSTEM.md och bildbibliotek tas fram separat.

Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.



## 2026-12-18 – Reviderad gissningskostnad (ersätter tidigare kostnadsregler)
Tidiga gissningar före finalen kostar en rimlig, relativt låg fast summa tomtepengar, inte hela saldot. Alla återstående gissningar i finalen är kostnadsfria. Tidiga gissningar ger möjlighet till taktisk återkoppling enligt tidigare regler; finalen är förseglad utan återkoppling före avgörandet. Spelarna informeras om kostnader och skillnaden i förväg. Exakt belopp, hantering av otillräckligt saldo och när avgiften dras fastställs vid balansering av spelekonomin.


## 2026-12-18 – Frivilligt foto och radering
Spelare kan välja en förvald nisseprofil utan foto. Spelarfoton raderas när hela spelet avslutas eller sessionen löper ut, inte efter varje delrunda eller delmoment. Foton bevaras under paus. Teknisk lagring och rensning specificeras i TECH_SPEC.

## Fast mobilvy i hela spelet

Från anslutning till final ska mobilvyn ligga still i alla nuvarande och framtida lägen, inklusive berättarläge, spelläge, gissningsläge och röstningsläge. Hela den aktuella vyn ska rymmas på skärmen. Spelaren ska kunna se all nödvändig information och nå alla val och kontroller utan att skrolla i sidled eller höjdled. Det gäller även inne i paneler. När innehållet blir omfattande delas det upp i flikar. I spelboken växlar spelaren exempelvis mellan Anteckningar, Misstänkta och Relationer. Bevara inmatning vid flikbyte.

I Would you rather ska frågan, fem svar, den svarta startplatsen, båda nissarna och Klar synas på samma yta. Båda nissarna dras till samma fem svar. Att dra en nisse får aldrig flytta sidan. Använd inga separata flikar för placeringarna.

Verifiera på små och stora mobilskärmar med långa svar, synliga webbläsarfält och öppet tangentbord där text matas in. Anpassa layouten efter tillgänglig yta. Dölj inget innehåll för att slippa skrollning och behåll tillgänglig förstoring.

## Spelarens namn och nissens utseende före spelstart

- I mobilens inställningar skriver spelaren sitt riktiga namn i ett eget fält. Det hålls åtskilt från nissenamnet.
- Spelaren väljer nissenamn ur spelets befintliga lista eller slumpar ett ledigt namn från samma lista. Fritext för nissenamn tas bort. Två spelare får inte ha samma nissenamn i samma rum.
- Spelaren kan slumpa om nissens utseende oberoende av namnen. Välj endast lediga utseenden. Servern ska förhindra dubbletter även när två spelare slumpar samtidigt. Behåll valen vid återanslutning.
- I presentationsrundan visas spelarens riktiga namn följt av nissenamnet inom citattecken, exempelvis **Kim ”Kanel-Nisse”**.
- Varje nisse får en slumpad roll i tomtebyn före presentationen. Visa rollen tillsammans med båda namnen. Rollen ska vara avgörande för hur spelet utvecklas. Exakt hur rollen påverkar spelet återstår att besluta.
