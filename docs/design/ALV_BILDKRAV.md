# Berättar-alvar – krav och bildtext

Gäller de 4 berättar-alvarna (2 kvinnliga, 2 manliga). Se `docs/DECISIONS.md` (2026-12-19, fyra berättar-alvar) och ärende #105. Spelet slumpar en alv som berättare per spel.

## Krav
- 4 alvar: 2 kvinnliga och 2 manliga, tydligt olika (hår, kläder, färger) men i samma stil som nissarna och bakgrunderna (`docs/design/referens/`, `docs/design/BAKGRUNDER.md`).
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

Rösterna beskrivs i `docs/DECISIONS.md`: ljusa, långsamma och tydliga. Kvinnlig alv har kvinnlig röst.

## Videoklipp (alv-1)
De första tre klippen av en äldre skäggig alv (röd mössa, grön rock) ligger i `web/public/alvar/`. De är gjorda i Leonardo.ai (Hailuo) och bearbetade så här: rutmönstret i bakgrunden är borttaget, klippen är beskurna och förminskade till 718 × 480 och kodade som WebM (VP9) med äkta genomskinlighet, utan ljud (spelet har egna röstklipp).

| Fil | Rörelse | Längd |
|---|---|---|
| `alv-1-berattar.webm` | talar med öppna händer | 6,6 s |
| `alv-1-halsar.webm` | vinkar och blinkar | 6,6 s |
| `alv-1-lykta.webm` | lyktan och halsduken kommer in från sidan | 6,6 s |

Obs: alven är beskuren i överkanten av källbilden (mössans topp syns inte) och i nederkanten (vid knäna). Kontrollera mot nästa bild. Genomskinlig WebM visas i Chrome, Edge och Firefox, men inte säkert i Safari.
