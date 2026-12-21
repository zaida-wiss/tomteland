# 03. Nissar, bakgrunder och berättaren

> Bilaga till Lovable-prompten för Tomteland. Hur karaktärerna och miljöerna ska se ut.

# Spelarnissar – karaktärsspecifikation

Status: designutkast. Individuella namn och detaljer är förslag att granska visuellt.

## Hål för ansiktet (beslut 2026-12-19)
Varje nisse är en färdig bild med ett avlångt hål för ansiktet. Spelarens foto fyller hålets omslutande ruta och klipps till hålets form, så det syns bara genom hålet och aldrig hamnar över luva, öron eller krage.
- Varje nisse är en helkroppsbild (transparent WebP, 600 px bred) i `web/public/nissar/N01.webp` …. Hålet är data per nisse i `web/src/elfHole.ts`: `{ shape: 'ellipse', cx, cy, rx, ry }` i bildens pixlar. Fler nissar läggs till med en bildfil och en rad i tabellen; ingen annan kod ändras.
- Två vyer: `full` (hela nissen, ofta i spelet, till exempel lobbyn) och `face` (från axlarna upp till luvspetsen, i TV-marginalen under spelet och i listor). Alla nissar zoomas på samma sätt.
- Testat i `web/src/elfHole.test.ts` (unika id, hålets läge, vyerna) och `e2e/nissehal.spec.ts` (inga fotopixlar utanför hålet).
- Status: 20 nissar finns (N01–N20, bilder från Leonardo.ai, tomtar utan skägg; kön per bild ej angivet än). Målet är 30 unika unisexnissar enligt GAME_SPEC.md; utifrån dokumenterad status återstår 10.

## Gemensamma regler
- 32 unika färdiga karaktärer (20 klara), slumpas utan dubbletter även i MVP (2–4 spelare).
- Korta rundade sagoproportioner, stora huvuden, samma ansiktsplacering, skala, frontperspektiv, neutral pose och ljussättning.
- Alla har klassisk spetsig tomteluva; färg, böjning, längd och dekoration får variera. Skor får variera.
- Palett: julrödB1E20, grangrönB35, guld #D4A64A, mörkt träF, pergament #F3DEB3, vinternattC50. Nyanser tillåtna, inga nya huvudfärger.
- Tecknad verklighetstrogen stil med busiga detaljer (beslut 2026-12-19 och 2026-12-20; ersätter 3D-sagostilen). Interna namn visas inte som spelarnamn.
- Spelarens ansikte monteras vid spelstart utan AI. Inga riktiga spelarfoton i repot.
- Tre karaktärsblad: N01–N10, N11–N20, N21–N30. Grafik återstår.

