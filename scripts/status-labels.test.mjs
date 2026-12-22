import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// Jobbet tavla får inte ha en concurrency-grupp: GitHub avbryter då köade körningar
// (de syns som Fail på PR:en), och skriptet tål flera körningar.
test('tavla-jobbet avbryts inte av nyare körningar', () => {
  const workflow = readFileSync(new URL('../.github/workflows/status-labels.yml', import.meta.url), 'utf8');
  const job = workflow.slice(workflow.indexOf('\n  tavla:'));
  expect(job).toContain('node scripts/tavla.mjs');
  expect(job).not.toMatch(/^\s+concurrency:/m);
});
