import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO, PLUGINS, CAREER_HEADINGS, FIXTURE, parseFrontmatter, extractCalls, stripAllGroundRules } from './lib.mjs';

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
];

const CAREER_SKILLS = ['ats-review', 'bullet-rewriter', 'company-research', 'cover-letter-writer', 'email-drafter', 'interview-coach', 'jd-decoder', 'job-search-planner', 'linkedin-profile', 'resume-critique', 'resume-tailor', 'resume-writer', 'save-to-democruit', 'website-copy'];

// Every career skill hands saved-document work to the MCP plugin in its own words, outside the shared block.
const HANDOFF = 'the `democruit` plugin';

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
  'linkedin': ['Nothing is posted', 'draft_text'],
};

const CAREER_PHRASES = {
  'ats-review': ['match', 'partial', 'missing', 'knockout', 'cannot see', 'job fit was skipped', 'references/rubric.md', HANDOFF],
  'bullet-rewriter': ['[metric]', 'level of involvement', HANDOFF],
  'company-research': ['source', 'no web search', 'unverified', 'references/research-checklist.md', HANDOFF],
  'cover-letter-writer': ['250 to 400 words', 'never invent company facts', 'references/scenarios.md', 'references/avoid-generic.md', HANDOFF],
  'email-drafter': ['Nothing was sent', 'subject line', 'references/email-types.md', HANDOFF],
  'interview-coach': ['one question at a time', 'own answer', 'STAR', 'model answer', 'references/star-method.md', 'references/question-bank.md', HANDOFF],
  'jd-decoder': ['plain words', 'the posting does not say', HANDOFF],
  'job-search-planner': ['tracker', 'next action', 'never submits', 'references/weekly-system.md', HANDOFF],
  'linkedin-profile': ['Nothing is posted', '[metric]', HANDOFF],
  'resume-critique': ['strong', 'adequate', 'weak', 'quote', 'references/rubric.md', HANDOFF],
  'resume-tailor': ['requirement map', 'no evidence', 'change log', 'never change', 'references/tailoring-method.md', HANDOFF],
  'resume-writer': ['[metric]', 'career stage', 'references/regional-formats.md', 'references/sections.md', HANDOFF],
  'save-to-democruit': ['cannot see or save', 'Nothing was saved', 'let that skill do the work', HANDOFF],
  'website-copy': ['Nothing is published', 'hero', 'references/site-sections.md', HANDOFF],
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

// Per-plugin expectations.
const PLUGIN_SKILLS = {
  democruit: { expected: DEMOCRUIT_SKILLS, phrases: DEMOCRUIT_PHRASES },
  'democruit-career': { expected: CAREER_SKILLS, phrases: CAREER_PHRASES },
};

for (const [pluginName, plugin] of Object.entries(PLUGINS)) {
const { expected: EXPECTED_SKILLS, phrases: REQUIRED_PHRASES } = PLUGIN_SKILLS[pluginName];
const ownBlock = readFileSync(join(REPO, plugin.groundRules), 'utf8').trimEnd();
const others = Object.values(PLUGINS).filter((p) => p !== plugin);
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
      if (!plugin.mcp) {
        const lines = body.split('\n').map((l) => l.trimEnd());
        const positions = CAREER_HEADINGS.map((h) => lines.indexOf(h));
        assert.deepEqual(
          CAREER_HEADINGS.filter((h, i) => positions[i] === -1),
          [],
          `${label}: missing career headings`,
        );
        const sorted = [...positions].sort((a, b) => a - b);
        assert.deepEqual(positions, sorted, `${label}: career headings must appear in order: ${CAREER_HEADINGS.join(', ')}`);
        const blockLine = lines.indexOf(plugin.groundRulesStart);
        assert.ok(blockLine > positions.at(-1), `${label}: the ground-rules block must follow "## With a Democruit account"`);
      }
      const lines = body.replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 200, `${label}: body is ${lines} lines, limit 200`);
    });

    test('ground rules block is byte-identical and appears once', () => {
      assert.ok(body.includes(ownBlock), `${label}: ground-rules block is missing or differs from ${plugin.groundRules}`);
      assert.equal(body.split(ownBlock).length, 2, `${label}: ground-rules block must appear exactly once`);
      for (const other of others) {
        assert.ok(!body.includes(other.groundRulesStart), `${label}: must not carry the ${other.groundRules} start marker`);
        assert.ok(!body.includes(other.groundRulesEnd), `${label}: must not carry the ${other.groundRules} end marker`);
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
      // Career phrases must come from the skill itself, not from the shared block.
      const text = plugin.mcp ? body : outside;
      const missing = (REQUIRED_PHRASES[name] ?? []).filter((p) => !text.includes(p));
      assert.deepEqual(missing, [], `${label}: missing required phrases`);
    });

    if (!plugin.mcp) {
      const refsDir = join(skillsDir, name, 'references');
      const refFiles = existsSync(refsDir) ? readdirSync(refsDir).filter((f) => f.endsWith('.md')).sort() : [];

      test('career skills make no tool calls', () => {
        const problems = extractCalls(body).map((c) => `${label}: calls ${c.tool}`);
        for (const f of refFiles) {
          const text = readFileSync(join(refsDir, f), 'utf8');
          for (const c of extractCalls(text)) problems.push(`${PLUGIN_REL}/skills/${name}/references/${f}: calls ${c.tool}`);
        }
        assert.deepEqual(problems, []);
      });

      test('career skills name no Democruit tool', () => {
        const texts = [[label, outside], ...refFiles.map((f) => [`references/${f}`, readFileSync(join(refsDir, f), 'utf8')])];
        const problems = [];
        for (const [where, text] of texts) {
          for (const tool of Object.keys(FIXTURE.tools)) {
            if (new RegExp(`\\b${tool}\\b`).test(text)) problems.push(`${where}: names tool ${tool}`);
          }
        }
        assert.deepEqual(problems, []);
      });

      test('the democruit plugin is named once, in "## With a Democruit account"', () => {
        const mentions = outside.split('`democruit`').length - 1;
        assert.equal(mentions, 1, `${label}: names the \`democruit\` plugin ${mentions} times outside the ground rules, expected 1`);
        const start = outside.indexOf('## With a Democruit account');
        const next = outside.indexOf('\n## ', start + 1);
        const section = outside.slice(start, next === -1 ? undefined : next);
        assert.ok(start !== -1 && section.includes('`democruit`'), `${label}: the \`democruit\` plugin must be named in "## With a Democruit account"`);
      });

      test('reference files are platform neutral and sized', () => {
        const problems = [];
        for (const f of refFiles) {
          const text = readFileSync(join(refsDir, f), 'utf8');
          const where = `${PLUGIN_REL}/skills/${name}/references/${f}`;
          if (text.includes('/democruit:')) problems.push(`${where}: uses a /democruit: command`);
          if (/\bclaude\b/i.test(text) || /chatgpt/i.test(text)) problems.push(`${where}: names an assistant`);
          if (/upgrad|\/pricing/i.test(text)) problems.push(`${where}: has plan or pricing language`);
          const lines = text.replace(/\n$/, '').split('\n');
          // A synced copy carries one header line on top of its source.
          const content = lines[0].startsWith('<!-- synced from ') ? lines.slice(1) : lines;
          if (content.length > 300) problems.push(`${where}: ${content.length} lines, limit 300`);
          const nonEmpty = content.filter((l) => l.trim() !== '');
          if (!nonEmpty[0]?.startsWith('# ')) problems.push(`${where}: must start with a "# " title`);
          if (!nonEmpty[1]?.startsWith('Use this when')) problems.push(`${where}: second line must start with "Use this when"`);
        }
        assert.deepEqual(problems, []);
      });
    }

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

// Every skill name a career skill or reference mentions in backticks must resolve to a skill folder.
// Only names from the known lists (plus retired names) are matched, so other backticked words never count.
const RETIRED_SKILL_NAMES = ['linkedin'];
const KNOWN_SKILL_NAMES = new Set([...DEMOCRUIT_SKILLS, ...CAREER_SKILLS, ...RETIRED_SKILL_NAMES]);

describe('career skill cross-references', () => {
  test('every backticked skill name in career skills resolves to a skill folder', () => {
    const career = PLUGINS['democruit-career'];
    const existing = new Set(
      Object.values(PLUGINS).flatMap((p) => {
        const dir = join(p.dir, 'skills');
        return existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
      }),
    );
    const skillsDir = join(career.dir, 'skills');
    const problems = [];
    for (const skill of existsSync(skillsDir) ? readdirSync(skillsDir) : []) {
      const refsDir = join(skillsDir, skill, 'references');
      const files = ['SKILL.md', ...(existsSync(refsDir) ? readdirSync(refsDir).filter((f) => f.endsWith('.md')).map((f) => `references/${f}`) : [])];
      for (const f of files) {
        const path = join(skillsDir, skill, f);
        if (!existsSync(path)) continue;
        for (const m of readFileSync(path, 'utf8').matchAll(/`([a-z][a-z0-9-]*)`/g)) {
          if (KNOWN_SKILL_NAMES.has(m[1]) && !existing.has(m[1])) problems.push(`${career.rel}/skills/${skill}/${f}: \`${m[1]}\` is not a skill folder`);
        }
      }
    }
    assert.deepEqual(problems, []);
  });
});
