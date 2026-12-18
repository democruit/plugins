import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO, FIXTURE, PLUGINS } from './lib.mjs';

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const market = () => readJson(join(REPO, '.claude-plugin/marketplace.json'));
const openaiMarket = () => readJson(join(REPO, '.agents/plugins/marketplace.json'));

const CAREER_DESCRIPTION =
  'No account needed. Write and tailor resumes and cover letters, review ATS readiness, prepare for interviews, draft career emails, research employers and plan your job search from text you paste.';
const MCP_DESCRIPTION =
  'Requires a Democruit account. Build and tailor resumes and cover letters, run ATS checks, track job applications, research companies, practice written interviews and edit personal websites in your Democruit career workspace.';

const EXPECTED = {
  democruit: {
    version: '1.0.1',
    displayName: 'Democruit Workspace',
    description: MCP_DESCRIPTION,
    homepage: 'https://democruit.com/mcp',
    keywords: ['career', 'resume', 'cv', 'cover-letter', 'ats', 'job-search', 'interview', 'mcp'],
    shortDescription: 'Requires a Democruit account: resumes, cover letters, ATS checks and job tracking',
  },
  'democruit-career': {
    version: '1.0.0',
    displayName: 'Democruit Resume & Job Search Kit',
    description: CAREER_DESCRIPTION,
    homepage: 'https://democruit.com',
    keywords: ['career', 'resume', 'cv', 'cover-letter', 'ats', 'job-search', 'interview', 'linkedin'],
    shortDescription: 'No account needed: resume, cover letter, ATS and interview help',
  },
};

const marketEntry = (name) => market().plugins.find((e) => e.name === name);
const openaiEntry = (name) => openaiMarket().plugins.find((e) => e.name === name);

