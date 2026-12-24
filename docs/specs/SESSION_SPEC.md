# Session och synkronisering
Källa: GAME_SPEC.md och docs/DECISIONS.md. Kontofri webbstart, QR, länk eller spelnummer. TV och 2–30 mobiler/surfplattor. Tillfällig identitet och automatisk återanslutning med bevarade framsteg. Sparade spel som inte avslutats finns kvar i 14 dagar, även om alla enheter stängs av (beslut 2026-12-24). Ingen permanent mysterihistorik. Manuell paus och återupptagning efter timmar.
Vid nätavbrott under tävling pausas alla, återstart kräver att en strikt majoritet av samtliga kvarvarande spelare väljer Starta, inklusive frånkopplade i totalen. Återvändare följer som åskådare tills tävlingen slutar, med rättvisa undantag per minispel. Medspelare berättar missad gemensam information. Fysisk förflyttning är inte frånkoppling. TV kan återansluta.
## Acceptans
Testa avbrott, omladdning, återanslutning, identitet, privat dataisolering, samtidiga kommandon, sparad session och paus. Äldre iOS/Android och surfplattor. Kostnadsfri drift, mobilpreview före merge.
## Öppet
Hosting, lagring, identitetsmekanism, aktivitetsdefinition, utgång, missade belöningar och testmatris. Teknik ej låst.


## 2026-12-18 – Gemensam paus och återstart (ersätter tidigare omröstningsregler)
Varje spelare får pausa direkt, utom under ett pågående minispel (beslut 2026-12-20). Nätverksavbrott under minispel pausar automatiskt. Separat omröstning ersätts av Starta-knappen. Strikt majoritet av samtliga spelare i sessionen, inklusive frånkopplade, måste välja Starta. Vid otillräckligt antal väntar spelet. Paus är möjlig igen utanför minispel. 


## 2026-12-18 – Frivilligt permanent utträde
Endast spelaren själv får välja Lämna spelet för att permanent lämna sessionen. Övriga får inte avlägsna spelaren. Efter frivilligt utträde räknas majoriteten på kvarvarande spelare. Nätverksavbrott räknas inte som utträde. 


## 2026-12-18 – Nisse kvar vid permanent utträde
När en spelare frivilligt lämnar försvinner spelarens privata ledtrådar, anteckningar, tomtepengar och fördelar ur det aktiva spelet. Nissekaraktären finns kvar i berättelsen och som misstänkt, med oförändrad roll och relationer. Mysteriets handling och låsta lösning får inte ändras. Validator ska beakta att utträde inte får göra mysteriet olösbart; avgörande information ska kunna upptäckas gemensamt.


Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.


## 2026-12-18 – Sessionens livslängd
Sessionen ska kunna återupptas inom 14 dagar från senaste aktivitet i spelet, även om samtliga enheter stängts av (beslut 2026-12-24). Tiden räknas inte från spelstart. Exakt definition av aktivitet och teknisk utgångshantering återstår.


## Spelarens bild
Spelare kan välja en förvald nisseprofil utan foto. Spelarens egen bild skickas till servern så att den syns genom hela spelet, i portalen, i kön och på TV:n. Den visas aldrig som tillfällig platshållare (beslut 2026-12-24, ersätter beslutet 2026-12-22). Bilden tas bort från telefonen när en vinnare är utsedd eller när någon trycker på Avsluta på TV:n (beslut 2026-12-23).

Så här ([#683](https://github.com/zaida-wiss/tomteland/issues/683)): telefonen skickar en nedskalad jpeg. Servern håller den bara i rummets minne, aldrig i databasen eller loggar, och raderar den när spelet är slut. Telefonen skickar den igen vid varje anslutning, så att den kommer tillbaka efter att servern startat om.

Alla andra bilder på spelare tas bort så fort de inte längre behövs, redan under spelets gång (beslut 2026-12-23).

Bildrensning (beslut 2026-12-24): när man har tryckt Avsluta eller finalen har visats och svaret är löst, raderas bilderna från minnet direkt. Har man gått ur spelet eller pausat utan att avsluta, sparas bilderna i 14 dagar. Varje natt vid midnatt tas utgångna data bort: avslutade spel, och sparade spel som legat orörda i över 14 dagar, inklusive deras bilder (beslut 2026-12-24).

## 2026-12-18 – Spelnummer (ersätter "ingen manuell kod i MVP")
TV:n visar ett spelnummer som är unikt bland pågående spel, och mobilen kan gå med genom att ange det, utöver QR-kod och länk. Samtidiga spel får aldrig blandas. Numret har minst 6 tecken och slumpas så att det inte går att gissa. Högst 5 felaktiga försök per enhet och minut. Numret ger bara nya platser tills TV:n startat spelet; därefter kan endast de som redan är med återansluta. Se docs/DECISIONS.md.
