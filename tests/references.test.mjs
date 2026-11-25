import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO, PLUGINS, WORKSPACE, FIXTURE } from './lib.mjs';

// Per-skill reference format, platform neutrality and "no tool calls" are covered in skills.test.mjs
// for every file inside a skill folder. This file covers links, orphans, shared sources and URLs.

const readDirs = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }) : []);
const mdFiles = (dir) => readDirs(dir).filter((e) => e.isFile() && e.name.endsWith('.md')).map((e) => e.name).sort();

const SHARED_DIR = join(REPO, 'shared/references');
const sharedFiles = mdFiles(SHARED_DIR);

const KNOWLEDGE_URL = /https:\/\/democruit\.com\/knowledge\/([a-z]+)\/([a-z0-9-]+)/g;
const SCENARIO_URL = /https:\/\/democruit\.com\/templates\/cover-letter\/([a-z0-9-]+)/g;

const workspaceReason = existsSync(WORKSPACE) ? false : `workspace repo not found at ${WORKSPACE}`;

/** Every [text](references/file.md) target in a SKILL.md. */
function linkedReferences(skillText) {
  return [...skillText.matchAll(/\]\((references\/[^)#\s]+)\)/g)].map((m) => m[1]);
}

/** Skill and reference texts for the URL check: [label, text]. */
function linkSources() {
  const out = [];
  for (const [pluginName, plugin] of Object.entries(PLUGINS)) {
    const skillsDir = join(plugin.dir, 'skills');
    for (const skill of readDirs(skillsDir).filter((e) => e.isDirectory()).map((e) => e.name)) {
      const skillFile = join(skillsDir, skill, 'SKILL.md');
      if (existsSync(skillFile)) out.push([`${pluginName}/${skill}/SKILL.md`, readFileSync(skillFile, 'utf8')]);
      const refsDir = join(skillsDir, skill, 'references');
      for (const f of mdFiles(refsDir)) out.push([`${pluginName}/${skill}/references/${f}`, readFileSync(join(refsDir, f), 'utf8')]);
    }
  }
  for (const f of sharedFiles) out.push([`shared/references/${f}`, readFileSync(join(SHARED_DIR, f), 'utf8')]);
  return out;
}

for (const [pluginName, plugin] of Object.entries(PLUGINS)) {
  if (plugin.mcp) continue;
  const skillsDir = join(plugin.dir, 'skills');
  const skills = readDirs(skillsDir).filter((e) => e.isDirectory()).map((e) => e.name).sort();

  describe(`${pluginName} references`, () => {
    for (const skill of skills) {
      test(`${skill}: SKILL.md links match the references folder`, () => {
        const skillText = readFileSync(join(skillsDir, skill, 'SKILL.md'), 'utf8');
        const linked = [...new Set(linkedReferences(skillText))];
        const refsDir = join(skillsDir, skill, 'references');
        const present = mdFiles(refsDir).map((f) => `references/${f}`);
        const missing = linked.filter((l) => !existsSync(join(skillsDir, skill, l)));
        const orphans = present.filter((p) => !linked.includes(p));
        assert.deepEqual(missing, [], `${skill}: linked reference files do not exist`);
        assert.deepEqual(orphans, [], `${skill}: reference files not linked from SKILL.md`);
      });
    }
  });
}

describe('shared reference sources', () => {
  const problems = [];
  const toolNames = Object.keys(FIXTURE.tools);
  for (const f of sharedFiles) {
    const lines = readFileSync(join(SHARED_DIR, f), 'utf8').replace(/\n$/, '').split('\n');
    const nonEmpty = lines.filter((l) => l.trim() !== '');
    const where = `shared/references/${f}`;
    if (lines.length > 300) problems.push(`${where}: ${lines.length} lines, limit 300`);
    if (!nonEmpty[0]?.startsWith('# ')) problems.push(`${where}: must start with a "# " title`);
    if (!nonEmpty[1]?.startsWith('Use this when')) problems.push(`${where}: second non-empty line must start with "Use this when"`);
    const text = lines.join('\n');
    for (const tool of toolNames) if (new RegExp(`\\b${tool}\\b`).test(text)) problems.push(`${where}: names Democruit tool ${tool}`);
  }
  test('every shared reference has a title, a "Use this when" line, fits the limit and names no tool', () => {
    assert.ok(sharedFiles.length > 0, 'shared/references has no markdown files');
    assert.deepEqual(problems, []);
  });
});

describe('democruit.com links resolve to real pages', { skip: workspaceReason }, () => {
  test('knowledge and cover letter scenario URLs exist in the workspace repo', () => {
    const problems = [];
    for (const [where, text] of linkSources()) {
      for (const m of text.matchAll(KNOWLEDGE_URL)) {
        const file = join(WORKSPACE, 'apps/web/src/content/knowledge', m[1], m[2], 'en.mdx');
        if (!existsSync(file)) problems.push(`${where}: ${m[0]} has no ${file}`);
      }
      for (const m of text.matchAll(SCENARIO_URL)) {
        const file = join(WORKSPACE, 'apps/web/src/content/cover-letter-scenarios', m[1], 'en.mdx');
        if (!existsSync(file)) problems.push(`${where}: ${m[0]} has no ${file}`);
      }
    }
    assert.deepEqual(problems, []);
  });
});
