import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// DEMOCRUIT_TEST_ROOT lets the harness self-test point the checks at throwaway trees.
export const ROOT = process.env.DEMOCRUIT_TEST_ROOT ? resolve(process.env.DEMOCRUIT_TEST_ROOT) : REPO;

// The sibling product repo, used only to check that linked Knowledge Center pages exist.
export const WORKSPACE = resolve(REPO, '../workspace');

export const GROUND_RULES = readFileSync(join(REPO, 'shared/ground-rules.md'), 'utf8').trimEnd();
export const GROUND_RULES_START = '<!-- democruit-ground-rules:start -->';
export const GROUND_RULES_END = '<!-- democruit-ground-rules:end -->';
export const GROUND_RULES_CAREER = readFileSync(join(REPO, 'shared/ground-rules-career.md'), 'utf8').trimEnd();
export const GROUND_RULES_CAREER_START = '<!-- democruit-ground-rules-career:start -->';
export const GROUND_RULES_CAREER_END = '<!-- democruit-ground-rules-career:end -->';
export const FIXTURE = JSON.parse(readFileSync(join(REPO, 'tests/fixtures/democruit-tools.json'), 'utf8'));

// .superpowers is the controller's git-ignored scratch workspace, not repo content.
const EXCLUDED_DIRS = new Set(['.git', 'node_modules', '.plans', '.superpowers']);

/** All files (relative POSIX paths) under root, excluding tooling and scratch folders. Symlinks are listed, not followed. */
export function repoFiles(root = ROOT) {
  const out = [];
  const walk = (dir, rel) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const relPath = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (EXCLUDED_DIRS.has(entry.name)) continue;
        walk(join(dir, entry.name), relPath);
      } else {
        out.push(relPath);
      }
    }
  };
  walk(root, '');
  return out.sort();
}

export function isBinary(buffer) {
  return buffer.includes(0);
}

/** Read a file as text, or null when it is binary. */
export function readText(path) {
  const buf = readFileSync(path);
  return isBinary(buf) ? null : buf.toString('utf8');
}

/**
 * Parse SKILL.md frontmatter. Values must be single-line plain scalars.
 * Throws on anything else (multi-line, lists, maps, quoted or block scalars, YAML-unsafe text).
 */
export function parseFrontmatter(text) {
  const src = text.replace(/\r\n/g, '\n');
  if (!src.startsWith('---\n')) throw new Error('frontmatter must start with ---');
  const end = src.indexOf('\n---', 4);
  if (end === -1) throw new Error('frontmatter is not closed with ---');
  const after = src.slice(end + 4);
  if (after !== '' && !after.startsWith('\n')) throw new Error('frontmatter closing --- must be on its own line');
  const block = src.slice(4, end);
  const data = {};
  for (const line of block.split('\n')) {
    if (line.trim() === '') throw new Error('blank line inside frontmatter');
    const m = /^([A-Za-z][A-Za-z0-9_-]*):[ \t]+(\S.*?)[ \t]*$/.exec(line);
    if (!m) throw new Error(`frontmatter line is not a single-line "key: value" scalar: ${line}`);
    const [, key, value] = m;
    if (key in data) throw new Error(`duplicate frontmatter key: ${key}`);
    if (/^[\[\]{}|>&*!%@`'"#]/.test(value)) {
      throw new Error(`frontmatter value for ${key} is not a plain scalar: ${value}`);
    }
    if (/^- /.test(value)) throw new Error(`frontmatter value for ${key} is a list item`);
    if (/: |:$| #/.test(value)) throw new Error(`frontmatter value for ${key} contains ": " or " #" (not a plain YAML scalar)`);
    data[key] = value;
  }
  return { data, body: after.replace(/^\n/, '') };
}

/** Find backticked call notation like `tool(operation=op, entity=x)`. */
export function extractCalls(text) {
  const calls = [];
  const re = /`([a-z][a-z0-9_]*)\(([^)`]*)\)`/g;
  let m;
  while ((m = re.exec(text))) {
    const call = { tool: m[1] };
    const op = /(?:^|[,\s])operation\s*=\s*([A-Za-z0-9_]+)/.exec(m[2]);
    const entity = /(?:^|[,\s])entity\s*=\s*([A-Za-z0-9_]+)/.exec(m[2]);
    if (op) call.operation = op[1];
    if (entity) call.entity = entity[1];
    calls.push(call);
  }
  return calls;
}

/** Remove the ground-rules block (markers included) from text. */
export function stripGroundRules(text) {
  const s = text.indexOf(GROUND_RULES_START);
  const e = text.indexOf(GROUND_RULES_END);
  if (s === -1 || e === -1 || e < s) return text;
  return text.slice(0, s) + text.slice(e + GROUND_RULES_END.length);
}

/** Remove the career ground-rules block (markers included) from text. */
export function stripCareerGroundRules(text) {
  const s = text.indexOf(GROUND_RULES_CAREER_START);
  const e = text.indexOf(GROUND_RULES_CAREER_END);
  if (s === -1 || e === -1 || e < s) return text;
  return text.slice(0, s) + text.slice(e + GROUND_RULES_CAREER_END.length);
}

/** Remove both ground-rules blocks from text. */
export function stripAllGroundRules(text) {
  return stripCareerGroundRules(stripGroundRules(text));
}

export function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

export const PLUGINS = {
  democruit: {
    rel: 'plugins/democruit',
    dir: join(ROOT, 'plugins/democruit'),
    mcp: true,
    groundRules: 'shared/ground-rules.md',
    groundRulesStart: GROUND_RULES_START,
    groundRulesEnd: GROUND_RULES_END,
  },
  'democruit-career': {
    rel: 'plugins/democruit-career',
    dir: join(ROOT, 'plugins/democruit-career'),
    mcp: false,
    groundRules: 'shared/ground-rules-career.md',
    groundRulesStart: GROUND_RULES_CAREER_START,
    groundRulesEnd: GROUND_RULES_CAREER_END,
  },
};

// Career skill headings, in this order, before the ground-rules block.
export const CAREER_HEADINGS = [
  '## When to use',
  '## What to ask',
  '## Steps',
  '## Quality bar',
  '## Safety',
  '## Output',
  '## With a Democruit account',
];

/** First line of every synced copy of a shared reference file. */
export function syncedHeader(file) {
  return `<!-- synced from shared/references/${file}, edit the source and run npm run sync:shared -->`;
}

/** Replace the marker-delimited region (markers included) with block. Returns text unchanged when markers are absent. */
export function applyBlock(text, block, start, end) {
  const s = text.indexOf(start);
  const e = text.indexOf(end);
  if (s === -1 || e === -1 || e < s) return text;
  return text.slice(0, s) + block + text.slice(e + end.length);
}
