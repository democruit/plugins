import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR, PLUGIN_REL, repoFiles, readText, lineOf, isBinary } from './lib.mjs';

const files = repoFiles(ROOT);
const texts = files.map((f) => [f, readText(join(ROOT, f))]).filter(([, t]) => t !== null);

function findAll(re, flags = 'gi') {
  const hits = [];
  const rx = new RegExp(re.source, flags);
  for (const [file, text] of texts) {
    let m;
    while ((m = rx.exec(text))) hits.push({ file, line: lineOf(text, m.index), match: m[0] });
  }
  return hits;
}

test('no em dash anywhere', () => {
  const hits = findAll(/\u2014/, 'g');
  assert.deepEqual(
    hits.map((h) => `${h.file}:${h.line} contains an em dash`),
    [],
  );
});

test('no secrets', () => {
  // client[_]secret is spelled with a class so this file does not match itself.
  const re = /sk-[A-Za-z0-9]{20,}|Bearer\s+[A-Za-z0-9._-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY|client[_]secret|api[_-]?key\s*[:=]|password\s*[:=]/i;
  const hits = findAll(re);
  assert.deepEqual(
    hits.map((h) => `${h.file}:${h.line} looks like a secret (${h.match.slice(0, 12)})`),
    [],
  );
});

test('brand spelling', () => {
  const hits = findAll(/democruit[ ]labs/, 'gi').filter((h) => h.match !== 'Democruit Labs');
  assert.deepEqual(
    hits.map((h) => `${h.file}:${h.line} spells the brand "${h.match}", expected "Democruit Labs"`),
    [],
  );
});

const pluginDir = PLUGIN_DIR;
test('plugin folder file rules', { skip: !existsSync(pluginDir) && `${PLUGIN_REL} missing` }, () => {
  const rels = repoFiles(pluginDir);
  const problems = [];
  if (rels.length >= 512) problems.push(`plugin folder has ${rels.length} files, limit is under 512`);
  for (const rel of rels) {
    const full = join(pluginDir, rel);
    const st = lstatSync(full);
    const name = rel.split('/').pop();
    if (name === '.DS_Store') problems.push(`${rel} is a .DS_Store file`);
    if (st.isSymbolicLink()) {
      problems.push(`${rel} is a symlink`);
      continue;
    }
    const isPng = name.toLowerCase().endsWith('.png');
    if (!isPng && st.size >= 262144) problems.push(`${rel} is ${st.size} bytes, non-PNG files must be under 262144`);
    if (!isPng && isBinary(readFileSync(full))) problems.push(`${rel} is a binary file that is not a .png`);
  }
  assert.deepEqual(problems, []);
});

const SKILL_NAMES = [
  'ats', 'resume-build', 'drafts', 'research', 'cover-letter',
  'resume-edit', 'export', 'start', 'interview', 'agenda',
  'website', 'allowance', 'resume-review', 'tailor', 'track',
  'linkedin', 'bullet-rewriter', 'jd-decoder',
];
const readmePath = join(pluginDir, 'README.md');
const readme = existsSync(readmePath) ? readFileSync(readmePath, 'utf8') : '';

test('plugin README length', () => {
  const prose = readme.replace(/```[\s\S]*?```/g, ' ');
  const words = prose.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40, `${PLUGIN_REL}/README.md has ${words} words outside code blocks, need at least 40`);
});

test('README lists every skill', () => {
  const missing = SKILL_NAMES.filter((n) => !readme.includes(`\`${n}\``));
  assert.deepEqual(missing, []);
});

test('plugin README covers both platforms', () => {
  const required = ['/plugin install democruit@democruit', 'ChatGPT', 'Codex', 'https://democruit.com/support'];
  assert.deepEqual(required.filter((s) => !readme.includes(s)), []);
});

test('README states data destinations', () => {
  const required = [
    'https://mcp.democruit.com/mcp',
    'OAuth',
    'info@democruit.com',
    'https://democruit.com/privacy-policy',
    'https://democruit.com/terms-of-service',
  ];
  assert.deepEqual(required.filter((s) => !readme.includes(s)), []);
});

test('changelog version', () => {
  const changelogPath = join(ROOT, 'CHANGELOG.md');
  assert.ok(existsSync(changelogPath), 'CHANGELOG.md is missing');
  const version = JSON.parse(readFileSync(join(pluginDir, '.claude-plugin/plugin.json'), 'utf8')).version;
  assert.ok(
    readFileSync(changelogPath, 'utf8').includes(`## [${version}]`),
    `CHANGELOG.md has no "## [${version}]" heading`,
  );
});

test('no stale plugin path', () => {
  const hits = findAll(/claude\/democruit/, 'g');
  assert.deepEqual(hits.map((h) => `${h.file}:${h.line} still names the old claude plugin path`), []);
});

test('no pending review notes in repo text', () => {
  const hits = findAll(/legal[ ]review/i);
  assert.deepEqual(hits.map((h) => `${h.file}:${h.line} has a pending review note`), []);
});