for (const [name, p] of Object.entries(PLUGINS)) {
  const exp = EXPECTED[name];
  const claude = () => readJson(join(p.dir, '.claude-plugin/plugin.json'));
  const agent = () => readJson(join(p.dir, 'plugin.json'));

  describe(`${name} plugin.json`, () => {
    test('identity and metadata', () => {
      const c = claude();
      assert.equal(c.name, name);
      assert.equal(c.displayName, exp.displayName);
      assert.equal(c.version, exp.version);
      assert.deepEqual(c.author, { name: 'Aequovia, LLC', email: 'info@democruit.com', url: 'https://democruit.com' });
      assert.equal(c.homepage, exp.homepage);
      assert.equal(c.repository, 'https://github.com/democruit/plugins');
      assert.equal(c.license, 'MIT');
      assert.equal(c.icon, './assets/icon.png');
      assert.ok(existsSync(join(p.dir, c.icon)));
      assert.equal(c.privacyPolicyUrl, 'https://democruit.com/privacy-policy');
      assert.equal(c.termsOfServiceUrl, 'https://democruit.com/terms-of-service');
      assert.deepEqual(c.keywords, exp.keywords);
      assert.ok(!('userConfig' in c));
      assert.ok(!('mcpServers' in c));
    });

    test('description matches marketplace entry and the expected text', () => {
      assert.equal(claude().description, exp.description);
      assert.equal(claude().description, marketEntry(name).description);
    });

    test('description stays short', () => {
      const d = claude().description;
      assert.ok(d.length < 300, `description is ${d.length} chars`);
    });
  });

  describe(`${name} MCP config`, () => {
    if (p.mcp) {
      test('remote http server only', () => {
        assert.deepEqual(readJson(join(p.dir, '.mcp.json')), {
          mcpServers: { democruit: { type: 'http', url: 'https://mcp.democruit.com/mcp' } },
        });
      });
      test('agent plugins mcp.json is a single streamable-http server', () => {
        const m = readJson(join(p.dir, 'mcp.json'));
        assert.deepEqual(m, {
          $schema: 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',
          mcpServers: { democruit: { type: 'streamable-http', url: 'https://mcp.democruit.com/mcp' } },
        });
        assert.equal(readJson(join(p.dir, '.mcp.json')).mcpServers.democruit.url, m.mcpServers.democruit.url);
      });
    } else {
      test('career plugin ships no MCP config', () => {
        assert.ok(!existsSync(join(p.dir, '.mcp.json')));
        assert.ok(!existsSync(join(p.dir, 'mcp.json')));
        assert.ok(!('mcpServers' in claude()));
        assert.ok(!('mcpServers' in agent()));
      });
    }
  });

  describe(`${name} agent plugins plugin.json`, () => {
    test('allowed keys, schema, name and extensions', () => {
      const a = agent();
      const allowed = ['$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions'];
      for (const k of Object.keys(a)) assert.ok(allowed.includes(k), `unexpected key ${k}`);
      assert.equal(a['$schema'], 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
      assert.match(a.name, /^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/);
      assert.deepEqual(Object.keys(a.extensions), ['com.openai']);
      assert.deepEqual(Object.keys(a.extensions['com.openai']), ['interface']);
    });

    test('openai interface is exact and icons exist', () => {
      const i = agent().extensions['com.openai'].interface;
      assert.deepEqual(i, {
        displayName: exp.displayName,
        shortDescription: exp.shortDescription,
        longDescription: exp.description,
        developerName: 'Aequovia, LLC',
        category: 'Productivity',
        websiteURL: 'https://democruit.com',
        privacyPolicyURL: 'https://democruit.com/privacy-policy',
        termsOfServiceURL: 'https://democruit.com/terms-of-service',
        supportURL: 'https://democruit.com/support',
        logo: './assets/icon.png',
        composerIcon: './assets/icon.png',
      });
      for (const f of [i.logo, i.composerIcon]) {
        assert.ok(f.startsWith('./'));
        assert.ok(existsSync(join(p.dir, f)), `${f} missing`);
      }
    });

    test('shared fields match the Claude manifest', () => {
      const c = claude();
      const a = agent();
      for (const k of ['name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords']) {
        assert.deepEqual(a[k], c[k], `${k} differs`);
      }
    });
  });

  describe(`${name} marketplace entries`, () => {
    test('claude entry', () => {
      assert.deepEqual(marketEntry(name), {
        name,
        source: `./${p.rel}`,
        description: exp.description,
        version: exp.version,
        category: 'productivity',
        homepage: exp.homepage,
      });
    });

    test('openai entry resolves to the plugin folder', () => {
      const e = openaiEntry(name);
      assert.equal(e.source.source, 'local');
      assert.equal(e.source.path, `./${p.rel}`);
      assert.equal(e.category, 'Productivity');
      assert.equal(e.policy.installation, 'AVAILABLE');
      assert.deepEqual(e.policy, { installation: 'AVAILABLE', authentication: p.mcp ? 'ON_INSTALL' : 'ON_USE' });
      assert.ok(existsSync(join(REPO, e.source.path, 'plugin.json')));
    });

    test('plugin version equals its marketplace entry version and the expected release', () => {
      assert.equal(claude().version, marketEntry(name).version);
      assert.equal(marketEntry(name).version, exp.version);
    });
  });
}

describe('marketplaces', () => {
  test('claude marketplace name, owner and metadata', () => {
    const m = market();
    assert.equal(m.name, 'democruit');
    assert.deepEqual(m.owner, { name: 'Aequovia, LLC', email: 'info@democruit.com' });
  });

  test('marketplace has one entry per plugin in PLUGINS, in order democruit, democruit-career', () => {
    const names = Object.keys(PLUGINS);
    assert.deepEqual(names, ['democruit', 'democruit-career']);
    assert.deepEqual(market().plugins.map((e) => e.name), names);
    assert.deepEqual(openaiMarket().plugins.map((e) => e.name), names);
  });

  test('openai marketplace name and interface', () => {
    const m = openaiMarket();
    assert.equal(m.name, 'democruit');
    assert.deepEqual(m.interface, { displayName: 'Democruit' });
  });

  test('both marketplaces point at the same folders', () => {
    for (const name of Object.keys(PLUGINS)) {
      assert.equal(openaiEntry(name).source.path, marketEntry(name).source);
    }
  });
});

describe('LICENSE files', () => {
  test('every plugin LICENSE equals the root LICENSE', () => {
    const root = readFileSync(join(REPO, 'LICENSE'), 'utf8');
    assert.ok(root.startsWith('MIT License'));
    assert.ok(root.includes('Copyright (c) 2026 Aequovia, LLC'));
    for (const p of Object.values(PLUGINS)) {
      assert.equal(readFileSync(join(p.dir, 'LICENSE'), 'utf8'), root, `${p.rel}/LICENSE differs`);
    }
  });
});

describe('fixture', () => {
  test('records the server version the skills were tested against', () => {
    assert.match(FIXTURE.testedServerVersion, /^\d+\.\d+\.\d+$/);
  });
});
