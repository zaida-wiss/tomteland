# TV och mobil
Källa: GAME_SPEC.md, docs/DECISIONS.md, GLOSSARY.md och docs/design/CHARACTERS.md. Gemensam TV-spelpanel visar progression, aktuell plats, förflyttning och gemensamma moment. Privat mobil detektivbok med separata geografiska kartor och relationskartor, karaktärer, bevis, anteckningar och misstankar. Stryk nissar, föremål, platser och upplåsta motiv; misstankegraden som fem märken i en lista per kategori som scrollas neråt, med samma design i alla flikar (beslut 2026-12-24). Egen aggregerad misstankemätare live, utan mekanisk effekt. Privat samtalsuppspelning, [så många gånger man vill](MOBIL_SPEC.md#så-hörs-ett-samtal-beslut-2026-12-30). Mobil berättarröst av som standard.
30 unika nissar, slump utan dubbletter, spelarens egen foto syns genom hela spelet, aldrig som platshållare (beslut 2026-12-24). Tecknad verklighetstrogen stil (beslut 2026-12-19; ersätter 3D-sagostilen, se docs/design/DESIGN_SYSTEM.md), gemensamma grafiska delar, julröd #8B1E20, grangrön #234B35, guld #D4A64A, trä #59351F, pergament #F3DEB3, vinternatt #142C50. Stora tryckytor, reducerad rörelse, relationstyper även utan färg. Separata ljudvolymer, textning och repeterbara instruktioner utan att återvisa tillfälliga ledtrådar i vuxenläge. Gemensamt ljud på TV.

## Acceptans
Testa mobil, surfplatta och TV, privat dataisolering, responsiv spelpanel, tillgänglighet, foto utan AI i spelläge och mobilpreview.

## Öppet
Samtycke, beskärning, teknisk radering, övriga flikar utöver anteckningar, misstänkta och relationer, kartlayout, kontraster, typsnitt, ljudutgång och grafiska resurser. DESIGN_SYSTEM.md och bildbibliotek tas fram separat.

Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.

## Spelarens bild
Spelare kan välja en förvald nisseprofil utan foto. Spelarens egen bild skickas till servern så att den syns genom hela spelet, i portalen, i kön och på TV:n. Den visas aldrig som tillfällig platshållare (beslut 2026-12-24, ersätter beslutet 2026-12-22). När bilder tas bort står i [sessionen](SESSION_SPEC.md#spelarens-bild).

## Bara minispel (beslut 2026-12-27, #816)
TV:n har två val i lobbyn och sedan en meny med en ruta per minispel. Mobilen har inga knappar i menyn. Se [skärmarna](SPELORDNING_SPEC.md#skärmarna-beslut-2026-12-27-816).