| ID | Internt namn | Klädsel | Frisyr | Tomteluva | Skor |
|---|---|---|---|---|---|
| N01 | Kanel | Julröd rock | Lockig | Klassisk röd | Spetsskor |
| N02 | Gran | Grön väst | Kort spretig | Grön stickad | Läderkängor |
| N03 | Knäck | Guldbrun rock | Sidbena | Guld med bjällra | Bruna stövlar |
| N04 | Snö | Pergamentjacka med blå kant | Flätor | Pergament med pälskant | Pälsstövlar |
| N05 | Lingon | Vinröd tunika | Två tofsar | Sned röd | Spetsskor |
| N06 | Peppar | Brun snickarväst | Rufsig | Rutig brun | Kängor |
| N07 | Stjärna | Gyllene väst | Vågig | Guld med stjärna | Spetsskor |
| N08 | Frost | Mörkblå rock | Bakåtkammad | Blå med tofs | Vinterstövlar |
| N09 | Mistel | Grön tunika | Lång fläta | Grön med löv | Läderskor |
| N10 | Kotte | Brun overall | Krullig | Brunrandig | Kängor |
| N11 | Glögg | Röd väst med guldkant | Kort lockig | Röd med guldtofs | Stövlar |
| N12 | Björk | Pergamentrock | Rak page | Pergament med grön kant | Kängor |
| N13 | Tistel | Grön jacka med bruna lappar | Spetsig lugg | Grön böjd | Spetsskor |
| N14 | Mandel | Guldtröja med brun väst | Sidofläta | Guld med brun kant | Läderskor |
| N15 | Natt | Blå tunika med stjärnor | Kort vågig | Blå lång | Spetsskor |
| N16 | Kardemumma | Brun rock med röd krage | Hög knut | Brun med röd tofs | Stövlar |
| N17 | Polka | Röd och pergamentrandig tunika | Kort page | Rödrandig | Spetsskor |
| N18 | Enris | Grön overall | Två flätor | Grön med guldband | Kängor |
| N19 | Ljus | Pergamentväst med guldknappar | Mjuk lugg | Pergament med guldtofs | Läderskor |
| N20 | Skymning | Blå väst över brun skjorta | Lång vågig | Blå med brun kant | Stövlar |
| N21 | Krydda | Röd jacka med bruna fickor | Asymmetrisk lugg | Röd med brun kant | Kängor |
| N22 | Mossa | Grön rock med pergamentkrage | Rund lockig | Grön med pergamenttofs | Pälsstövlar |
| N23 | Kola | Brun tunika med guldbälte | Två knutar | Brun med guldband | Spetsskor |
| N24 | Måne | Blå rock med guldmåne | Sidokammad vågig | Blå med måndekor | Läderskor |
| N25 | Pärla | Pergamenttunika med rött bälte | Kort rak | Pergament med röd kant | Spetsskor |
| N26 | Järnek | Grön väst med röd krage | Lång rak | Grön med röda bär | Stövlar |
| N27 | Saffran | Guldrock med blå kant | Kort krullig | Guld med blå tofs | Kängor |
| N28 | Glitter | Blå jacka med pergamentknappar | Hästsvans | Blå med guldprickar | Spetsskor |
| N29 | Halm | Pergamentoverall med bruna fickor | Flätad knut | Pergament med brun kant | Kängor |
| N30 | Julros | Röd rock med gröna detaljer | Lång lockig | Röd med grön tofs | Pälsstövlar |


## Gällande karaktärsbank
Exakt 30 visuellt unika unisexnissar utgör den gemensamma karaktärsbanken för spelare och misstänkta. Alla är valbara oavsett kön; ingen könsuppdelad tilldelning. Varierade kläder, frisyrer, färger och personligheter. Samtliga 30 kan vara skyldiga oavsett deltagarantal. Detta ersätter tidigare mål om 60 respektive 32 nissar.


## Redigerbara spelarinställningar före spelstart
Spelaren kan välja nisseutseende, välja ett fördefinierat nissenamn eller ange eget visningsnamn, byta foto samt justera fotots storlek och placering. Sparade inställningar kan öppnas och redigeras igen; sparande låser inte valen. Samtliga valbara karaktärsinställningar är redigerbara fram till spelstart, då de låses. Mysteriets interna karaktärsidentitet ska vara oberoende av visningsnamnet. Befintliga regler för bildlager och ansiktsplacering gäller även vid redigering. Acceptans: spara, öppna igen, ändra varje val inklusive foto, storlek och placering, spara på nytt och verifiera att senaste sparade inställningar används vid spelstart. Kontrollera att redigering inte är tillgänglig efter spelstart. Unikhetsregler anges i avsnittet Unika nissar och nissenamn inom spelsessionen.


## Realtidssynkronisering av spelarinställningar i lobbyn
När en spelare sparar ändringar av namn, nisseutseende eller foto (inklusive storlek och placering) före spelstart ska den gemensamma TV-lobbyn uppdateras direkt i realtid utan omladdning. Acceptans: ändra och spara varje inställning från mobilen och verifiera att TV-lobbyn visar den senaste sparade versionen utan manuell omladdning.


## Unika nissar och nissenamn inom spelsessionen
Inga dubbletter av valda nissekaraktärer eller nissenamn tillåts inom samma spelsession, inklusive egenskrivna namn. Upptagna val är inte valbara för andra spelare. Vid lyckat sparande av ett nytt val frigörs det tidigare valet; servern kontrollerar unikhet atomärt även vid samtidiga sparanden. Acceptans: två spelare kan inte spara samma nisse eller namn, inte heller vid samtidiga försök; ett frigjort val kan väljas igen. Öppet: exakt namnnormalisering, visuell presentation av upptagna val samt hantering av namn för nissar utan spelare.


