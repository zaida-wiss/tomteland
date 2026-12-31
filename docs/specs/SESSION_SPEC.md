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
När en spelare frivilligt lämnar försvinner spelarens privata ledtrådar, anteckningar, tomtepengar och fördelar ur det aktiva spelet. Nissekaraktären finns kvar i berättelsen och som misstänkt, med oförändrad roll och relationer. Mysteriets handling och låsta lösning får inte ändras. Validator ska beakta att utträde inte får göra mysteriet olösbart.


Förtydligande 2026-12-18: Vid permanent frivilligt utträde deltar spelaren inte längre i turordning, minispel eller andra aktiva spelmoment. Nissekaraktären visas fortfarande i spelpanelen på TV:n och är fortsatt en möjlig skyldig. Utträdet ändrar inte mysteriets handling eller lösning.


## 2026-12-18 – Sessionens livslängd
Sessionen ska kunna återupptas inom 14 dagar från senaste aktivitet i spelet, även om samtliga enheter stängts av (beslut 2026-12-24). Tiden räknas inte från spelstart. Exakt definition av aktivitet och teknisk utgångshantering återstår.


## Spelarens bild
Spelare kan välja en förvald nisseprofil utan foto. Spelarens egen bild skickas till servern så att den syns genom hela spelet, i portalen, i kön och på TV:n. Den visas aldrig som tillfällig platshållare (beslut 2026-12-24, ersätter beslutet 2026-12-22). Bilden är kvar även på vinnarvyn och tas bort när någon trycker på Avsluta på TV:n (beslut 2026-12-24, [#700](https://github.com/zaida-wiss/tomteland/issues/700)).

Så här ([#683](https://github.com/zaida-wiss/tomteland/issues/683)): telefonen skickar en nedskalad jpeg. Servern håller den bara i rummets minne, aldrig i databasen eller loggar, och raderar den vid Avsluta. Telefonen skickar den igen vid varje anslutning, så att den kommer tillbaka efter att servern startat om.

Alla andra bilder på spelare tas bort så fort de inte längre behövs, redan under spelets gång (beslut 2026-12-23).

Bildrensning (beslut 2026-12-24): när man har tryckt Avsluta raderas bilderna från minnet direkt. Trycker ingen Avsluta raderas ett avslutat spels bilder senast vid midnatt. Telefonens egen kopia tas bort vid Avsluta, eller när sidan öppnas efter att rummets 14 dagar gått ut. Har man gått ur spelet eller pausat utan att avsluta, sparas bilderna i 14 dagar. Varje natt vid midnatt tas utgångna data bort: avslutade spel, och sparade spel som legat orörda i över 14 dagar, inklusive deras bilder (beslut 2026-12-24).

## Spelarens riktiga namn
Det riktiga namnet står kvar så länge spelet pågår, också när ingen löste finalen, och för vinnaren och avslöjandet ([#1382](https://github.com/zaida-wiss/tomteland/issues/1382)). Det raderas vid Avsluta. Trycker ingen Avsluta raderas ett avslutat spels namn senast vid midnatt, som bilderna. Tolkning, ej bekräftad.

## 2026-12-18 – Spelnummer (ersätter "ingen manuell kod i MVP")
TV:n visar ett spelnummer som är unikt bland pågående spel, och mobilen kan gå med genom att ange det, utöver QR-kod och länk. Samtidiga spel får aldrig blandas. Numret har minst 6 tecken och slumpas så att det inte går att gissa. Högst 5 felaktiga försök per enhet och minut. Numret ger bara nya platser tills TV:n startat spelet; därefter kan endast de som redan är med återansluta. Se docs/DECISIONS.md.

## TV-kontrollen (beslut 2026-12-30, #1213)
En ikon sitter högst upp i mitten på TV:n. Spelledaren väljer en spelare, och den spelarens mobil styr skärmen. Spelledaren kan alltid ta tillbaka kontrollen.

Tolkningar, ej bekräftade:
- Spelledaren är den som sitter vid TV:n. Valet görs där.
- Mobilen får bara det som för spelet framåt: pausa, fortsätta och hoppa över, med samma frågor före som på TV:n. Aldrig avsluta, börja om, ta bort spelare, starta spelet, välja minispel, byta utmaning, stoppa någons tid eller korta betänketiden i finalen. Servern kontrollerar det.
- TV:n har kvar alla sina val under tiden.
- Ikonen finns från att spelet har startat, inte i lobbyn. Börja om lämnar tillbaka kontrollen.
- Kontrollen följer spelaren även efter en omanslutning, men gäller inte medan TV:n är borta. Lämnar eller tas spelaren bort upphör den. Startar servern om får den lämnas igen.

## Titta på distans (beslut 2026-12-27, #994)
TV:ns skylt har länken ”Titta på distans”. Ett tryck kopierar den. Adressen är `/titta/<rum>` och visar samma vy som TV:n, live, med berättaren bakom tittarens egen ljudknapp. Tittaren har inga värdknappar, räknas inte som spelare och ersätter aldrig TV:n. Servern slänger varje kommando från en tittare. Länken innehåller inte TV:ns hemliga adress.
