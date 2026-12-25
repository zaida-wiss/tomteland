// Döda interna länkar i specarna och dokumenten (#680): varje relativ länk ska peka på en fil som finns,
// och ett #ankare ska finnas i målfilen.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const dokument = (dir) => readdirSync(join(root, dir), { withFileTypes: true }).flatMap((post) => {
  const sokvag = join(dir, post.name);
  if (post.isDirectory()) return dokument(sokvag);
  return post.name.endsWith('.md') ? [sokvag] : [];
});
const filer = [...dokument('docs'), 'AGENTS.md', 'GAME_SPEC.md', 'GLOSSARY.md']
  .filter((f) => existsSync(join(root, f)) && statSync(join(root, f)).isFile());

const slug = (rubrik) => rubrik.toLowerCase().trim()
  .replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const ankare = (fil) => new Set(readFileSync(join(root, fil), 'utf8').split('\n')
  .map((rad) => rad.match(/^#{1,6}\s+(.*)$/)?.[1])
  .filter(Boolean)
  .map(slug));

const lankar = (fil) => [...readFileSync(join(root, fil), 'utf8').matchAll(/\]\(([^)\s]+)\)/g)]
  .map((m) => m[1])
  .filter((url) => !/^(https?:|mailto:)/.test(url));

test('varje intern länk i specarna pekar på en befintlig fil', () => {
  const trasiga = [];
  for (const fil of filer) {
    for (const url of lankar(fil)) {
      const [sokvag, ank] = url.split('#');
      const mal = sokvag ? join(root, dirname(fil), sokvag) : join(root, fil);
      if (!existsSync(mal)) { trasiga.push(`${fil}: ${url} (filen finns inte)`); continue; }
      if (ank && mal.endsWith('.md') && !ankare(relative(root, mal)).has(ank)) {
        trasiga.push(`${fil}: ${url} (ankaret finns inte)`);
      }
    }
  }
  expect(trasiga).toEqual([]);
});
