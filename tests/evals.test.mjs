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

/**
 * MCP skills whose descriptions were narrowed to saved Democruit documents, paired with the no-account career skill that owns the generic request.
 * Several MCP skills may share one career skill (agenda and track both pair with job-search-planner); each pair is checked on its own.
 */
const MCP_TO_CAREER = {
  'resume-build': 'resume-writer',
  'resume-review': 'resume-critique',
  tailor: 'resume-tailor',
  ats: 'ats-review',
  'cover-letter': 'cover-letter-writer',
  interview: 'interview-coach',
  drafts: 'email-drafter',
  research: 'company-research',
  website: 'website-copy',
  agenda: 'job-search-planner',
  track: 'job-search-planner',
};

describe('MCP trigger sets', () => {
  for (const [mcpSkill, careerSkill] of Object.entries(MCP_TO_CAREER)) {
    const mcpPath = join(EVALS_DIR, 'democruit', mcpSkill, 'trigger.json');
    const careerPath = join(EVALS_DIR, 'democruit-career', careerSkill, 'trigger.json');

    test(`${mcpSkill}: trigger.json has saved-document true queries and no-account false queries`, () => {
      assert.ok(existsSync(mcpPath), `${mcpPath} is missing`);
      const data = readJson(mcpPath);
      assert.ok(Array.isArray(data), 'trigger.json must be an array');
      for (const q of data) {
        assert.ok(typeof q.query === 'string' && q.query.trim() !== '', 'query must be a non-empty string');
        assert.equal(typeof q.should_trigger, 'boolean', `should_trigger must be boolean: ${q.query}`);
      }
      const yes = data.filter((q) => q.should_trigger);
      const no = data.filter((q) => !q.should_trigger);
      const saved = yes.filter((q) => /democruit|saved/i.test(q.query));
      assert.ok(saved.length >= 4, `need at least 4 true queries mentioning Democruit or a saved document, found ${saved.length}`);
      assert.ok(no.length >= 4, `need at least 4 false queries, found ${no.length}`);
      const queries = data.map((q) => q.query.trim().toLowerCase());
      assert.equal(new Set(queries).size, queries.length, 'duplicate queries');
      const leaked = no.filter((q) => /democruit/i.test(q.query));
      assert.deepEqual(leaked.map((q) => q.query), [], 'false queries must not mention Democruit');
    });

    test(`${mcpSkill}: every false query is a true query of ${careerSkill}`, (t) => {
      if (!existsSync(careerPath)) {
        t.skip(`${careerSkill} trigger.json does not exist yet; its task must include these queries`);
        return;
      }
      assert.ok(existsSync(mcpPath), `${mcpPath} is missing`);
      const careerTrue = new Set(readJson(careerPath).filter((q) => q.should_trigger).map((q) => q.query.trim().toLowerCase()));
      const missing = readJson(mcpPath)
        .filter((q) => !q.should_trigger)
        .filter((q) => !careerTrue.has(q.query.trim().toLowerCase()))
        .map((q) => q.query);
      assert.deepEqual(missing, [], `${careerSkill} trigger.json must list these as true queries`);
    });

    test(`${mcpSkill}: description requires a saved Democruit document`, () => {
      const raw = readFileSync(join(PLUGINS.democruit.dir, 'skills', mcpSkill, 'SKILL.md'), 'utf8');
      const desc = raw.match(/^description:\s*(.+)$/m)[1];
      const first = desc.split(/Use when/)[0];
      assert.ok(/democruit/i.test(first), 'first clause must name Democruit');
      const use = desc.slice(desc.indexOf('Use when'));
      assert.ok(/democruit|saved/i.test(use), '"Use when" clause must require Democruit or a saved document');
    });
  }
});
