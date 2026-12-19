# Röstskript

`npm run voice` skapar nissrösterna i förväg från manuset (`charadeManuscript()` i `server/src/charades.ts`) och sparar dem som `web/public/audio/<klipp-id>.mp3`. Inget körs under spelet och inga nycklar behövs.

## Engångsinställning (på din dator)
1. Installera Piper och ffmpeg: `pip install piper-tts`, och ffmpeg från din pakethanterare.
2. Hämta den svenska rösten `sv_SE-nst-medium.onnx` och `sv_SE-nst-medium.onnx.json` från https://huggingface.co/rhasspy/piper-voices/tree/main/sv/sv_SE/nst/medium och lägg dem i samma mapp.
3. Kör `npm run build` och sedan `VOICE_MODEL=/sökväg/sv_SE-nst-medium.onnx npm run voice`.

Befintliga klipp hoppas över. Ta bort en fil för att skapa den på nytt. `PITCH` (standard 1.25) och `TEMPO` (standard 0.95) ändrar hur busig rösten låter. `VOLUME` (standard 0.5) styr hur starkt klippen är. iPhone ignorerar webbsidans volymreglage, så nivån sätts i själva filerna. Provlyssna och justera. `PHONE` (standard 1) filtrerar rösten till telefonljud, 300–3400 Hz i mono, som i ett vanligt samtal; `PHONE=0` stänger av. Berättarens klipp (`berattare-*`) görs med `NARRATOR_PITCH` (1.12), `NARRATOR_TEMPO` (0.82) och `NARRATOR_VOLUME` (0.9): ljusare och långsammare än nissarna, utan eko, med basen dämpad (highpass 140 Hz) och diskanten lyft (+4 dB vid 3,5 kHz) så att orden hörs tydligt. De får inget telefonljud.

`npm run voice -- --lista` skriver manuset som en lista (klipp-id och text) om du hellre läser in klippen själv. Spara då filerna som `<klipp-id>.mp3`.

## Licens (kontrollerad 2026-12-19)
- NST-datan som rösten bygger på har licensen CC Zero (public domain) enligt Språkbankens katalog.
- Modellkortet för `nst medium` i Piper-rösterna anger datasetets licens som CC0, och KBLabs modell på Hugging Face anger `cc0-1.0`.
- CC0 tillåter kommersiellt bruk utan krav på namnangivelse. Detta är ingen juridisk rådgivning.
