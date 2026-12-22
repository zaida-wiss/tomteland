import { expect, test } from 'vitest';
import { columnFor } from './tavla.mjs';

const issue = (state, ...labels) => ({ state, labels: labels.map((name) => ({ name })) });

test('kortets kolumn följer ärendet', () => {
  expect(columnFor(issue('CLOSED', 'status: PR'))).toBe('Done');
  expect(columnFor(issue('OPEN', 'status: blockers'))).toBe('Blockers');
  expect(columnFor(issue('OPEN', 'status: in progress', 'upptagen'))).toBe('In Progress');
  expect(columnFor(issue('OPEN', 'status: PR'))).toBe('PR');
  expect(columnFor(issue('OPEN', 'status: fail'))).toBe('Fail');
  expect(columnFor(issue('OPEN'))).toBe('Backlog');
});
