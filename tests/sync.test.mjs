import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { REPO, applyBlock } from './lib.mjs';

const S = '<S>';
const E = '<E>';

test('applyBlock replaces only the marked region', () => {
  const out = applyBlock(`a\n${S}\nold\n${E}\nb`, `${S}\nnew\n${E}`, S, E);
  assert.equal(out, `a\n${S}\nnew\n${E}\nb`);
});

test('applyBlock leaves text without markers unchanged', () => {
  assert.equal(applyBlock('a\nb', `${S}\nnew\n${E}`, S, E), 'a\nb');
});

test('check:rules passes on the repo', () => {
  const r = spawnSync('node', [join(REPO, 'scripts/sync-ground-rules.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
