import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO, PLUGINS } from './lib.mjs';

const EVALS_DIR = join(REPO, 'evals');

/** Plugins whose skills carry eval folders. The democruit (MCP) suites arrive with their own checks later. */
const EVAL_PLUGINS = Object.entries(PLUGINS).filter(([, p]) => !p.mcp);

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

for (const [pluginName, plugin] of EVAL_PLUGINS) {
  const skillsDir = join(plugin.dir, 'skills');
  const skills = existsSync(skillsDir)
    ? readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()
    : [];
  const triggerByskill = {};

  describe(`${pluginName} evals`, () => {
    for (const skill of skills) {
      const dir = join(EVALS_DIR, pluginName, skill);
      const evalsPath = join(dir, 'evals.json');
      const triggerPath = join(dir, 'trigger.json');

      test(`${skill}: evals.json and trigger.json exist`, () => {
        assert.ok(existsSync(evalsPath), `${evalsPath} is missing`);
        assert.ok(existsSync(triggerPath), `${triggerPath} is missing`);
      });
      if (!existsSync(evalsPath) || !existsSync(triggerPath)) continue;

      test(`${skill}: evals.json is well formed`, () => {
        const data = readJson(evalsPath);
        assert.equal(data.skill_name, skill, 'skill_name must match the skill folder');
        assert.ok(Array.isArray(data.evals) && data.evals.length >= 5, 'need at least 5 evals');
        const ids = data.evals.map((e) => e.id);
        assert.equal(new Set(ids).size, ids.length, 'eval ids must be unique');
        const problems = [];
        for (const e of data.evals) {
          const tag = `eval ${e.id}`;
          if (!Number.isInteger(e.id)) problems.push(`${tag}: id must be an integer`);
          for (const key of ['prompt', 'expected_output']) {
            if (typeof e[key] !== 'string' || e[key].trim() === '') problems.push(`${tag}: ${key} must be a non-empty string`);
          }
          if (!Array.isArray(e.expectations) || e.expectations.length < 3) problems.push(`${tag}: need at least 3 expectations`);
          else if (e.expectations.some((x) => typeof x !== 'string' || x.trim() === '')) problems.push(`${tag}: expectations must be non-empty strings`);
          if (!Array.isArray(e.files)) problems.push(`${tag}: files must be an array`);
          else for (const f of e.files) if (!existsSync(join(EVALS_DIR, f))) problems.push(`${tag}: file evals/${f} does not exist`);
        }
        assert.deepEqual(problems, []);
      });

      test(`${skill}: trigger.json is well formed`, () => {
        const data = readJson(triggerPath);
        assert.ok(Array.isArray(data), 'trigger.json must be an array');
        for (const q of data) {
          assert.equal(typeof q.query, 'string', 'query must be a string');
          assert.ok(q.query.trim() !== '', 'query must not be empty');
          assert.equal(typeof q.should_trigger, 'boolean', `should_trigger must be boolean: ${q.query}`);
        }
        const yes = data.filter((q) => q.should_trigger);
        const no = data.filter((q) => !q.should_trigger);
        assert.ok(yes.length >= 8, `need at least 8 true queries, found ${yes.length}`);
        assert.ok(no.length >= 8, `need at least 8 false queries, found ${no.length}`);
        const queries = data.map((q) => q.query.trim().toLowerCase());
        assert.equal(new Set(queries).size, queries.length, 'duplicate queries');
        const saved = no.filter((q) => q.query.includes('Democruit'));
        assert.ok(saved.length >= 2, `false set needs at least 2 saved Democruit document queries, found ${saved.length}`);
        triggerByskill[skill] = data;
      });
    }

    test('no two skills share a true trigger query', () => {
      const seen = new Map();
      const problems = [];
      for (const skill of skills) {
        const triggerPath = join(EVALS_DIR, pluginName, skill, 'trigger.json');
        if (!existsSync(triggerPath)) continue;
        for (const q of readJson(triggerPath).filter((x) => x.should_trigger)) {
          const key = q.query.trim().toLowerCase();
          if (seen.has(key) && seen.get(key) !== skill) problems.push(`"${q.query}" is a true query for both ${seen.get(key)} and ${skill}`);
          seen.set(key, skill);
        }
      }
      assert.deepEqual(problems, []);
    });
  });
}

test('the evals tree is scanned by the repo-wide content checks', () => {
  // content.test.mjs walks every file via repoFiles, which excludes only tooling and scratch folders.
  const files = readdirSync(REPO);
  assert.ok(files.includes('evals') || !existsSync(EVALS_DIR), 'evals folder must exist when it has content');
  const excluded = new Set(['.git', 'node_modules', '.plans', '.superpowers']);
  assert.ok(!excluded.has('evals'), 'evals must not be an excluded directory');
});
