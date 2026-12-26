# Nissar, roller och relationer
[Till spelreglerna](../../GAME_SPEC.md)

## Misstänktpool – samtliga 30 nissar
Samtliga 30 nissar i mysteriets karaktärsbank är möjliga skyldiga oavsett deltagarantal, även nissar utan tilldelad spelare. Mystery Creator väljer en kompatibel skyldig ur hela poolen och Validator samt detektivbok och gissningsvy ska utgå från hela poolen. Endast faktiska deltagare ingår i aktiva spelmoment. Detta ersätter tidigare beslut som begränsade skyldig till deltagande spelares nissar. Exakt 30 visuellt unika unisexnissar utgör den gemensamma karaktärsbanken för spelare och misstänkta. Alla är valbara oavsett kön; ingen könsuppdelad tilldelning. Varierade kläder, frisyrer, färger och personligheter.

## Redigerbara spelarinställningar före spelstart
Spelaren kan välja nisseutseende, välja ett fördefinierat nissenamn eller ange eget visningsnamn, byta foto samt justera fotots storlek och placering. Sparade inställningar kan öppnas och redigeras igen; sparande låser inte valen. Samtliga valbara karaktärsinställningar är redigerbara fram till spelstart, då de låses. Mysteriets interna karaktärsidentitet ska vara oberoende av visningsnamnet. Befintliga regler för bildlager och ansiktsplacering gäller även vid redigering. Acceptans: spara, öppna igen, ändra varje val inklusive foto, storlek och placering, spara på nytt och verifiera att senaste sparade inställningar används vid spelstart. Kontrollera att redigering inte är tillgänglig efter spelstart. Unikhetsregler anges i avsnittet Unika nissar och nissenamn inom spelsessionen.

