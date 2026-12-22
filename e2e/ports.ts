// Portar för lokala webbläsartester. Två arbetskataloger kör e2e samtidigt genom att ge varsin uppsättning (#358).
// Bygg webben med samma värden: VITE_TEST_API_PORT och VITE_TEST_WEB_PORT.
export const API_PORT = Number(process.env.TEST_API_PORT ?? 3000)
export const WEB_PORT = Number(process.env.TEST_WEB_PORT ?? 4173)
