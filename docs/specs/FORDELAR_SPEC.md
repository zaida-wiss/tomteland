# Fördelar (köps på Nisseauktionen)

[Bildprompt för köpen och fördelarna](FORDELAR_BILDPROMPT.md)
Fördelar och köp visas med bilder i stället för symboler, se [designsystemet](../design/DESIGN_SYSTEM.md) (#797).
Status: samlad spec av beslutade regler (2026-12-23). Reglerna för visning och användning är grillade i #462.

## Beslutat för alla fördelar
- Fördelarna köps på [Nisseauktionen](MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22). Man behöver inte använda dem direkt. Man aktiverar dem på valfri plats när man vill, se [när fördelar får användas](#när-fördelar-får-användas) ([mobilspecen](MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22), beslut 2026-12-22).
- En köpt fördel kan sparas hela spelet men används bara en gång. Sedan försvinner den ur panelen. Vill man ha den igen får man köpa en ny ([beslut 2026-12-23](../DECISIONS.md)).
- Man får alltid veta om den som aktiverade en fördel fick ut något av det.
- Gränsen för hur många som får samma information gäller köpta fördelar ([mysteriespecen](MYSTERY_SPEC.md)).
- Ett exemplar av varje fördel per auktion (Avslöja uppdrag, Tjuvkika, Friköp, Tjuvknep och Peka ut). Alla säljs på bud ([beslut 2026-12-23](../DECISIONS.md)). En fördel säljs först när den går att använda i spelet (bekräftat 2026-12-23). Alla fem säljs på varje auktion så snart de fungerar, så att man inte vet i förväg vilka som blir bra att använda (ägaren 2026-12-30, [#341](https://github.com/zaida-wiss/tomteland/issues/341)). Alla fem är byggda och säljs.

## Så visas fördelarna (beslut 2026-12-23, #462)
- Bara ägaren ser sina köpta fördelar, på sin egen mobil. TV:n och andra spelares mobiler visar dem inte.
- Alla ser på TV:n vem som köper vad under auktionen. Bara det första budet är dolt, tills alla har lagt sina ([Nisseauktionen](MOBIL_SPEC.md#nisseauktionen-beslut-2026-12-22)). Efter auktionen visas det inte någon mer gång, varken som lista eller historik. De andra får själva komma ihåg vem som har vad.
- Fördelarna ligger i en liten panel som är infälld nere på mobilen. Det som syns är en liten flik med en pil upp, så att man ser att det går att dra ut den.
- Fliken syns alltid, även när man inte har någon fördel. Då är panelen tom och går bara att dra ut en kort bit.
- Panelen fungerar ungefär som ett kassaskrin med en låda som man drar ut. Ju fler fördelar man har, desto längre går den att dra ut.
- Man sveper upp fliken för att se fördelarna. Fliken går också att trycka på, eftersom allt som dras även ska gå att klicka (WCAG 2.2 AA, 2.5.7, krav 7).

## Så används en fördel (beslut 2026-12-23, #462)
1. Man trycker på fördelen i panelen och ser kort vad den gör.
2. Man väljer en spelare, om fördelen kräver det. Vid [Peka ut](PEKA_UT_SPEC.md#så-syns-peka-ut-beslut-2026-12-23-462) väljer man spelare efter att man har tryckt på Använd.
3. Fördelen används först när man trycker på Använd. Fäller man in panelen innan dess händer ingenting, och fördelen är kvar.

## När fördelar får användas
Ägaren 2026-12-31 ([#1369](https://github.com/zaida-wiss/tomteland/issues/1369), ersätter beslutet 2026-12-23 om bara före minispelet):
- Fördelarna går att använda när som helst. Tolkning, ej bekräftad: inte medan spelet är pausat.
- Tjuvkika och Avslöja uppdrag har verkan direkt. Det som används efter platsens sammanställning redovisas i nästa.
- Tjuvknep utanför förberedelsen gäller nästa minispel. Peka ut utanför förberedelsen, eller före ett minispel utan charad, gäller nästa julcharad. Ett av varje kan vänta. Efter sista minispelet går de inte att använda (tolkningar, ej bekräftade).
- Friköp har verkan när man är utpekad eller lottad att visa.
- Medan man ritar är fördelslådan dold, för att verktygen ska få plats.
- Varje plats avslutas med en [sammanställning på TV och mobil](minispel/README.md#resultat-och-poäng-beslut-2026-12-24), innan man går vidare till nästa plats. Där står alltid vilka fördelar som har använts, av vem, och hur utfallet blev. Inget minispel kan ta bort den. Vad Tjuvkika visade berättas aldrig för de andra.
- Det finns ingen fördel för att stå över ett minispel.

## Fördelarna
| Fördel | Pris | Källa |
|---|---|---|
| Avslöja uppdrag | vinns på auktionen; skild från Misstänkt | [beslut 2026-12-23](../DECISIONS.md) |
| Tjuvkika | bud. Väljer en spelare, får dennes nyaste ledtråd man inte redan har | [beslut 2026-12-22](../DECISIONS.md) |
| Friköp | bud. Används när man blir utpekad | [beslut 2026-12-22](../DECISIONS.md) |
| Tjuvknep | bud (ersätter fast 100). Den valda spelaren behåller sina tomtepengar, och den som använder det får dubbla summan (bekräftat 2026-12-23) | [beslut 2026-12-22](../DECISIONS.md) |
| Peka ut | bud (ersätter fast 50). Bara för nöje. Se [PEKA_UT_SPEC](PEKA_UT_SPEC.md) | [beslut 2026-12-22](../DECISIONS.md) |

Samtal (fast 50) är inte en fördel men köps på samma auktion ([mobilspecen](MOBIL_SPEC.md#köpta-samtal-beslut-2026-12-22)).

## Tjuvkika (tolkningar 2026-12-30, ej bekräftade, #497)
- ”Nyaste” är den ledtråd den valda spelaren senast har hört, i fria samtal, köpta samtal eller med Tjuvkika.
- Man får bara de meningar man inte redan har hört eller köpt, aldrig hela samtalet om en del är känt ([mysteriet](MYSTERY_SPEC.md#aldrig-samma-ledtråd-två-gånger-ägaren-2026-12-31-1364)). De hamnar i spelboken med de andra.
- Svaret visas på den egna mobilen före minispelet, med ljudknapp.
- Finns inget nytt står det ”Här fanns det inga nya ledtrådar att hämta tyvärr.”, med ljudknapp (ägaren 2026-12-31). Det står också i sammanställningen, och fördelen är kvar. En köpt fördel förbrukas aldrig utan verkan.
- Lösbarheten: Tjuvkika ger aldrig den sista ledtråden och räknas som köpt information ([mysteriet](MYSTERY_SPEC.md#lösbarhet-med-de-fria-samtalen-ägaren-2026-12-26)).

## Friköp (tolkningar 2026-12-30, ej bekräftade, #494 och #557)
- Friköp går att använda när man kan slippa: som utpekad i förberedelsen, eller som visare under nedräkningen och läsningen, innan charaden visas. 
- Annars är Använd avstängd och fördelen kvar. Den förbrukas aldrig utan att någon annan tar över.
- Den utpekade väljer själv vem som får uppgiften. Den lottade väljer inte: en ny lottas i samma lag, och klockan börjar om.
- Den som har skickat vidare eller betalat kan inte få tillbaka uppgiften av den som pekar. Vanliga turer senare i minispelet gäller ändå.
- Har den utpekade Friköp eller råd får hen ta ställning och sedan trycka Redo, även om hen redan var redo.

## Avslöja uppdrag (tolkningar 2026-12-30, ej bekräftade, #498)
- Uppdragen utförs i detektivstugan efter minispelet; ett startat uppdrag försvinner när platsen lämnas.
- Det som används i stugan redovisas i nästa plats sammanställning, eftersom platsens egen redan har visats. På sista platsen redovisas det därför inte.
- Att få veta att spelaren inte har något aktiverat uppdrag räknas som svar: fördelen förbrukas.

## Tjuvknep (#362)
Hette Hacker ([beslut 2026-12-30](../DECISIONS.md)).

Man väljer en spelare, står över nästa minispel och får dubbelt så många tomtepengar som hen tjänar där. Gäller alla minispel i spelordningen, också dem med [poäng på tid](minispel/README.md#poäng-på-tid-ägaren-2026-12-30-1218). Den valda behåller sina.

Tolkningar, ej bekräftade (2026-12-30):
- Den som använder Tjuvknep deltar inte alls, och satsar eller röstar inte heller i Säker på det. Mobilen visar bara ”Du gör ett tjuvknep mot … Titta på TV:n.”
- ”Tjänar” är allt som den valda får under minispelet, även vunna satsningar. Förluster dras inte av.
- Före utfallet vet bara den som använde det. Sammanställningen visar vem som använde Tjuvknep, aldrig mot vem.
- Ett Tjuvknep per spelare och minispel. Minst två andra måste spela.
- Den utpekade kan inte använda Tjuvknep, och den som har använt det går inte att peka ut.
- Blir minispelet inte av, eller är för få andra anslutna när det startar, får man tillbaka fördelen.
- Använder man Tjuvknep mot någon som själv har gjort det får man inget.

## Öppna frågor
Inga för fördelarna i allmänhet. Det som återstår för Peka ut står i [dess spec](PEKA_UT_SPEC.md).

## Grillhistorik
- 2026-12-23: samlad från beslut och [mobilspecen](MOBIL_SPEC.md). Frågorna 1–3 är inte besvarade.
- 2026-12-23: ägaren, grillsession #462. Bara ägaren ser sina fördelar, i en utdragbar panel med flik och pil upp på mobilen. Fliken syns alltid, och panelen blir längre ju fler fördelar man har. En fördel används en gång, och man bekräftar med Använd. Ingen fördel för att stå över ett minispel. De öppna frågorna är omnumrerade.
