// Vakt för ljudklippen till Rita-gissa (#510): varje ord i specen har ett klipp i web/public/audio.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { ritaGissaKlipp, ritaGissaOrd } from './rita-gissa-ord.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

test('orden-listan i specen har 200 vardagsord och 100 julord', () => {
  const { vardagsord, julord } = ritaGissaOrd();
  expect(vardagsord).toHaveLength(200);
  expect(julord).toHaveLength(100);
});

test('varje ord får ett eget klipp-id', () => {
  const klipp = ritaGissaKlipp();
  expect(klipp).toHaveLength(300);
  expect(new Set(klipp.map(({ id }) => id)).size).toBe(300);
});

test('inget klipp saknas i web/public/audio', () => {
  const saknas = ritaGissaKlipp()
    .map(({ id }) => `${id}.mp3`)
    .filter((fil) => !existsSync(join(root, 'web/public/audio', fil)));
  expect(saknas).toEqual([]);
});
