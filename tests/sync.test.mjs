import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { REPO, applyBlock, syncedHeader } from './lib.mjs';

const S = '<S>';
const E = '<E>';
const SCRIPT = join(REPO, 'scripts/sync-shared.mjs');

test('applyBlock replaces only the marked region', () => {
  const out = applyBlock(`a\n${S}\nold\n${E}\nb`, `${S}\nnew\n${E}`, S, E);
  assert.equal(out, `a\n${S}\nnew\n${E}\nb`);
});

test('applyBlock leaves text without markers unchanged', () => {
  assert.equal(applyBlock('a\nb', `${S}\nnew\n${E}`, S, E), 'a\nb');
});

test('check:shared passes on the repo', () => {
  const r = spawnSync('node', [SCRIPT, '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

/** Copy shared/ and plugins/ into a throwaway root and run the script against it. */
function withTree(fn) {
  const root = mkdtempSync(join(tmpdir(), 'democruit-sync-'));
  try {
    cpSync(join(REPO, 'shared'), join(root, 'shared'), { recursive: true });
    cpSync(join(REPO, 'plugins'), join(root, 'plugins'), { recursive: true });
    const run = (...args) =>
      spawnSync('node', [SCRIPT, ...args], { encoding: 'utf8', env: { ...process.env, DEMOCRUIT_TEST_ROOT: root } });
    fn(root, run);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const MAP = JSON.parse(readFileSync(join(REPO, 'shared/references/map.json'), 'utf8'));
const [refFile, refSkills] = Object.entries(MAP).find(([, skills]) => skills.length > 0);
const copyPath = (root) => join(root, 'plugins/democruit-career/skills', refSkills[0], 'references', refFile);

test('every synced reference starts with the sync header', () => {
  const text = readFileSync(copyPath(REPO), 'utf8');
  assert.equal(text.split('\n')[0], syncedHeader(refFile));
  assert.equal(text, `${syncedHeader(refFile)}\n${readFileSync(join(REPO, 'shared/references', refFile), 'utf8')}`);
});

test('sync-shared fails on a stale synced reference and sync repairs it', () => {
  withTree((root, run) => {
    writeFileSync(copyPath(root), readFileSync(copyPath(root), 'utf8') + '\nlocal edit\n');
    const r = run('--check');
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, new RegExp(refFile.replace('.', '\\.')));
    assert.equal(run().status, 0);
    assert.equal(run('--check').status, 0);
  });
});

test('sync-shared fails on a stale ground-rules block', () => {
  withTree((root, run) => {
    const skill = join(root, 'plugins/democruit-career/skills', refSkills[0], 'SKILL.md');
    writeFileSync(skill, readFileSync(skill, 'utf8').replace('## Ground rules', '## Ground rules\n\n- stale'));
    const r = run('--check');
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, new RegExp(refSkills[0]));
  });
});

test('sync-shared fails when the map names a missing skill folder', () => {
  withTree((root, run) => {
    const mapPath = join(root, 'shared/references/map.json');
    const map = JSON.parse(readFileSync(mapPath, 'utf8'));
    map[refFile] = [...map[refFile], 'no-such-skill'];
    writeFileSync(mapPath, JSON.stringify(map));
    const r = run('--check');
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, /no-such-skill/);
    assert.equal(run().status, 1, 'sync must also refuse a missing skill folder');
    assert.ok(!existsSync(join(root, 'plugins/democruit-career/skills/no-such-skill')), 'sync must not create skill folders');
  });
});

test('a map typo does not delete existing synced copies', () => {
  withTree((root, run) => {
    const mapPath = join(root, 'shared/references/map.json');
    writeFileSync(mapPath, JSON.stringify({ [refFile]: ['no-such-skill'] }));
    assert.ok(existsSync(copyPath(root)), 'precondition: synced copy exists');
    const r = run();
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.ok(existsSync(copyPath(root)), 'sync must not delete synced copies while the map has errors');
  });
});

test('sync-shared fails on a duplicate skill name across plugins', () => {
  withTree((root, run) => {
    const dup = 'resume-critique';
    cpSync(join(root, 'plugins/democruit-career/skills', dup), join(root, 'plugins/democruit/skills', dup), { recursive: true });
    const r = run('--check');
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, /duplicate skill name "resume-critique" across plugins/);
  });
});
