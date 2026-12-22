# Nissebilder – krav och bildtext

Gäller alla 30 spelarnissar (unisex, ingen könsuppdelning; 20 klara). Se `docs/DECISIONS.md` (unisex 2026-12-19, 30 nissar 2026-12-20, hål för ansiktet, inga skägg, gratis AI-bildtjänst).

## Krav
- En färdig bild per nisse, framifrån, hela kroppen. Inga lager.
- PNG med **äkta genomskinlighet**: bakgrunden och hålet för ansiktet ska vara genomskinliga (inget vitt, inget rutmönster inbakat i bilden).
- Ett **avlångt (oval) hål** för ansiktet, helst lika på alla nissar. Spelet lagrar form och läge per nisse (`web/src/elfHole.ts`). Ingenting hänger in över hålet (hår, luva, skägg får ligga runt det).
- **Inget skägg på nya nissar, varken tjejer eller killar.** Barnnissar som i referensbilderna. Undantag: de nuvarande skäggiga testnissarna får finnas kvar (beslut 2026-12-19).
- **Unisex:** nissarna är varken tjejer eller killar. Skriv "a young tomte child", inte "girl" eller "boy".
- Spetsig luva med pälskant, spetsiga öron, kläder med mönster som matchar luvan, krage eller halsduk. Alla ska se ut att höra ihop med `docs/design/referens/startsida-tv.png` och `lobby-tv-nissar.png`.
- Fiktiva figurer. Aldrig ett verkligt foto till en AI-tjänst.
- Läs tjänstens villkor innan bilderna läggs i repot.

## Bildtext (engelska, att klistra in i bildtjänsten)
> A cute young Swedish tomte child for a children's Christmas game, front view, full body, clean-shaven, no beard. Painted storybook illustration, warm colors, same style as the reference image. Tall pointed red hat with a white fur trim, pointed elf ears, hair visible below the hat, cozy winter coat with patterns matching the hat, scarf or collar, mittens and boots. The face is an empty tall oval hole, fully transparent, with nothing drawn inside and nothing hanging into it, so a photo can be placed behind it. Transparent PNG background, no text, no watermark.

Variera luvans färg, frisyr och kläder så att varje nisse blir unik.
