# Bakgrundsbilder (miljöer)

Bilderna är gjorda i Leonardo.ai (fria nivån) i samma stil: filmiskt målad, realistisk vinternatt i en skandinavisk julby, nattblå himmel, varma lyktor och fönsterljus, röda trähus, snö. Läs tjänstens villkor innan fler bilder läggs i repot. Inga personer eller text i bilderna.

## Filer
`web/public/bakgrunder/<miljö>.webp` (TV, 1920×1080) och `<miljö>-m.webp` (mobil, 1080×1920), WebP. Originalen är cirka 5 MB (JPEG) och kortas ned till 110–215 kB.

| Miljö | Fil | Används i fas (platshållare) |
|---|---|---|
| Detektivstugan | `detektivstugan` | fönstret efter minispelet ([#1117](https://github.com/zaida-wiss/tomteland/issues/1117)), ägarens bild |
| Byn | `by` | lobby, introduktion, final, startsidan |
| Gamla biblioteket | `biblioteket` | runda 1 |
| Skogsstigen | `skogsstigen` | runda 2 |
| Tomteverkstaden | `tomteverkstaden` | runda 3 |
| Frusna sjön | `frusna-sjon` | runda 4 |
| Kyrkan | `kyrkan` | runda 5 |

Kopplingen fas till miljö ligger i `web/src/scenes.ts` och är en platshållare tills mysteriets platser är definierade. Torget, Bastun, Pepparkaksbageriet, Renstallet och Julpostkontoret finns inte som bilder än ([#580](https://github.com/zaida-wiss/tomteland/issues/580)). Färdiga prompter: [#593](https://github.com/zaida-wiss/tomteland/issues/593)–[#599](https://github.com/zaida-wiss/tomteland/issues/599).

## Förlagor i Lovable-repot
Miljöer som auktionssalen och biblioteket ska utgå från hur de ser ut i ägarens Lovable-repo ([beslut](../DECISIONS.md), 2026-12-21, förtydligat 2026-12-22). Auktionssalen (`auktionssalen`, visas under auktionen) är hämtad ur Lovable-repot (`bg-auktionssal.jpg`) 2026-12-27.

## Val av bild
Varje miljö gavs 4 varianter. Den med den mörkaste och lugnaste mitten valdes så att text och knappar blir läsbara. En mörk toning läggs dessutom över bilden i CSS.

## Stilblock och prompt
Stilblock för alla bilder (en scen per bild, lägg scenen efter `Scene:`):
> Cinematic, softly painted realistic winter-night illustration, Scandinavian Christmas village, deep navy-blue night sky with a few stars and gently falling snow, warm golden lantern and window glow as the only light sources, red-painted wooden houses with white trim and snow on the roofs, snow-covered fir trees, small wreaths with red bows, strings of warm fairy lights, soft reflections and gentle mist, a darker, quiet, uncluttered center for game text. Palette: night blue #142C50, pine green #234B35, Christmas red #8B1E20, warm gold #D4A64A, dark wood #59351F, cream #F3DEB3. Cozy and slightly mysterious, never scary. No people, no text, no logos, no watermark, no frame. Scene: …

Negativ prompt: `collage, multiple scenes, split screen, grid, panels, border, frame, text, people`.
