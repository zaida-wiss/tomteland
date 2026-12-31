# Designsystem – Tomteland

Utkast, 2026-12-19. Bygger på ägarens referensbilder (`docs/design/referens/`) och godkända beslut i `docs/DECISIONS.md` (konststil, symboler och ren spelplan, ram, berättaren). Senaste uttryckliga beslut gäller. Det som står under ”Att bekräfta” är mitt förslag, inte beslut.

## Stil
- **Tecknad på ett verklighetstroget sätt**, genom hela spelet: TV, mobiler, nissar, bakgrunder, skyltar och minispel. Ingen blandning med annan stil. (Beslut.)
- **Hellre symboler än text** (ägaren, 2026-12-19). Synlig text är kort och används bara när en symbol inte räcker. Varje symbol har ett tillgängligt namn (`aria-label`) och går att förstå utan färg. (Beslut.)
- **Undantag: fördelar och köp** (ägaren, 2026-12-27, [#797](https://github.com/zaida-wiss/tomteland/issues/797)). De visas som ett vardagsföremål med transparent bakgrund i stället för en symbol: bruten rulle (Avslöja uppdrag), kikare (Tjuvkika), hänglås med nyckel (Friköp), vante som lägger ett mynt i en pung (Tjuvknep), träpil med rosett (Peka ut, ägaren 2026-12-30), telefon (samtal) och anteckningstavla (uppdrag). Namnet står i text bredvid, så bilden har inget eget tillgängligt namn. Filer: `web/public/fordelar/`.
- **Ren spelplan.** Få element, stora tydliga ytor, mycket luft. (Beslut.)
- Reducerad rörelse respekteras (`prefers-reduced-motion`).

## Minimalism och informationsnivåer
Ägarens önskan (2026-12-19): skärmen ska vara minimalistisk. Stora fina ytor går till spelet, med minimalt med knappar och information. Det som kan vara diskret ska vara diskret, och det som kräver uppmärksamhet ska märkas.

Tre nivåer, och varje nivå får sitt eget sätt att synas. Det är samma sak på TV och mobil:

| Nivå | Vad | Så syns det | Exempel |
|---|---|---|---|
| 1. Kräver uppmärksamhet nu | Det spelaren måste göra eller märka | Stor, ljus guld/vit mot mörk bakgrund, ibland rörelse och ljud, högst en eller två knappar i taget (beslut 2026-12-22) | Nedräkning, ”Din tur”, vinnarvalet, huvudknappen |
| 2. Behövs för att följa spelet | Stöd för att hänga med | Normal storlek, ljus text på frostat glas, i ramen på fasta platser | Rundmärke, spelarpanel, titelskylt |
| 3. Diskret | Sällan behövt | Liten, dämpad, utan egen skylt, syns först när man söker det | TV:ns val, protestknappen, ”Byt bild”, version |

Regler:
- **Ett fokus per skärm.** Mer än en nivå-1-sak samtidigt är för mycket.
- **Mitten är för spelet.** Ramen tar högst cirka en femtedel av ytan. Allt som inte behövs för att spela göms eller blir nivå 3.
- **Färre knappar.** En huvudknapp per skärm. Övriga val är symboler utan text (se Symboler).
- **Stora ytor, stora mål.** Hellre få stora ytor än många små.
- **Färg betyder något, och bara en sak.** Se färgroller nedan. Färg är aldrig ensam bärare av information: lägg alltid till form eller symbol (✓, ⌛, ⛔), eftersom ungefär var tolfte man har nedsatt färgseende (sekundär uppgift, ej verifierad mot primärkälla).

## Färgroller
Skyltar och paneler är frostat glas (beslut 2026-12-20). Raderna om pergament gäller bara där pergament fortfarande förekommer, inte som skyltmaterial.

Paletten nedan används med fasta roller. Kontrast är uträknad (WCAG-relativ luminans) mot de bakgrunder de används på.

| Roll | Färg | Används för | Mäts mot | Kontrast |
|---|---|---|---|---|
| Uppmärksamhet | guld `#FFD36B` (ljus) | Nedräkning, ”din tur”, vald vinnare | natt `#142C50` | 9,8:1 |
| Brödtext på mörkt | varm vit `#FFF7DB` | Text på natt, trä och röd | natt / trä / röd | 13,0 / 10,0 / 8,5:1 |
| Text på skylt | trä `#59351F` | Text på pergament | pergament `#F3DEB3` | 8,1:1 |
| Rubrik på skylt | julröd `#8B1E20` | Rubriker på pergament | pergament | 6,9:1 |
| Ok / klar / ansluten | ljusgrön `#6FD07F` + ✓ | Redo, ansluten | natt | 7,3:1 |
| Varning / frånkopplad | korallröd `#FF6B5E` + symbol | Frånkopplad, upptaget namn | natt | 5,0:1 |
| Väntar | orange `#FFB347` + ⌛ | Väntar på spelare | natt | 7,8:1 |
| Diskret | dämpad pergament, 60 % | Nivå 3 | natt | minst 4,5:1 (kontrolleras vid bygge) |

Att undvika (uträknat): guld `#D4A64A` på pergament är bara 1,7:1 och får inte användas för text eller ikoner där. Den gamla statusgrönen `#2E7D32` på natt är bara 2,7:1 och ersätts av ljusgrönt. Guld på röd är 4,1:1: bara stor text och symboler (3:1 räcker för icke-text).

## Tillgänglighet och UX (krav)
Källor: [WCAG 2.2 – vad är nytt](https://w3.org/WAI/standards-guidelines/wcag/new-in-22/), [WCAG 1.4.3 Kontrast](https://w3.org/WAI/WCAG21/Understanding/contrast-minimum.html), [WebAIM om kontrast](https://webaim.org/articles/contrast/).
- **Text:** minst 4,5:1; stor text (24 px eller 18,66 px fet) minst 3:1. Ingen avrundning uppåt.
- **Ikoner, ramar och knappkanter:** minst 3:1 mot angränsande färg (1.4.11).
- **Tryckytor:** minst 24×24 CSS-pixlar (WCAG 2.2, 2.5.8). Målet i spelet är mycket större: minst 48 px på mobil och stora ytor på TV.
- **Färg ensam:** aldrig. Alltid symbol eller form.
- **Listor i gissningen:** misstänkt, föremål, plats och motiv visas som en lista som scrollas neråt, med samma design i alla fyra. Ett tryck på en rad väljer den. Rader och bilder är minst 48 px på mobil, och varje rad har en ljudknapp (ägaren 2026-12-24, [#684](https://github.com/zaida-wiss/tomteland/issues/684)). Det finns inget svep åt sidan i gissningen.
- **Svep mellan bilder:** där man väljer egen nisse sveper man åt sidan, figur och namn var för sig. Kanten av nästa bild sticker fram. Små pilar ‹ › finns för den som hellre trycker (ägaren 2026-12-23, [#565](https://github.com/zaida-wiss/tomteland/issues/565)).
- **Kameran:** överallt där spelet använder kameran går det att zooma in och ut medan den är igång: nyp, eller tryck på de diskreta symbolerna − och + (ägaren 2026-12-23, [#560](https://github.com/zaida-wiss/tomteland/issues/560)).
- **Symboler:** alla har tillgängligt namn (`aria-label`). Synlig text är kort.
- **Rörelse:** respektera `prefers-reduced-motion`. Blinkande eller rörligt får inte vara enda signalen.
- **Fokus:** synligt fokus på alla knappar (för tangentbord och skärmläsare).
- **Ljud:** allt som sägs finns också som text. Berättaren och pipen är tillägg, inte enda källa.

TV på avstånd ([Amazons riktlinjer för TV-gränssnitt](https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines.html), [Android för TV](https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv)):
- Låg informationstäthet och stor, kraftig text. Källorna anger olika exakta mått, så värdena nedan är mitt förslag att provas på riktig TV.
- **Säker yta:** viktiga delar och text inom innersta 90 % av skärmen (överskanning varierar mellan TV-apparater). Ramen får gärna gå ut mot kanten, men rundmärke och knappar ska ligga inom säker yta.
- **Textstorlek på TV:** brödtext minst cirka 28 px vid 1080p, rubriker minst cirka 48 px. (Förslag, att prova.)
- **Läsbart på håll:** kort text, hög kontrast, ett tydligt fokus per vy.

## Färger
Paletten i `docs/specs/UI_SPEC.md` behålls, den passar referensbilderna: julröd `#8B1E20`, grangrön `#234B35`, guld `#D4A64A`, trä `#59351F`, pergament `#F3DEB3`, vinternatt `#142C50`. Bakgrund: nattblå vinterkväll med snö och varma lyktor.

Skillnad mot tidigare beslut: UI_SPEC säger ”varm 3D-sagostil”. Ägarens senaste beslut är ”tecknad och verklighetstrogen” och referensbilderna visar mjukt målade figurer. Det senare gäller. Paletten gäller fortfarande.

## TV: fast ram (på samma ställe genom hela spelet)
Ramen byter aldrig plats mellan lobby, intro, rundor och final. Bara innehållet i mitten byts.

| Plats | Del | Innehåll |
|---|---|---|
| Uppe till vänster | Anslutningsskylten i miniatyr | Skylten ryms helt på spelbrädet, med QR-koden till vänster och texten till höger; koden är minst 6,5 rem och texten minst 12 px (ägaren 2026-12-30, [#1318](https://github.com/zaida-wiss/tomteland/issues/1318), ersätter #1004). När spelet startar flyttar skylten från lobbyn hit och blir liten: QR-kod, rumskod och länk, snyggt samlade på minimal yta (beslut 2026-12-23, [#464](https://github.com/zaida-wiss/tomteland/issues/464)). |
| Uppe till vänster, under skylten | Prickar (rundmärket) | Inget nummer för runda eller rum visas. Tio små prickar, en per plats. Aktuell plats är större, fylld och lyser svagt, besökta är små och fyllda, kommande är små ringar. Väldigt diskret, på minimal yta: bara en hint om hur långt man har kommit. Efter prickarna finns en liten stjärna för finalen. I finalen är alla prickar fyllda, och stjärnan är större och lyser. Ingen synlig text, men det tillgängliga namnet är ”Plats 3 av 10” (beslut 2026-12-23, [#464](https://github.com/zaida-wiss/tomteland/issues/464)). I detektivstugan och auktionssalen, som är egna platser mellan de vanliga, är den lämnade platsen besökt, ingen prick är aktuell och namnet är till exempel ”Detektivstugan, efter plats 3 av 10” (ägaren 2026-12-30, [#1231](https://github.com/zaida-wiss/tomteland/issues/1231)) |
| I innehållet, under spelarlistan | Titelskylt | Spelets eller minispelets namn, med en rad instruktion, som frostat glas. Placeringen är inte bekräftad av ägaren. |
| Uppe till höger | TV:ns val | ⏸/▶ ⏭ ↻ ⏹ 🔊, diskret |
| Högst upp i mitten | TV-kontrollen | En diskret fjärrkontroll, från att spelet har startat. Har en spelare kontrollen står namnet bredvid. Spelarlistan börjar under den ([sessionsspecen](../specs/SESSION_SPEC.md#tv-kontrollen-beslut-2026-12-30-1213)). |
| Uppe i mitten | Kompakt spelarlista (alltid synlig) | Porträtt, namn, 🪙-siffra för tomtepengar (dold medan ett resultat visas, ägaren 2026-12-28, #1101). Ramen runt porträttet är grön när spelaren är ansluten och röd, med kryss och grå bild, när anslutningen är tappad. Fler än åtta spelare: högst tio per rad, bara spelarens namn och inga tomtepengar, två rader till och med 20 och sedan tre; panelen tar högst en tredjedel av höjden (beslut 2026-12-23, #591). Spelarlistan är en container med fast bredd; spelarkorten krymper efter antalet spelare och kan gå till två rader. Vid många spelare får den stora panelen läggas ner för att ge två eller tre rader spelarkort (beslut 2026-12-23, #429). Den stora spelarpanelen med större porträtt visas bara i lobbyn och mellan minispel och döljs under pågående minispel (beslut 2026-12-20). Med upp till 30 spelare syns alla hela tiden som små porträtt i ett rutnät som växer med antalet (beslut 2026-12-20); placeringsnummer står i kanten av varje rad så att man förstår hur raderna går, och spelaren med mest tomtepengar står överst (poängställningen räknas i tomtepengar); varje spelare visar också om hen har gissat och hur många gissningar som är kvar (beslut 2026-12-20). Varje spelare är ett stående kort: rad 1 en större profilbild så att man ser vilken nisse det är, rad 2 namnet, rad 3 tomtepengar (mynt med siffra) och antal gissningar kvar som en symbol med siffran i mitten; har spelaren inga gissningar kvar är symbolen grånad (släckt). Saldot syns för alla; storlekar och siffror vid många spelare är inte avgjorda. |
| Nere till vänster | Berättaren | Alven. Står fast hela spelet. Det hon säger står bredvid henne i nedre marginalen, i en liten ruta av frostat glas, och skrivs ut medan hon pratar (beslut 2026-12-23). |
| Mitten | Innehåll | Berättelse, minispel, nedräkning, val |

**Spelbrädet** (spelarlistan) är ett frostat glasband från kant till kant ovanpå himlen, minst en femtedel av höjden och likadant genom hela spelet. Bakgrunden har alltid skärmens bredd och står på nederkanten; är skärmen högre fyller brädet ovanför (beslut 2026-12-22, #378).

Ram: frostat glas utan tjock ram. Snö och lyktor finns i bakgrundsbilderna, inte som ramdekor. Skyltar och paneler är frostat glas (inte pergament eller trä). Nissarna sitter i runda guldramar, utom i TV:ns spelarpanel där ramen visar anslutningen. (Beslut 2026-12-20, ersätter tecknat trä och pergamentskyltar.)

### Ramens placering (TV)
Uppe till vänster: anslutningsskylten i miniatyr och prickarna under den. Uppe i mitten: spelarna (porträtt med ram för anslutning, namn, mynt med siffra). Uppe till höger: TV:ns knappar (symboler med förklaring vid hovring). Nere till vänster: berättaren. I lobbyn: en träskylt framför berättaren med ”Välkommen till Tomteland” på en träbräda och därunder en mörk ruta med guldkant: QR-kod till vänster och till höger (#1318) ”Spelnummer”, numret stort, adressen, ”Gå med” (beslut 2026-12-24, #441) och ”Titta på distans” (beslut 2026-12-27, #994), och spelarnissarna står på marken bredvid (beslut 2026-12-22). Nissenamnet under dem står på en rad (beslut 2026-12-22, #305). Allt är fast mot skärmen, inte mot någon panel, och ligger på samma ställe genom hela spelet.

## TV: stor text i minispelen (beslut 2026-12-27, ägaren, #993)
Minispelens instruktioner, spelvyer och resultat fyller ytan mellan spelbrädet och skärmens nederkant. Innehållet förstoras så långt det ryms: ingen skroll, inget kapat, inget delat ord och inget bakom berättaren. Med många spelare krymps det hellre något än att något kapas. Platsen för berättarens textruta sparas bara när rutan syns.

## Minispel i helskärm (ägaren 2026-12-28, #1140)

Undantag från det frostade glaset, bara på TV:n medan ett minispel förbereds, spelas eller redovisas:

- Bakgrunden täcker hela skärmen. Ingen ram, panel eller annan bakgrund bakom.
- Skridskoåkningen och Skridskoloppet visar sin bana, övriga minispel platsens bild.
- Alven står nere i vänster hörn, ovanpå bakgrunden, utan att täcka spelet eller tavlan.
- I skridskospelen dras åkare, spår och hinder ihop mot horisonten, så att alven inte täcker den yttersta.
- Platsens bild tonas så mycket att texten håller kontrasten 4,5:1.
- Text utan panel har mörk textskugga. Resultattavlan och kort som hör till spelet behåller sin egen yta.

## Mobil
Samma stil, men ingen fast spelarpanel. Titelskylt uppe. En enda huvudknapp längst ned, i glas med grön kant, med kort text (till exempel ”Klar” eller ”Nästa”). Detektivboken öppnas med en diskret ikon uppe till vänster, och i finalen görs slutgissningen i den (beslut 2026-12-22, #330). Övriga val (pausa, lämna, spelbok, gissa) är diskreta symbolknappar med tillgängligt namn (nivå 3). Spelbok, information och gissning ligger uppe till vänster (beslut 2026-12-24, #441). Grönt betyder bara klar eller ansluten (✓) och rött betyder varning eller att lämna, utom i [tidtagningens knappar](../specs/minispel/README.md#tidtagningens-knappar-ägaren-2026-12-30-1262). Ingen bakåtpil förrän navigeringen är beslutad. Egen nisse visas stor. Saldot visas som mynt med siffra, aldrig som ordet ”tomtepengar”. (Ur den mobilbild som ägaren visade; den är inte sparad i repot eftersom den innehåller ett foto.)

### Tyst mobil medan TV:n berättar (beslut 2026-12-20, ändrat 2026-12-23)
När TV:n går igenom spelregler eller berättaren (alven) talar står det ”Titta på TV:n” på mobilen, som annars är så tom som möjligt. Spelaren kan ändå byta vy, till exempel öppna detektivboken. TV:n visar det som sägs i en liten ruta bredvid berättaren. Den som gått ifrån ska inte ha missat något när den kommer tillbaka, så texten sparas i detektivboken. Text som är lika för alla står på TV:n och läses upp; mobilen upprepar den inte. Det gäller all information som rör alla, även resultat och rätta svar: mobilen hålls ren från text, visar bara det egna och hänvisar till TV:n (ägaren 2026-12-27, #981, övriga vyer i #982). Gissningen går att öppna även medan ett minispel pågår (beslut 2026-12-24, #441). Undantag: Pausa och Lämna finns kvar som pyttesmå symbolknappar (med tillgängligt namn), och Lämna kräver en bekräftelseruta (kontrollfråga) innan spelaren lämnar: ”Stanna kvar” är huvudknappen och har fokus, och under den ligger den röda ”Ja, lämna” med symbol. Rutan står mitt på skärmen, så att ett dubbeltryck på Lämna-symbolen inte lämnar spelet (ägaren 2026-12-30, [#1319](https://github.com/zaida-wiss/tomteland/issues/1319)). Under ett pågående minispel finns ingen Pausa, bara Lämna.

## Fast marginal och alltid samma symboler (beslut 2026-12-23, #441)
Mobil och TV har en marginal som är densamma hela spelet. Spelbok och Gissa finns bara på mobilen, inte på TV:n (beslut 2026-12-24). Den ändras aldrig, varken i minitävlingar eller annars, om inte spelet uttryckligen säger något annat. Symbolerna är lätta, med konturer, och mjukt gula. Inte samma färg som ▶ ⏸ ↻ ⏹. På mobilen ligger Spelbok, information och gissning uppe till vänster, utan text och med minst 48 px tryckyta. Aldrig någon knapp för dem mitt i vyn (beslut 2026-12-24). Informationssymbolen öppnar en ruta med det senaste berättaren sagt och reglerna för pågående steg, med ljudknapp. Man kryssar i och stänger rutan när man är klar (beslut enligt rekommendation, delegerat av ägaren 2026-12-26, [#445](https://github.com/zaida-wiss/tomteland/issues/445)).

Under spelet har symbolraden en egen remsa överst på mobilen, så att den inte täcker något (beslut 2026-12-27, [#895](https://github.com/zaida-wiss/tomteland/issues/895)). Vyerna hålls täta under den: nissen, namnet och saldot står i bredd, och på skärmar lägre än 640 px står fasens namn bara för skärmläsare. Would you rather, samtalet och ritarens vy har egen plats för symbolerna och får ingen remsa. `e2e/marginal-overlap.spec.ts` vaktar att ingen symbol täcker en rubrik eller bild.

## Kanter: fokus och uppmärksamhet (beslut 2026-12-23)
- Fokus nu: grön kant, 3 px och utan symbol, samma grön som ”ansluten” (ägaren 2026-12-26, ersätter den röda kanten från 2026-12-23). Det gäller allt som ska få uppmärksamhet, på alla skärmar. Obligatoriska val och fält får den först när man försöker gå vidare utan att ha fyllt i dem (beslut 2026-12-23). Inga stora ifyllda knappar eller block som tar fokus hela tiden.
- Texten man ska läsa först är gul `#FFD36B` (9,8:1 mot natt), till exempel ”Placera din nisse” (beslut 2026-12-24, #747). Högst en sådan text per vy, och den är också fet eller större än texten omkring, så att färgen inte är ensam signal. Texter i rutor är centrerade med luft ned och in i rutan.
- Uppmärksamhet i andra hand: gul kant eller text. Den gröna fokuskanten används bara till det som ska få uppmärksamhet nu, till exempel knappen för nästa steg och en marginalsymbol när man behöver titta där: 3 px kant, prick och ett namn som säger varför (beslut 2026-12-24, #441). Grönt är `#3ECF6E`, samma som ramen för en ansluten spelare (`--fokus` i `web/src/style.css`).
- Kanten kombineras alltid med symbol eller text. Färg är aldrig ensam signal.

## Tom skärm (beslut 2026-12-22, ägaren)
Skärmen är så tom som möjligt, så att det som ska få fokus får uppmärksamheten.
- Alla spelare förutsätts klara av att klicka och dra. Reglage och annat som stör fokus tar ingen plats.
- Knappar som ändå behövs, för den som inte klarar att dra, är diskreta symboler i marginalen.
- Alla ska kunna delta och få stöd när något är svårt, enligt WCAG 2.2 nivå AA.
- All text går alltid att läsa.
- Startsidan har före spelstart bara ljud som småknapp, och ingen titelruta. En inställningsknapp kommer först när det finns något att ställa in (#376). [Målbild](referens/startsida-tv-mal.png) (#354).
- I TV:ns väntrum före spelstart finns Avsluta kvar, med bekräftelse, så att rummet går att stänga (#376). Bekräftelsen lyder: ”Avsluta spelet? Spelarnas namn, bilder och anteckningar raderas och rummet stängs. Spelet går inte att fortsätta.” Den gäller även Avsluta under spelet (#391).
- Uppläsning av text startas med en liten diskret ljudsymbol som man trycker på. Inget annat reglage för uppläsningen. I alla minispel är det samma nissröst med telefonljud som i Julcharader (beslut 2026-12-23). Undantag: [samtal i spelet](../specs/MOBIL_SPEC.md), där rösten hörs direkt när man svarar.
- Högst en eller två knappar väcker uppmärksamhet, och bara för det som ska väljas härnäst.
- Det som rör hela spelet ligger uppe till höger i marginalen. Spelarens egna saker (Spelbok, information, gissning) ligger uppe till vänster, som symboler utan text, fasta under hela spelet (beslut 2026-12-24, #441).
- Det som bara rör det som händer just nu ligger som små symboler i marginalen.
- Barn klickar gärna på allt som syns. Inget som lämnar spelet eller på annat sätt gör något oavsett avsikt får hända av ett enda klick.

## Fingerstyrning utan reglage (beslut 2026-12-20, ägaren)
Allt som går att styra med fingrar på skärmen styrs med gester direkt på skärmen, inte med reglage, skjutreglage eller plus/minus-knappar.
- **Zooma** med två fingrar (nyp/spreta), till exempel kartor, relationskarta och bevisbilder.
- **Vrida** med två fingrar.
- **Flytta** med ett finger.
- **Placera** genom att dra och släppa, till exempel nissar i svarsrutor, strykning i detektivboken, bud.
- **Fotot i starten:** spelaren flyttar, zoomar och vrider bilden med fingrarna så att ansiktet passar i nissens hål. Inga reglage.
- Stora träffytor, mjuk respons och tydlig återkoppling (nissen lyfts, hålet lyser när bilden sitter rätt).
- **För den som inte kan dra** går samma sak med tryck eller tangentbord (WCAG 2.2, 2.5.7 Dragging Movements), via diskreta symboler enligt [Tom skärm](#tom-skärm-beslut-2026-12-22-ägaren). Misstankeskalan kan till exempel stegas med tryck.
- **Undantag, misstankarna (ägaren 2026-12-31, [#1394](https://github.com/zaida-wiss/tomteland/issues/1394)):** graden är en guldkula på en linje med fem punkter, enligt [skissen](referens/detektivbok-mobil-misstankar.webp). Kulan dras, eller så trycker man på en punkt. Den är mer än dubbelt så stor som punkterna, så graden syns utan färg.
- Exakta gester per vy är öppet.

## Symboler (förslag)
▶ fortsätt · ⏸ pausa · ⏭ hoppa över · ↻ börja om · ⏹ avsluta · 🔊/🔇 ljud · 🪙 tomtepeng (ett silvermynt med en tomte, bara konturer i mörkare grå, [#320](https://github.com/zaida-wiss/tomteland/issues/320)) · ✓ redo · ⌛ väntar · 📷 egen bild · 🎲 slumpa namn · 👍/👎 röst · ✋ protest.
Tomtepengar, rundor och status visas som symbol + siffra. Egna ikoner ritas i samma tecknade stil när bildbiblioteket finns (#82).

**Undantag (beslut 2026-12-20):** tills ritade ikoner finns används Unicode-emoji som tillfälliga symboler. Det räknas inte som avvikelse från stilen. Emoji ser olika ut på olika telefoner, så de ska bytas mot ritade ikoner.

## Figurer
- **Nissarna**: 30 figurer enligt `docs/design/CHARACTERS.md`, i runda guldramar.
- **Berättaren**: en alv som inte bor i Tomtebyn och bara berättar om vad som händer där. Tills vidare en enkel tecknad alv (SVG) som syns nere till vänster. Målad, rörlig version tas fram av ägaren eller en tecknare och läggs in som bildfiler eller loopad film.

## Att bekräfta
- Att nivåerna och färgrollerna ovan är rätt (mitt förslag utifrån ägarens önskan om minimalism).
- Att TV-textstorlekar och säker yta prövas på en riktig TV.
- Vilka minispel och vyer som får egna titelskyltar och bakgrundsbilder.
- Typsnitt: referensbilderna har en kraftig serif med skuggad guldtext. Förslag: Georgia/serif tills ett fritt typsnitt valts.
- Om tomtepengar ska visas i spelarpanelen under hela spelet eller bara mellan rundorna.

## Genomförande
Delas upp i små ärenden, se ärende #49.

## Samma moment, samma utseende (ägaren 2026-12-30, #1283)
Ett moment som återkommer har samma stil och uppbyggnad varje gång (ägaren). Raderna i tabellen är tolkningar, ej bekräftade. Ny kod använder de gemensamma delarna. `web/src/sammaStil.test.tsx` vaktar reglerna.

| Del | Regel |
|---|---|
| Momentets namn | Auktionen (”Nisseauktion”) och detektivstugan har namnet överst som rubrik, i alla lägen, på TV och mobil (klassen `moment`). På mobilen ersätter namnet rundans rubrik, som finns kvar för skärmläsare. |
| Tid som är kvar | ⌛, tiden och ”kvar”, i guld. Under en minut ”45 sekunder kvar”, annars ”2:59 kvar” (`TidKvar`). Spelklockor med en enda stor siffra är inte del av regeln. |
| Start och stopp i tidtagningar | Grön Start och röd Stopp med symbol och text (`KlockKnapp`, #1262). |
| Klar och Redo | Grön knapp med bock och text (`ReadyButton`, #967), även i kameravyerna (#1302). |
| Starta ändå | Vanlig glasknapp, likadan inför ett minispel och i kameravyn (`StartaAnda`, #1302). |
| Starta kameran | Knappen till nästa steg, med ritad kamerasymbol och text, aldrig emoji (#1302). |
| Samtal | Grön lur svarar, röd liggande lur lägger på, likadant för anonyma och köpta samtal (`Lurar`). |
| Köpen Samtal och Uppdrag | Bild, namn och pris under, likadant i auktionen och detektivstugan (`CallShop`). |

## Frostat glas (beslut 2026-12-19)
All text som ska läsas står på samma glas som berättarens ruta: `rgba(13, 32, 62, .2)`, `blur(5px) brightness(.42)` (dämpar ljusa bakgrunder, beslut 2026-12-28, #1122), kant `#ffffff38`, text `#fff7db`. Gäller TV och mobil genom hela spelet (beslut 2026-12-23, #585). Måtten står en gång i koden, som `--glas` i `web/src/style.css`. Text som hör ihop delar platta. Ingen ruta ligger inuti en annan ruta, och text som bara upprepar något som redan syns tas bort. Undantag är det man trycker på eller skriver i, och välkomsten på lobbyskyltens träbräda (beslut 2026-12-24, #441).

- **Knappar:** genomskinligt glas med tunn ljus kant. Knappen till nästa steg har grön kant (samma grön som fokus, 3 px, klassen `nasta`, ägaren 2026-12-26), högst två per skärm. Aldrig ifyllda, utom tidtagningens stora runda knapp: grön `#1B6E3C` med pil och ”Start”, eller röd `#8B1E20` med fyrkant och ”Stopp”, vit text (ägaren 2026-12-30, #1262; att de är ifyllda är en tolkning).
- **Mobilen:** nissen, namnet, tomtepengarna och lobbyn ligger fritt på bakgrunden med snövit text, utan ruta. Mobilen visar inte om andra är anslutna. `e2e/glas.spec.ts` mäter det i alla vyer.

**Resultattavlan** är undantaget från glaset (ägaren 2026-12-28, [#1103](https://github.com/zaida-wiss/tomteland/issues/1103)): en egen mörkblå tavla i ägarens julram, direkt mot bakgrunden utan panel. Se [minispelens resultat](../specs/minispel/README.md#resultat-och-poäng-beslut-2026-12-24).

Paneler är samma glas, utan tjock ram. Rubriker är guld (`#ffd98a`). Bakgrundsbilden ska synas igenom: det gäller också dialogerna (informationsrutan, Misstankar, samtalet), och toningen över scenen är lätt (beslut 2026-12-28, #1122). Ljus och guld text ska klara 4,5:1 även över helvitt. Skärmen med vad som har hänt har ingen ruta alls: händelsens bild fyller skärmen med gul text i den mörka nedre delen. Hur många som är klara står aldrig i en panel; det syns bara i spelbrädet. Fasens rubrik är liten och diskret; bara informationsnivå 1 är stor och stark.


## Visuell referens för Tomteland
https://github.com/zaida-wiss/tomtelandets-hemliga-nissar är visuell och UX-mässig referens. Eftersträva samma minimalistiska julstil, färgpalett, typografi, komponentuttryck, TV-layout, responsiva mobilflöden och konsekventa övergångar. GAME_SPEC.md styr funktionalitet och godkända tillgänglighetskrav; referenslösningar anpassas vid konflikt. Referensrepot är endast läsreferens och får inte ändras. Tickets för UI ska ange relevanta referensvyer och verifiera TV och mobil.


## Svarsbilder i Would you rather

Leonardo.ai har använts med Dynamic och Creative. Creative kan ha bidragit till ett mer sagolikt uttryck. Använd alltid den gemensamma stilprompten tillsammans med motivet oavsett läge. Utgå från DESIGN_SYSTEM.md, BAKGRUNDER.md och NISSE_BILDKRAV.md. Svarsbilder är färdiga scener med tecknade ansikten. Hålet för spelarfoton gäller spelarpjäserna.

Kvadratiskt original, målat ut till alla kanter. Håll motivet centralt så att det kan beskäras till rektangulära bildytor. Låt spelet visa svarstexten under motivet. Alla fem svar ska synas samtidigt utan vita restytor.

### Gemensam stilprompt för Leonardo


Tomteland. Cinematic, softly painted realistic Scandinavian Christmas storybook illustration. Warm golden lantern and window glow, deep night blue #142C50, pine green #234B35, Christmas red #8B1E20, warm gold #D4A64A, dark wood #59351F and cream #F3DEB3. Cozy, playful, slightly mysterious. Match the reference. For the main character use a young beardless Swedish tomte child with expressive face, pointed ears, tall red fur-trimmed hat, patterned winter coat and scarf. Scene: [motif]. Square 1:1, one clear action, strong silhouette readable at thumbnail size. Keep key details near the center, with a quiet painted lower edge for cropping. Full bleed color to every edge. No lettering, no captions, no white margins, no frame.

## Det som rullar (beslut 2026-12-27, ägaren, #1039)
En lista eller ett rutnät som rullar får **minst två tredjedelar av skärmens höjd**. Behöver det plats göms rubriker och annat som inte behövs för valet, inte marginalsymbolerna.

## Fast mobilvy
Från anslutning till final ska mobilvyn ligga still i alla nuvarande och framtida lägen, inklusive berättarläge, spelläge, gissningsläge och röstningsläge. Hela spelet ska gå att spela utan skrollning. Undantaget är långa listor och rutnät (gissningen, misstankarna, spelboken), som får skrollas neråt (beslut enligt rekommendation, delegerat av ägaren 2026-12-24), #174. Använd flikar för skilda vyer som anteckningar, misstänkta och relationer. Båda nissarna i Would you rather dras på samma fasta yta. Se GAME_SPEC.md.
