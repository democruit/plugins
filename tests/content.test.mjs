import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGINS, repoFiles, readText, lineOf, isBinary } from './lib.mjs';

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

for (const [pluginName, { dir: pluginDir, rel: PLUGIN_REL }] of Object.entries(PLUGINS)) {
test(`${pluginName}: plugin folder file rules`, { skip: !existsSync(pluginDir) && `${PLUGIN_REL} missing` }, () => {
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
}

const DEMOCRUIT_SKILL_NAMES = [
  'ats', 'resume-build', 'drafts', 'research', 'cover-letter',
  'resume-edit', 'export', 'start', 'interview', 'agenda',
  'website', 'allowance', 'resume-review', 'tailor', 'track',
];
const SKILL_NAMES = { democruit: DEMOCRUIT_SKILL_NAMES };
const REQUIRED_README = {
  democruit: {
    platforms: ['/plugin install democruit@democruit', 'ChatGPT', 'Codex', 'https://democruit.com/support'],
    destinations: [
      'https://mcp.democruit.com/mcp',
      'OAuth',
      'info@democruit.com',
      'https://democruit.com/privacy-policy',
      'https://democruit.com/terms-of-service',
    ],
  },
  'democruit-career': {
    platforms: [
      '/plugin marketplace add democruit/plugins',
      '/plugin install democruit-career@democruit',
      'No account',
      'ChatGPT',
      'Codex',
      'https://democruit.com/support',
    ],
    destinations: ['info@democruit.com', 'https://democruit.com/privacy-policy', 'https://democruit.com/terms-of-service'],
  },
};

/** Skill folder names of one plugin. */
function skillFolders(pluginDir) {
  const skillsDir = join(pluginDir, 'skills');
  return existsSync(skillsDir)
    ? readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
    : [];
}

/** README text without any section whose heading contains "Related plugin" (up to the next heading of the same or a higher level). */
function withoutRelatedPlugin(text) {
  const lines = text.split('\n');
  const out = [];
  let skipLevel = 0;
  for (const line of lines) {
    const h = /^(#{1,6})\s/.exec(line);
    if (h && skipLevel && h[1].length <= skipLevel) skipLevel = 0;
    if (h && !skipLevel && /related plugin/i.test(line)) skipLevel = h[1].length;
    if (!skipLevel) out.push(line);
  }
  return out.join('\n');
}

for (const [pluginName, { dir: pluginDir, rel: PLUGIN_REL }] of Object.entries(PLUGINS)) {
  const readmePath = join(pluginDir, 'README.md');
  const readme = existsSync(readmePath) ? readFileSync(readmePath, 'utf8') : '';

  test(`${pluginName}: plugin README length`, () => {
    const prose = readme.replace(/```[\s\S]*?```/g, ' ');
    const words = prose.split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 40, `${PLUGIN_REL}/README.md has ${words} words outside code blocks, need at least 40`);
  });

  test(`${pluginName}: README lists every skill`, () => {
    const names = SKILL_NAMES[pluginName] ?? skillFolders(pluginDir);
    const missing = names.filter((n) => !readme.includes(`\`${n}\``));
    assert.deepEqual(missing, []);
  });

  test(`${pluginName}: README names another plugin's skills only under "Related plugin"`, () => {
    const outside = withoutRelatedPlugin(readme);
    const leaked = Object.entries(PLUGINS)
      .filter(([other]) => other !== pluginName)
      .flatMap(([, p]) => skillFolders(p.dir))
      .filter((n) => outside.includes(`\`${n}\``));
    assert.deepEqual(leaked, [], `${PLUGIN_REL}/README.md names skills of another plugin outside a "Related plugin" section`);
  });

  test(`${pluginName}: plugin README install and support`, () => {
    assert.deepEqual(REQUIRED_README[pluginName].platforms.filter((s) => !readme.includes(s)), []);
  });

  test(`${pluginName}: README states data destinations`, () => {
    assert.deepEqual(REQUIRED_README[pluginName].destinations.filter((s) => !readme.includes(s)), []);
  });

  test(`${pluginName}: README names the MCP server only when the plugin has one`, { skip: PLUGINS[pluginName].mcp }, () => {
    assert.ok(!readme.includes('https://mcp.democruit.com/mcp'), `${PLUGIN_REL}/README.md must not name the MCP server URL`);
  });

  test(`${pluginName}: README says no account needed when there is no MCP`, { skip: PLUGINS[pluginName].mcp }, () => {
    assert.ok(/no account/i.test(readme), 'README must state that no account is needed');
  });
}

test('changelog version', () => {
  const pluginDir = PLUGINS.democruit.dir;
  const changelogPath = join(ROOT, 'CHANGELOG.md');
  assert.ok(existsSync(changelogPath), 'CHANGELOG.md is missing');
  const version = JSON.parse(readFileSync(join(pluginDir, '.claude-plugin/plugin.json'), 'utf8')).version;
  assert.ok(
    readFileSync(changelogPath, 'utf8').includes(`## [${version}]`),
    `CHANGELOG.md has no "## [${version}]" heading`,
  );
});

test('root README names both plugins and their install commands', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  const required = [
    ...Object.keys(PLUGINS).flatMap((name) => [`\`${name}\``, `/plugin install ${name}@democruit`, `plugins/${name}`]),
    'npm run sync:shared',
    'npm run check:shared',
    'evals/',
  ];
  assert.deepEqual(required.filter((s) => !readme.includes(s)), []);
  assert.deepEqual(['sync:rules', 'check:rules', 'sync-ground-rules'].filter((s) => readme.includes(s)), [], 'root README names removed scripts');
});

test('no stale plugin path', () => {
  const hits = findAll(/claude\/democruit/, 'g');
  assert.deepEqual(hits.map((h) => `${h.file}:${h.line} still names the old claude plugin path`), []);
});

test('no pending review notes in repo text', () => {
  const hits = findAll(/legal[ ]review/i);
  assert.deepEqual(hits.map((h) => `${h.file}:${h.line} has a pending review note`), []);
});
