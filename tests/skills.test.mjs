import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGINS, GROUND_RULES, GROUND_RULES_STANDALONE, FIXTURE, parseFrontmatter, extractCalls, stripAllGroundRules } from './lib.mjs';

const DEMOCRUIT_SKILLS = [
  'start',
  'allowance',
  'agenda',
  'resume-build',
  'resume-edit',
  'resume-review',
  'tailor',
  'ats',
  'cover-letter',
  'track',
  'drafts',
  'research',
  'interview',
  'website',
  'export',
  'linkedin',
  'bullet-rewriter',
  'jd-decoder',
];

// Skills that work on pasted text without a Democruit account carry the standalone block instead of the MCP block.
const DEMOCRUIT_STANDALONE = ['linkedin', 'bullet-rewriter', 'jd-decoder'];

const DEMOCRUIT_PHRASES = {
  'start': ['permission', 'reconnect', 'Connect button'],
  'allowance': ['Unlimited'],
  'agenda': [],
  'resume-build': ['choose by displayed title', 'NEW resume'],
  'resume-edit': ['detail: true', 'choose by displayed title'],
  'resume-review': [],
  'tailor': ['idempotencyKey', 'new key for each', 'permission', 'reconnect', 'original resume'],
  'ats': ['content_only', 'evidence'],
  'cover-letter': ['content', 'choose by displayed title'],
  'track': ['never submits'],
  'drafts': ['Nothing was sent'],
  'research': ['pollStartedAt', '10 minutes', 'allowance', 'idempotencyKey', 'job_url', 'job_description', 'new key for each'],
  'interview': ['own answer', 'idempotencyKey', 'new key for each'],
  'website': ['never publishes'],
  'export': ['choose by displayed title'],
  'linkedin': ['no Democruit account is needed', 'If Democruit is connected', 'Nothing is posted'],
  'bullet-rewriter': ['no Democruit account is needed', 'If Democruit is connected', '[metric]', "level of involvement"],
  'jd-decoder': ['no Democruit account is needed', 'If Democruit is connected', 'plain words'],
};

const EXCLUDED_TOOLS = [
  'delete_items',
  'set_website_visibility',
  'manage_website_domain',
  'check_website_domain',
  'update_account',
  'update_consents',
  'reactivate_annual_pass',
  'get_pass_pause_preview',
];

// Per-plugin expectations. democruit-career starts empty and grows as skills are added.
const PLUGIN_SKILLS = {
  democruit: { expected: DEMOCRUIT_SKILLS, standalone: DEMOCRUIT_STANDALONE, phrases: DEMOCRUIT_PHRASES },
  'democruit-career': { expected: [], standalone: [], phrases: {} },
};