## Unika slumpade nissenummer
Vid varje ny spelomgång tilldelas samtliga 30 nissar, även nissar utan spelare, ett unikt slumpat nummer 1–30 genom en permutation utan dubbletter. Numret är skilt från permanent karaktärs-ID och visningsnamn, används endast i backend, exponeras inte i klientdata eller användargränssnitt och förblir oförändrat under hela mysteriet, inklusive vid återanslutning. En ny spelomgång gör en ny slumpning. Acceptans: alla 30 nummer förekommer exakt en gång, oavsett deltagarantal; samma spelomgång behåller tilldelningen vid omladdning och återanslutning. Fördelningen får inte avslöja lösningen.


Förtydligande – slumpade nissenummer: endast backend. Numren visas inte på TV, mobil eller i detektivboken och skickas inte i klientdata. Acceptans: kontrollera att slumpade nissenummer inte exponeras i klienternas API-svar eller realtidsmeddelanden. Detta ersätter tidigare förslag om visning i detektivboken.


## Nisseidentitet och slumpad byroll
Nissenamnet är den synliga identiteten i spelet och ska vara unikt bland samtliga 30 nissar. Vid varje ny spelomgång slumpas byroller åt nissarna, även nissar utan spelare. Byrollen kopplas till nissens interna slumpade nisse-ID i backend. Permanent karaktärs-ID identifierar grafik och utseende; namn används för synlig identifiering i samtal, ledtrådar, alibin, detektivbok och gissningsvy. Rolltilldelningen ska vara kompatibel med scenariot och låsas under spelomgången, inklusive återanslutning. Öppet: exakt lista över byroller, namnval för nissar utan spelare samt uppläsning av egenskrivna namn.


## Storyanknutna unika byroller
Varje spelomgång har 30 unika byroller, en per nisse, utan dubbletter. Byroller får vara knutna till den aktuella storyn (exempelvis Tomteland) och dess miljöer, relationer och berättelseinnehåll. Rollerna slumpas till samtliga 30 nissar enligt grundspecifikationen och scenariots kompatibilitetskrav. Acceptans: exakt 30 olika roller tilldelas, varje nisse har exakt en roll, tilldelningen är stabil under spelomgången och förenlig med scenariot. Tomteland har en fast bank med 30 unika byroller gemensam för samtliga scenarier inom storyn. Exakta roller återstår att definiera.


## Fast storyspecifik rollbank
Tomteland återanvänder samma 30 byroller i alla sina mysterier. Rollernas identiteter är fasta inom storyn, men kopplingen mellan nisse och byroll slumpas vid varje ny spelomgång. Illustrationer, röster och rollanknutet berättelseinnehåll kan återanvändas. Andra stories kan ha egna rollbanker. Exakt rollista återstår.


## Storyspecifika platskopplingar för byroller och föremål
Varje byroll och varje föremål i storyns fasta banker ska ha naturliga kopplingar till minst en av storyns platser och får vara förknippad med flera platser. Kopplingarna är fasta inom storyn och oberoende av slumpad nisse–roll-tilldelning och aktuell lösning. Mystery Creator använder dem för trovärdiga berättelser, relationer, samtal och ledtrådar. En naturlig platskoppling är inte bevis för närvaro vid händelsen eller för händelseplatsen. Validator ska kontrollera kompatibilitet och att platskopplingar inte i sig avslöjar lösningen i strid med grundspecifikationens svårighetskrav. Acceptans: varje roll och föremål har minst en giltig platsreferens; flera platsreferenser stöds. Exakta kopplingar och eventuell jämn fördelning av roller mellan platser återstår att besluta.


## Storyspecifika relationer mellan byroller
Berättelsens fasta relationer knyts till byroller, inte till nissarnas permanenta karaktärs-ID, namn eller utseende. När byroller slumpas till nissar följer rollernas relationer med till respektive nisse i spelomgången. Relationer kan återanvändas för samtal, ledtrådar och relationskartan och ska vara kompatibla med scenariot. Acceptans: vid ändrad rolltilldelning följer relationerna rollerna, inte tidigare nissar; relationerna är stabila under spelomgången och vid återanslutning. Exakt relationsbank och eventuella scenariospecifika tillägg återstår att definiera.


