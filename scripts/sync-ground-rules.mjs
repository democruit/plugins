#!/usr/bin/env node
// Usage: node scripts/sync-ground-rules.mjs [--check]
// Rewrites the ground-rules block in every SKILL.md from shared/ground-rules.md or
// shared/ground-rules-standalone.md (chosen by which marker pair the file has).
// With --check nothing is written; exits 1 listing out-of-date or malformed files.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  PLUGIN_DIR,
  GROUND_RULES, GROUND_RULES_START, GROUND_RULES_END,
  GROUND_RULES_STANDALONE, GROUND_RULES_STANDALONE_START, GROUND_RULES_STANDALONE_END,
  applyBlock,
} from '../tests/lib.mjs';

const check = process.argv.includes('--check');
const kinds = [
  { block: GROUND_RULES, start: GROUND_RULES_START, end: GROUND_RULES_END },
  { block: GROUND_RULES_STANDALONE, start: GROUND_RULES_STANDALONE_START, end: GROUND_RULES_STANDALONE_END },
];

const skillsDir = join(PLUGIN_DIR, 'skills');
const stale = [];
const errors = [];
for (const name of readdirSync(skillsDir).sort()) {
  const file = join(skillsDir, name, 'SKILL.md');
  if (!existsSync(file)) continue;
  const text = readFileSync(file, 'utf8');
  const present = kinds.filter((k) => text.includes(k.start) || text.includes(k.end));
  if (present.length !== 1) {
    errors.push(`${name}: expected exactly one ground-rules block, found ${present.length}`);
    continue;
  }
  const kind = present[0];
  const count = (m) => text.split(m).length - 1;
  if (count(kind.start) !== 1 || count(kind.end) !== 1 || text.indexOf(kind.end) < text.indexOf(kind.start)) {
    errors.push(`${name}: malformed ground-rules markers`);
    continue;
  }
  const next = applyBlock(text, kind.block, kind.start, kind.end);
  if (next === text) continue;
  stale.push(name);
  if (!check) writeFileSync(file, next);
}

for (const e of errors) console.error(e);
if (check && stale.length > 0) {
  console.error(`Out of date (run npm run sync:rules): ${stale.join(', ')}`);
}
if (!check && stale.length > 0) console.log(`Updated ${stale.length} file(s): ${stale.join(', ')}`);
if (stale.length === 0 && errors.length === 0) console.log('Ground rules are in sync.');
process.exit(errors.length > 0 || (check && stale.length > 0) ? 1 : 0);
