#!/usr/bin/env node
// Usage: node scripts/sync-shared.mjs [--check]
// 1. Rewrites the ground-rules block in every SKILL.md of every plugin from that plugin's
//    source file (shared/ground-rules.md for MCP skills, shared/ground-rules-career.md for career skills).
// 2. Writes every shared reference listed in shared/references/map.json into
//    skills/<skill>/references/<file>.md as a header line plus the source content,
//    and removes synced copies the map no longer lists.
// With --check nothing is written; exits 1 listing stale or malformed files.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, PLUGINS, applyBlock, syncedHeader } from '../tests/lib.mjs';

const check = process.argv.includes('--check');
const stale = [];
const errors = [];
const rel = (p) => relative(ROOT, p);
const count = (text, m) => text.split(m).length - 1;

/** Skill folders (name to absolute path) of one plugin. */
function skillDirs(plugin) {
  const dir = join(plugin.dir, 'skills');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => [e.name, join(dir, e.name)])
    .sort(([a], [b]) => a.localeCompare(b));
}

function update(file, current, next) {
  if (current === next) return;
  stale.push(rel(file));
  if (!check) writeFileSync(file, next);
}

// Ground-rules blocks.
for (const plugin of Object.values(PLUGINS)) {
  const block = readFileSync(join(ROOT, plugin.groundRules), 'utf8').trimEnd();
  const others = Object.values(PLUGINS).filter((p) => p !== plugin);
  for (const [, dir] of skillDirs(plugin)) {
    const file = join(dir, 'SKILL.md');
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    const foreign = others.filter((p) => text.includes(p.groundRulesStart) || text.includes(p.groundRulesEnd));
    if (foreign.length > 0) {
      errors.push(`${rel(file)}: carries the block markers of ${foreign.map((p) => p.groundRules).join(', ')}`);
      continue;
    }
    const s = plugin.groundRulesStart;
    const e = plugin.groundRulesEnd;
    if (count(text, s) !== 1 || count(text, e) !== 1 || text.indexOf(e) < text.indexOf(s)) {
      errors.push(`${rel(file)}: expected exactly one ${plugin.groundRules} block`);
      continue;
    }
    update(file, text, applyBlock(text, block, s, e));
  }
}

// Shared references.
const refsDir = join(ROOT, 'shared/references');
const mapPath = join(refsDir, 'map.json');
const map = existsSync(mapPath) ? JSON.parse(readFileSync(mapPath, 'utf8')) : {};
const allSkills = new Map();
for (const plugin of Object.values(PLUGINS)) {
  for (const [name, dir] of skillDirs(plugin)) {
    if (allSkills.has(name)) errors.push(`duplicate skill name "${name}" across plugins`);
    allSkills.set(name, dir);
  }
}

const wanted = new Set();
for (const [file, skills] of Object.entries(map)) {
  const source = join(refsDir, file);
  if (!/^[a-z0-9-]+\.md$/.test(file) || !existsSync(source)) {
    errors.push(`shared/references/map.json: "${file}" is not a file in shared/references`);
    continue;
  }
  if (!Array.isArray(skills)) {
    errors.push(`shared/references/map.json: "${file}" must map to a list of skill names`);
    continue;
  }
  const content = `${syncedHeader(file)}\n${readFileSync(source, 'utf8')}`;
  for (const skill of skills) {
    const dir = allSkills.get(skill);
    if (!dir) {
      errors.push(`shared/references/map.json: "${file}" names skill "${skill}", which has no folder in any plugin`);
      continue;
    }
    const target = join(dir, 'references', file);
    wanted.add(target);
    const current = existsSync(target) ? readFileSync(target, 'utf8') : null;
    if (current === content) continue;
    stale.push(rel(target));
    if (!check) {
      mkdirSync(join(dir, 'references'), { recursive: true });
      writeFileSync(target, content);
    }
  }
}

// Synced copies the map no longer lists.
if (errors.length === 0) {
  for (const dir of allSkills.values()) {
    const refs = join(dir, 'references');
    if (!existsSync(refs)) continue;
    for (const name of readdirSync(refs)) {
      const target = join(refs, name);
      if (wanted.has(target) || !name.endsWith('.md')) continue;
      if (!readFileSync(target, 'utf8').startsWith('<!-- synced from shared/references/')) continue;
      stale.push(`${rel(target)} (not in map.json)`);
      if (!check) rmSync(target);
    }
  }
}

for (const e of errors) console.error(e);
if (check && stale.length > 0) console.error(`Out of date (run npm run sync:shared):\n  ${stale.join('\n  ')}`);
if (!check && stale.length > 0) console.log(`Updated ${stale.length} file(s):\n  ${stale.join('\n  ')}`);
if (stale.length === 0 && errors.length === 0) console.log('Shared ground rules and references are in sync.');
process.exit(errors.length > 0 || (check && stale.length > 0) ? 1 : 0);