for (const [pluginName, plugin] of Object.entries(PLUGINS)) {
const { expected: EXPECTED_SKILLS, standalone: STANDALONE_SKILLS, phrases: REQUIRED_PHRASES } = PLUGIN_SKILLS[pluginName];
const PLUGIN_REL = plugin.rel;
const skillsDir = join(plugin.dir, 'skills');
const folders = existsSync(skillsDir)
  ? readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()
  : [];

test(`${pluginName}: all expected skills exist`, () => {
  assert.deepEqual(folders, [...EXPECTED_SKILLS].sort());
});

for (const name of folders) {
  describe(`${pluginName} skill ${name}`, () => {
    const file = join(skillsDir, name, 'SKILL.md');
    const label = `${PLUGIN_REL}/skills/${name}/SKILL.md`;
    const raw = existsSync(file) ? readFileSync(file, 'utf8') : null;

    test('SKILL.md exists', () => {
      assert.ok(raw !== null, `${label} is missing`);
    });
    if (raw === null) return;

    let fm = null;
    let fmError = null;
    try {
      fm = parseFrontmatter(raw);
    } catch (err) {
      fmError = err;
    }

    test('skills are platform neutral', () => {
      const problems = [];
      if (raw.includes('/democruit:')) problems.push(`${label}: uses a Claude-only /democruit: command`);
      if (/\bclaude\b/i.test(raw)) problems.push(`${label}: names Claude`);
      if (/chatgpt/i.test(raw)) problems.push(`${label}: names ChatGPT`);
      assert.deepEqual(problems, []);
    });

    test('frontmatter parses', () => {
      assert.ok(!fmError, `${label}: ${fmError?.message}`);
    });
    if (!fm) return;
    const { data, body } = fm;
    const outside = stripAllGroundRules(body);
    const standalone = STANDALONE_SKILLS.includes(name);

    test('frontmatter keys and name', () => {
      const allowed = new Set(['name', 'description', 'argument-hint']);
      const extra = Object.keys(data).filter((k) => !allowed.has(k));
      assert.deepEqual(extra, [], `${label}: unexpected frontmatter keys`);
      assert.equal(data.name, name, `${label}: name must equal folder name`);
      assert.match(data.name ?? '', /^[a-z0-9]+(-[a-z0-9]+)*$/, `${label}: name must be kebab-case`);
    });

    test('description length and trigger phrase', () => {
      const d = data.description ?? '';
      assert.ok(d.length >= 80 && d.length <= 600, `${label}: description is ${d.length} chars, need 80 to 600`);
      assert.ok(d.includes('Use when'), `${label}: description must contain "Use when"`);
    });

    test('required headings and body length', () => {
      for (const h of ['## What to ask', '## Steps', '## Safety', '## Output']) {
        assert.ok(body.split('\n').some((l) => l.trimEnd() === h), `${label}: missing heading "${h}"`);
      }
      const lines = body.replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 200, `${label}: body is ${lines} lines, limit 200`);
    });

    test('ground rules block is byte-identical and appears once', () => {
      const [wanted, other, wantedFile, otherFile] = standalone
        ? [GROUND_RULES_STANDALONE, GROUND_RULES, 'shared/ground-rules-standalone.md', 'shared/ground-rules.md']
        : [GROUND_RULES, GROUND_RULES_STANDALONE, 'shared/ground-rules.md', 'shared/ground-rules-standalone.md'];
      assert.ok(body.includes(wanted), `${label}: ground-rules block is missing or differs from ${wantedFile}`);
      assert.equal(body.split(wanted).length, 2, `${label}: ground-rules block must appear exactly once`);
      assert.ok(!body.includes(other), `${label}: must not contain the block from ${otherFile}`);
      if (standalone) {
        assert.ok(!body.includes('democruit-ground-rules:start'), `${label}: standalone skill must not carry the MCP block markers`);
      } else {
        assert.ok(!body.includes('democruit-ground-rules-standalone:start'), `${label}: MCP skill must not carry the standalone block markers`);
      }
    });

    test('tool calls match the server catalog', () => {
      const problems = [];
      for (const c of extractCalls(body)) {
        const tool = FIXTURE.tools[c.tool];
        if (!tool) {
          problems.push(`${label}: unknown tool ${c.tool}`);
          continue;
        }
        if (c.operation && !tool.operations.includes(c.operation)) {
          problems.push(`${label}: ${c.tool} has no operation "${c.operation}" (valid: ${tool.operations.join(', ')})`);
        }
        if (c.entity && !FIXTURE.guidedEntities.includes(c.entity)) {
          problems.push(`${label}: unknown guided entity "${c.entity}"`);
        }
      }
      assert.deepEqual(problems, []);
    });

    test('no excluded tools or upgrade language outside ground rules', () => {
      const full = stripAllGroundRules(raw);
      const problems = EXCLUDED_TOOLS.filter((t) => full.includes(t)).map((t) => `${label}: names excluded tool ${t}`);
      if (/upgrad/i.test(full)) problems.push(`${label}: contains "upgrad"`);
      assert.deepEqual(problems, []);
    });

    test('required phrases', () => {
      const missing = (REQUIRED_PHRASES[name] ?? []).filter((p) => !body.includes(p));
      assert.deepEqual(missing, [], `${label}: missing required phrases`);
    });

    test('confirm: true lines state that confirmation follows the user yes', () => {
      const bad = outside
        .split('\n')
        .filter((l) => l.includes('confirm: true') && !/after/i.test(l))
        .map((l) => `${label}: line mentions "confirm: true" without "after": ${l.trim()}`);
      assert.deepEqual(bad, []);
    });

    test('folder name is an expected skill', () => {
      assert.ok(EXPECTED_SKILLS.includes(name), `${label}: "${name}" is not in the expected skill list`);
    });
  });
}
}
