# Röstskript

`npm run voice` skapar nissrösterna i förväg från manuset (`charadeManuscript()` i `server/src/charades.ts` och ledtrådarna i `clueManuscript()` i `server/src/clues.ts` (klippen `ledtrad-*`)) och sparar dem som `web/public/audio/<klipp-id>.mp3`. Det gäller också Would you rather-klippen (`wyrManuscript()` i `server/src/wyrQuestions.ts`, 40 frågor och 200 svar, #168). Ändras en sådan text ska den berörda filen tas bort och skapas på nytt. Inget körs under spelet och inga nycklar behövs.

Läsljuden i Bokstavsgröten (`ljud-<bokstav>.mp3`, #1222, å ä ö heter `aa`, `ae`, `oe`) står i `scripts/bokstavsljud.mjs`. De får nissrösten utan telefonfilter, som annars tar bort s- och f-ljuden. Hållbara konsonanter klipps ur en kort stavelse; klipptiderna gäller `sv_SE-nst-medium` med brus 0 och längd 1.6, så byts modell eller Piperversion ska de kontrolleras på nytt.

Orden i Rita-gissa (#510) läses ur `docs/specs/minispel/RITA_GISSA_ORD.md` och får samma nissröst, som `rita-vardag-N.mp3` och `rita-jul-N.mp3`. N är ordets plats i listan, så ändras ett ord eller ordningen ska de berörda filerna tas bort och skapas på nytt.

## Engångsinställning (på din dator)
1. Installera Piper och ffmpeg: `pip install piper-tts`, och ffmpeg från din pakethanterare.
2. Hämta den svenska rösten `sv_SE-nst-medium.onnx` och `sv_SE-nst-medium.onnx.json` från https://huggingface.co/rhasspy/piper-voices/tree/main/sv/sv_SE/nst/medium och lägg dem i samma mapp.
3. Kör `npm run build` och sedan `VOICE_MODEL=/sökväg/sv_SE-nst-medium.onnx npm run voice`.

De köpta samtalens klipp (`callManuscript()` i `server/src/callClips.ts`, `samtal-*`) har nissrösten. `samtal-lyft.mp3` är en sekunds tystnad och skapas inte av skriptet: `ffmpeg -f lavfi -i anullsrc=r=22050:cl=mono -t 1 -c:a libmp3lame -q:a 9 samtal-lyft.mp3`.

Befintliga klipp hoppas över. Ta bort en fil för att skapa den på nytt. Charadklippen skapas också om när frasen har ändrats: `web/public/audio/charad-klipp.json` håller reda på vilken text varje klipp lästes in från, och ett test fallerar tills klippen stämmer med fraserna. Övriga nisseklipp (bokstavsgröten, tips, Säker på det?, reaktionsfotofraserna, Gissa tiden och auktionens saker, `fordel-*`) spåras på samma sätt i `nisse-klipp.json`. `PITCH` (standard 1.25) och `TEMPO` (standard 0.95) ändrar hur busig rösten låter. `VOLUME` (standard 0.5) styr hur starkt klippen är. iPhone ignorerar webbsidans volymreglage, så nivån sätts i själva filerna. Provlyssna och justera. `PHONE` (standard 1) filtrerar rösten till telefonljud, 300–3400 Hz i mono, som i ett vanligt samtal; `PHONE=0` stänger av.

Berättaren på TV:n har en egen, kvinnlig röst (#582). Hämta `sv_SE-alma-medium.onnx` och `sv_SE-alma-medium.onnx.json` från https://huggingface.co/rhasspy/piper-voices/tree/main/sv/sv_SE/alma/medium, i samma mapp, och sätt `NARRATOR_MODEL=/sökväg/sv_SE-alma-medium.onnx`. Det behövs när ett klipp `berattare-*` saknas eller dess text har ändrats. Alla berättartexter spåras i `berattare-klipp.json`, och ett test fallerar tills klippen stämmer (#1104). `NARRATOR_LENGTH` (1.35, högre är långsammare) och `NARRATOR_PAUSE` (0.45 sekunder mellan meningarna) styr tempot. Berättaren får inget telefonljud och inget ändrat tonläge.

Läser rösten ett ord fel läggs ordet med sin ljudskrift i `scripts/uttal.mjs`, och de klipp som har ordet tas bort och skapas på nytt. Texten på skärmen ändras inte.

`npm run voice -- --lista` skriver manuset som en lista (klipp-id och text) om du hellre läser in klippen själv. Spara då filerna som `<klipp-id>.mp3`, och skriv för charadklippen in texten i `charad-klipp.json`.

## Licens (kontrollerad 2026-12-19)
- NST-datan som rösten bygger på har licensen CC Zero (public domain) enligt Språkbankens katalog.
- Modellkortet för `nst medium` i Piper-rösterna anger datasetets licens som CC0, och KBLabs modell på Hugging Face anger `cc0-1.0`.
- CC0 tillåter kommersiellt bruk utan krav på namnangivelse. Detta är ingen juridisk rådgivning.
- Berättarens röst (kontrollerad 2026-12-23): Alma av Daniel Nylander, [CC BY 4.0](https://huggingface.co/yeagersthlm/piper-voice-sv-alma). Licensen kräver att upphovspersonen anges. Det görs på TV:n när spelet är slut. Klippen är ändrade: långsammare tempo, dämpad bas och jämnad ljudnivå.
