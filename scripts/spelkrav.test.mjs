// Vakter för spelkraven 1–7 under ”Fasta krav” i AGENTS.md (#290).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');

const krav = read('AGENTS.md').split('Spelet:')[1].split('Arbetet:')[0]
  .split('\n').map((line) => line.match(/^(\d+)\. /)?.[1]).filter(Boolean);
const tabell = read('docs/design/CHECKLIST.md').split('## Spelkraven')[1] ?? '';
const rader = new Map(tabell.split('\n')
  .map((line) => line.split('|').map((cell) => cell.trim()))
  .filter(([, nr]) => /^\d+$/.test(nr))
  .map(([, nr, , tester, hand]) => [nr, { tester: tester.match(/[\w./-]+\.(test|spec)\.\w+/g) ?? [], hand }]));

test('varje spelkrav har ett test eller ett skäl att kontrolleras för hand', () => {
  expect(krav).toEqual(['1', '2', '3', '4', '5', '6', '7']);
  expect([...rader.keys()]).toEqual(krav);
  for (const [nr, { tester, hand }] of rader) {
    expect(tester.length > 0 || hand.length > 1, `krav ${nr}`).toBe(true);
  }
});

test('testerna i tabellen finns och körs i Verify', () => {
  const tester = [...rader.values()].flatMap((rad) => rad.tester);
  expect(tester.length).toBeGreaterThan(0);
  for (const fil of tester) {
    expect(fil).toMatch(/^((server\/src|web\/src|scripts)\/.+\.test\.\w+|e2e\/.+\.spec\.ts)$/);
    expect(existsSync(join(root, fil)), fil).toBe(true);
  }
});

// Krav 1: ett nytt bibliotek eller en ny adress måste läggas till här, så att
// ett AI-anrop inte kan smyga sig in i spelet utan att någon tar ställning.
const bibliotek = ['@fontsource/kalam', '@fontsource/lexend', '@noble/hashes', '@tomteland/shared',
  'mongodb', 'qrcode.react', 'react', 'react-dom', 'socket.io', 'socket.io-client'];
const adresser = ['127.0.0.1', 'tomteland-dev.vercel.app', 'www.w3.org'];

test('spelet har bara godkända bibliotek', () => {
  const använda = ['package.json', 'web/package.json', 'server/package.json', 'shared/package.json']
    .flatMap((fil) => Object.keys(JSON.parse(read(fil)).dependencies ?? {}));
  expect(använda.filter((namn) => !bibliotek.includes(namn))).toEqual([]);
});

test('spelkoden anropar bara godkända adresser', () => {
  const filer = ['web/src', 'server/src'].flatMap((mapp) => readdirSync(join(root, mapp), { recursive: true })
    .map((fil) => join(mapp, fil))
    .filter((fil) => /\.(tsx?|css)$/.test(fil) && !/\.test\.tsx?$/.test(fil)));
  const okända = [...filer, 'web/index.html'].flatMap((fil) =>
    [...read(fil).matchAll(/(?:https?|wss?):\/\/([\w.-]+)/g)]
      .filter(([, värd]) => !adresser.includes(värd))
      .map(([adress]) => `${fil}: ${adress}`));
  expect(okända).toEqual([]);
});