## Offentliga och dolda relationer i detektivboken
Samtliga 30 nissar och deras offentliga grundrelationer är synliga i detektivbokens relationskarta från spelstart. Offentliga relationer omfattar yrkesroller, samarbeten och vardagliga kontakter. Dolda relationer, exempelvis konflikter och hemligheter, upptäcks genom samtal och ledtrådar; de får inte exponeras i klientdata innan behörig upptäckt. Privata upptäckter omfattas av grundspecifikationens gemensamma spridningsgräns. Validator ska kontrollera att offentliga relationer inte avslöjar lösningen för tidigt. Acceptans: alla 30 nissar och offentliga relationer visas från start; dolda relationer visas först efter behörig upptäckt. Exakta relationer och presentation återstår.


# Nissebilder – krav och bildtext

Gäller alla 32 spelarnissar (unisex, ingen könsuppdelning; 20 klara). Se spelets dokumentation (32 nissar och unisex 2026-12-19, hål för ansiktet, inga skägg, gratis AI-bildtjänst).

## Krav
- En färdig bild per nisse, framifrån, hela kroppen. Inga lager.
- PNG med **äkta genomskinlighet**: bakgrunden och hålet för ansiktet ska vara genomskinliga (inget vitt, inget rutmönster inbakat i bilden).
- Ett **avlångt (oval) hål** för ansiktet, likadant på alla nissar, i samma läge och storlek. Ingenting hänger in över hålet (hår, luva, skägg får ligga runt det).
- **Inget skägg på nya nissar, varken tjejer eller killar.** Barnnissar som i referensbilderna. Undantag: de nuvarande skäggiga testnissarna får finnas kvar (beslut 2026-12-19).
- **Unisex:** nissarna är varken tjejer eller killar. Skriv "a young tomte child", inte "girl" eller "boy".
- Spetsig luva med pälskant, spetsiga öron, kläder med mönster som matchar luvan, krage eller halsduk. Alla ska se ut att höra ihop med spelets dokumentation och `lobby-tv-nissar.png`.
- Fiktiva figurer. Aldrig ett verkligt foto till en AI-tjänst.
- Läs tjänstens villkor innan bilderna läggs i repot.

## Bildtext (engelska, att klistra in i bildtjänsten)
> A cute young Swedish tomte child for a children's Christmas game, front view, full body, clean-shaven, no beard. Painted storybook illustration, warm colors, same style as the reference image. Tall pointed red hat with a white fur trim, pointed elf ears, hair visible below the hat, cozy winter coat with patterns matching the hat, scarf or collar, mittens and boots. The face is an empty tall oval hole, fully transparent, with nothing drawn inside and nothing hanging into it, so a photo can be placed behind it. Transparent PNG background, no text, no watermark.

Variera luvans färg, frisyr och kläder så att varje nisse blir unik.


# Berättar-alvar – krav och bildtext

Gäller de 4 berättar-alvarna (2 kvinnliga, 2 manliga). Se spelets dokumentation (2026-12-19, fyra berättar-alvar) och. Spelet slumpar en alv som berättare per spel.

## Krav
- 4 alvar: 2 kvinnliga och 2 manliga, tydligt olika (hår, kläder, färger) men i samma stil som nissarna och bakgrunderna (spelets dokumentation, spelets dokumentation).
- Alvar är inte nissar: **spetsiga öron och en liten spetsig mössa eller hätta, men ingen tomteluva med pälskant**. Vänliga, lite högtidliga berättare, inte busiga.
- Framifrån, hela kroppen, i samma stil som nissarna. Ingen hålbild: alvens eget ansikte är målat (ingen spelare placerar sitt foto här).
- Transparent PNG/WebP med äkta genomskinlighet (inget rutmönster inbakat). En bild per alv, cirka 600 px bred.
- En egen mun som kan bytas ut mot ett öppet läge när alven talar (två bilder per alv: sluten och öppen mun), eller en mun som kan ritas över i spelet. Bestäms vid implementationen.
- Fiktiva figurer. Aldrig ett verkligt foto till en AI-tjänst. Inga skägg på de kvinnliga alvarna; de manliga får ha kort skägg eller vara slätrakade.
- Läs tjänstens villkor innan bilderna läggs i repot.

## Bildtext (engelska, att klistra in i bildtjänsten)
Använd en rad per alv. Byt [kvinna/man], hår och kläder.