**Vuxen eller barn** (ägaren, 2026-12-23, [#544](https://github.com/zaida-wiss/tomteland/issues/544)): när man skapar sin nisse väljer man om man spelar som vuxen eller barn. Valet gäller i hela spelet och styr hur svåra uppgifterna är i de minispel som har olika nivåer. Det ändrar inte jargongen eller mysteriet, som är barnvänliga för alla. Valet görs där man skriver sitt namn och är obligatoriskt: inget är förvalt, och man kan inte gå vidare förrän man har valt. Det finns ingen grön kant från start. Knappen Klar är grå tills namnet är skrivet och valet är gjort (ägaren 2026-12-24). Trycker man på den grå knappen stannar man kvar, och det som saknas får en grön kant och en kort text, enligt [designsystemet](../design/DESIGN_SYSTEM.md#kanter-fokus-och-uppmärksamhet-beslut-2026-12-23). Tolkning: reglaget är två symboler med text, Vuxen och Barn, som man trycker på, och valet kan ändras tills spelet startar. Spelet frågar aldrig efter ålder. Man räknas som spelare först när båda är ifyllda. Den som inte är klar när TV:n startar spelet är inte med. Är rummet fullt nekas man direkt när man skannar QR-koden. Valet finns kvar vid återanslutning och tas bort när spelet är slut.

Den egna bilden tas alltid med kameran i spelet. Man kan inte välja en gammal bild (beslut 2026-12-23, #482). Det går att zooma in och ut medan kameran är igång, så att ansiktet passar i ovalen utan att man håller mobilen för nära (ägaren 2026-12-23, [#560](https://github.com/zaida-wiss/tomteland/issues/560)). Spelarens egen bild skickas till servern så att den syns genom hela spelet, i portalen, i kön och på TV:n. Den visas aldrig som tillfällig platshållare (beslut 2026-12-24, ersätter beslutet 2026-12-22).


## Realtidssynkronisering av spelarinställningar i lobbyn
När en spelare sparar ändringar av namn eller nisseutseende före spelstart ska den gemensamma TV-lobbyn uppdateras direkt i realtid utan omladdning. Acceptans: ändra och spara namn och utseende från mobilen och verifiera att TV-lobbyn visar den senaste sparade versionen utan manuell omladdning.

## Unika nissar och nissenamn inom spelsessionen
Inga dubbletter av valda nissekaraktärer eller nissenamn tillåts inom samma spelsession, inklusive egenskrivna namn. Upptagna val är inte valbara för andra spelare. Vid lyckat sparande av ett nytt val frigörs det tidigare valet; servern kontrollerar unikhet atomärt även vid samtidiga sparanden. Acceptans: två spelare kan inte spara samma nisse eller namn, inte heller vid samtidiga försök; ett frigjort val kan väljas igen. Öppet: exakt namnnormalisering, visuell presentation av upptagna val samt hantering av namn för nissar utan spelare.

## Unika slumpade nissenummer
Vid varje nytt spel tilldelas samtliga 30 nissar, även nissar utan spelare, ett unikt slumpat nummer 1–30 genom en permutation utan dubbletter. Numret är skilt från permanent karaktärs-ID och visningsnamn, används endast i backend, exponeras inte i klientdata eller användargränssnitt och förblir oförändrat under hela mysteriet, inklusive vid återanslutning. Ett nytt spel gör en ny slumpning. Acceptans: alla 30 nummer förekommer exakt en gång, oavsett deltagarantal; samma spel behåller tilldelningen vid omladdning och återanslutning. Fördelningen får inte avslöja lösningen.


Förtydligande – slumpade nissenummer: endast backend. Numren visas inte på TV, mobil eller i detektivboken och skickas inte i klientdata. Acceptans: kontrollera att slumpade nissenummer inte exponeras i klienternas API-svar eller realtidsmeddelanden. Detta ersätter tidigare förslag om visning i detektivboken.

## Nisseidentitet och slumpad byroll
Nissenamnet är den synliga identiteten i spelet och ska vara unikt bland samtliga 30 nissar. Vid varje nytt spel slumpas byroller åt nissarna, även nissar utan spelare. Byrollen kopplas till nissens interna slumpade nisse-ID i backend. Permanent karaktärs-ID identifierar grafik och utseende; namn används för synlig identifiering i samtal, ledtrådar, alibin, detektivbok och gissningsvy. Rolltilldelningen ska vara kompatibel med scenariot och låsas under spelet, inklusive återanslutning. Öppet: exakt lista över byroller, namnval för nissar utan spelare samt uppläsning av egenskrivna namn.

## Storyanknutna unika byroller
Varje spel har 30 unika byroller, en per nisse, utan dubbletter. Byroller får vara knutna till den aktuella storyn (exempelvis Tomteland) och dess miljöer, relationer och berättelseinnehåll. Rollerna slumpas till samtliga 30 nissar enligt grundspecifikationen och scenariots kompatibilitetskrav. Acceptans: exakt 30 olika roller tilldelas, varje nisse har exakt en roll, tilldelningen är stabil under spelet och förenlig med scenariot. Tomteland har en fast bank med 30 unika byroller gemensam för samtliga scenarier inom storyn. Exakta roller återstår att definiera.

## Fast storyspecifik rollbank
Tomteland återanvänder samma 30 byroller i alla sina mysterier. Rollernas identiteter är fasta inom storyn, men kopplingen mellan nisse och byroll slumpas vid varje nytt spel. Illustrationer, röster och rollanknutet berättelseinnehåll kan återanvändas. Andra stories kan ha egna rollbanker. Exakt rollista återstår.

## Storyspecifika platskopplingar för byroller och föremål
Varje byroll och varje föremål i storyns fasta banker ska ha naturliga kopplingar till minst en av storyns platser och får vara förknippad med flera platser. Kopplingarna är fasta inom storyn och oberoende av slumpad nisse–roll-tilldelning och aktuell lösning. Mystery Creator använder dem för trovärdiga berättelser, relationer, samtal och ledtrådar. En naturlig platskoppling är inte bevis för närvaro vid händelsen eller för händelseplatsen. Validator ska kontrollera kompatibilitet och att platskopplingar inte i sig avslöjar lösningen i strid med grundspecifikationens svårighetskrav. Acceptans: varje roll och föremål har minst en giltig platsreferens; flera platsreferenser stöds. Exakta kopplingar och eventuell jämn fördelning av roller mellan platser återstår att besluta.

## Storyspecifika relationer mellan byroller
Berättelsens fasta relationer knyts till byroller, inte till nissarnas permanenta karaktärs-ID, namn eller utseende. När byroller slumpas till nissar följer rollernas relationer med till respektive nisse i spelet. Relationer kan återanvändas för samtal, ledtrådar och relationskartan och ska vara kompatibla med scenariot. Acceptans: vid ändrad rolltilldelning följer relationerna rollerna, inte tidigare nissar; relationerna är stabila under spelet och vid återanslutning. Exakt relationsbank och eventuella scenariospecifika tillägg återstår att definiera.

## Offentliga och dolda relationer i detektivboken
Samtliga 30 nissar och deras offentliga grundrelationer är synliga i detektivbokens relationskarta från spelstart. Offentliga relationer omfattar yrkesroller, samarbeten och vardagliga kontakter. Dolda relationer, exempelvis konflikter och hemligheter, upptäcks genom samtal och ledtrådar; de får inte exponeras i klientdata innan behörig upptäckt. Privata upptäckter omfattas av grundspecifikationens gemensamma spridningsgräns. Validator ska kontrollera att offentliga relationer inte avslöjar lösningen för tidigt. Acceptans: alla 30 nissar och offentliga relationer visas från start; dolda relationer visas först efter behörig upptäckt. Exakta relationer och presentation återstår.

## Anslutningen (beslut 2026-12-26, #892)

1. Ta ett foto (går att hoppa över), skriv namnet och välj barn eller vuxen.
2. Välj en ledig nisse och placera ansiktet i den.
3. Få ett nissenamn.
4. Gå med och kom in i lobbyn som spelare.

## Spelarens namn och nissens utseende före spelstart

- I mobilens inställningar skriver spelaren sitt riktiga namn i ett eget fält. Det hålls åtskilt från nissenamnet.
- Spelaren väljer nissenamn ur spelets befintliga lista eller slumpar ett ledigt namn från samma lista. Eget nissenamn får också anges enligt GAME_SPEC.md. Två spelare får inte ha samma nissenamn i samma rum.
- Spelaren kan slumpa om nissens utseende oberoende av namnen. Välj endast lediga utseenden. Servern ska förhindra dubbletter även när två spelare slumpar samtidigt. Behåll valen vid återanslutning.
- I presentationsrundan visas spelarens riktiga namn följt av nissenamnet inom citattecken, exempelvis **Kim ”Kanel-Nisse”**.
- Varje nisse får en slumpad roll i tomtebyn före presentationen. Visa rollen tillsammans med båda namnen. Rollens platskopplingar och relationer följer GAME_SPEC.md.

## Roll, plats och samtal med bybor

Tomtebyn har exakt 30 invånare. De 30 nissarna är byborna och har varsin roll i byn. Spelade och ospelade nissar ingår i samma grupp. Spelarna vet från början inte vem som är skyldig.

Rollen ska ge spelarna en ledtråd om vilken plats nissen hör till. Platskopplingen säger i sig inget om var nissen var när händelsen inträffade.

Förslag att pröva i samtalssystemet (#18) — spelaren använder kartan och kända relationer för att själv välja en bybo att ringa. En bybo som arbetar i närheten kan ha sett något. En nära bekant kan känna till nissens vanor. Hur valet görs och vilken information kontakterna ger återstår att besluta.

## Vem kan vara skyldig?

Se [misstänktpoolen](#misstänktpool--samtliga-30-nissar). Lösningen låses vid spelstart. Ingen spelare får veta om den skyldiga finns bland deltagarna, inte ens den som själv spelar den skyldiga nissen. Alla undersöker samma mysterium. Händelsen följer spellägets krav i GAME_SPEC.md; barnläget innehåller inga mord eller personskador.

Nissarna ska vara indelade i kategorier så att frågor under spelets gång kan hjälpa spelarna att avgränsa vilka som är misstänkta. Exakta kategorier återstår att precisera.

## Nissarna ringer under spelet

En spelad nisse får bara ringa andra spelare. När spelet väljer mottagare ska det alltid utesluta spelaren som gestaltar den uppringande nissen.

Spelet låter både spelade och ospelade nissar ringa spelarnas mobiler och lämna information. Samtalet sker i rollfigurens namn utan att spelaren som gestaltar nissen behöver medverka. Mottagaren kan få uppgifter som väcker misstankar om den som ringer. Den spelare som gestaltar nissen får ingen automatisk förhandsinformation om samtalet, misstankarna eller sin eventuella skuld. Spelaren kan själv upptäcka detta genom ledtrådarna precis som alla andra.

En nisse kan ringa oavsett om den är skyldig eller oskyldig. Samtalen följer spelets regler för privata besked, signaler och ”Jag är redo”.

## Byta figur i lobbyn

Spelaren sveper mellan lediga nissefigurer på mobilen eller slumpar med en tärning (beslut 2026-12-23, [#246](https://github.com/zaida-wiss/tomteland/issues/246)). Namnet fungerar likadant, för sig. Små pilar ‹ › finns för den som hellre trycker. Bara lediga figurer och namn visas, och efter det sista börjar listan om. Ingen får samma bild som en annan spelare. Figuren kan inte bytas när spelet har startat.

## Vuxen eller barn (beslut 2026-12-23)
Ett barns nisse är två tredjedelar av en vuxens höjd, med huvudet i nästan full storlek och fötterna på samma linje (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #590.

Anslutning utan giltigt värde nekas först när spelaren väljer nivå. Valet görs med två knappar med symbol och text, nivån syns för alla i rostern och fotosteget kommer inte tillbaka efter omladdning när namnet är ifyllt. Se [beslutet](../DECISIONS.md).