> A friendly Swedish Christmas storyteller elf for a children's game, [woman / man], front view, full body. Painted storybook illustration, warm colors, same style as the reference image. Pointed elf ears, a small pointed forest-green cap without fur trim, [long braided hair / short hair], a calm kind smile, closed mouth, a cozy long coat in [deep green / burgundy / night blue / gold] with a patterned scarf, holding a small glowing lantern. Clearly an elf, not a tomte: no tall red tomte hat. Transparent PNG background, no text, no watermark.

Förslag på variation: alv 1 kvinna med lång fläta och grön mössa. Alv 2 kvinna med kort hår och vinröd mössa. Alv 3 man med kort skägg och nattblå mössa. Alv 4 man, slätrakad, med guldgul mössa.

Rösterna beskrivs i spelets dokumentation: ljusa, långsamma och tydliga. Kvinnlig alv har kvinnlig röst.

## Videoklipp (alv-1)
De första tre klippen av en äldre skäggig alv (röd mössa, grön rock) ligger i `web/public/alvar/`. De är gjorda i Leonardo.ai (Hailuo) och bearbetade så här: rutmönstret i bakgrunden är borttaget, klippen är beskurna och förminskade till 718 × 480 och kodade som WebM (VP9) med äkta genomskinlighet, utan ljud (spelet har egna röstklipp).

| Fil | Rörelse | Längd |
|---|---|---|
| `alv-1-berattar.webm` | talar med öppna händer | 6,6 s |
| `alv-1-halsar.webm` | vinkar och blinkar | 6,6 s |
| `alv-1-lykta.webm` | lyktan och halsduken kommer in från sidan | 6,6 s |

Obs: alven är beskuren i överkanten av källbilden (mössans topp syns inte) och i nederkanten (vid knäna). Kontrollera mot nästa bild. Genomskinlig WebM visas i Chrome, Edge och Firefox, men inte säkert i Safari.


# Bakgrundsbilder (miljöer)

Bilderna är gjorda i Leonardo.ai (fria nivån) i samma stil: filmiskt målad, realistisk vinternatt i en skandinavisk julby, nattblå himmel, varma lyktor och fönsterljus, röda trähus, snö. Läs tjänstens villkor innan fler bilder läggs i repot. Inga personer eller text i bilderna.

## Filer
`web/public/bakgrunder/<miljö>.webp` (TV, 1920×1080) och `<miljö>-m.webp` (mobil, 1080×1920), WebP. Originalen är cirka 5 MB (JPEG) och kortas ned till 110–215 kB.

| Miljö | Fil | Används i fas (platshållare) |
|---|---|---|
| Byn | `by` | lobby, introduktion, final, startsidan |
| Gamla biblioteket | `biblioteket` | runda 1 |
| Skogsstigen | `skogsstigen` | runda 2 |
| Tomteverkstaden | `tomteverkstaden` | runda 3 |
| Frusna sjön | `frusna-sjon` | runda 4 |
| Kyrkan | `kyrkan` | runda 5 |

Kopplingen fas till miljö ligger i `web/src/scenes.ts` och är en platshållare tills mysteriets platser är definierade. Torget och Pepparkaksbageriet finns inte som bilder än.

## Val av bild
Varje miljö gavs 4 varianter. Den med den mörkaste och lugnaste mitten valdes så att text och knappar blir läsbara. En mörk toning läggs dessutom över bilden i CSS.

## Stilblock och prompt
Stilblock för alla bilder (en scen per bild, lägg scenen efter `Scene:`):
> Cinematic, softly painted realistic winter-night illustration, Scandinavian Christmas village, deep navy-blue night sky with a few stars and gently falling snow, warm golden lantern and window glow as the only light sources, red-painted wooden houses with white trim and snow on the roofs, snow-covered fir trees, small wreaths with red bows, strings of warm fairy lights, soft reflections and gentle mist, a darker, quiet, uncluttered center for game text. Palette: night blueC50, pine greenB35, Christmas redB1E20, warm gold #D4A64A, dark woodF, cream #F3DEB3. Cozy and slightly mysterious, never scary. No people, no text, no logos, no watermark, no frame. Scene: …

Negativ prompt: `collage, multiple scenes, split screen, grid, panels, border, frame, text, people`.
