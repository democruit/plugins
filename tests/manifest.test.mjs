import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO, FIXTURE, PLUGIN_DIR } from './lib.mjs';

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const plugin = () => readJson(join(PLUGIN_DIR, '.claude-plugin/plugin.json'));
const market = () => readJson(join(REPO, '.claude-plugin/marketplace.json'));

describe('plugin.json', () => {
  test('identity and metadata', () => {
    const p = plugin();
    assert.equal(p.name, 'democruit');
    assert.equal(p.displayName, 'Democruit');
    assert.match(p.version, /^\d+\.\d+\.\d+$/);
    assert.deepEqual(p.author, { name: 'Aequovia, LLC', email: 'info@democruit.com', url: 'https://democruit.com' });
    assert.equal(p.homepage, 'https://democruit.com/mcp');
    assert.equal(p.repository, 'https://github.com/democruit/plugins');
    assert.equal(p.license, 'MIT');
    assert.equal(p.icon, './assets/icon.png');
    assert.ok(existsSync(join(PLUGIN_DIR, p.icon)));
    assert.equal(p.privacyPolicyUrl, 'https://democruit.com/privacy-policy');
    assert.equal(p.termsOfServiceUrl, 'https://democruit.com/terms-of-service');
    assert.ok(!('userConfig' in p));
    assert.ok(!('mcpServers' in p));
  });

  test('description matches marketplace entry', () => {
    assert.equal(plugin().description, market().plugins[0].description);
  });

  test('description stays short', () => {
    const d = plugin().description;
    assert.ok(d.length < 300, `description is ${d.length} chars`);
  });
});

describe('.mcp.json', () => {
  test('remote http server only', () => {
    assert.deepEqual(readJson(join(PLUGIN_DIR, '.mcp.json')), {
      mcpServers: { democruit: { type: 'http', url: 'https://mcp.democruit.com/mcp' } },
    });
  });
});

describe('marketplace.json', () => {
  test('name, owner and single plugin entry', () => {
    const m = market();
    assert.equal(m.name, 'democruit');
    assert.deepEqual(m.owner, { name: 'Aequovia, LLC', email: 'info@democruit.com' });
    assert.equal(m.plugins.length, 1);
    assert.equal(m.plugins[0].name, 'democruit');
    assert.equal(m.plugins[0].source, './plugins/democruit');
    assert.equal(m.plugins[0].version, plugin().version);
  });
});

describe('LICENSE files', () => {
  test('identical MIT text', () => {
    const root = readFileSync(join(REPO, 'LICENSE'), 'utf8');
    const inner = readFileSync(join(PLUGIN_DIR, 'LICENSE'), 'utf8');
    assert.equal(root, inner);
    assert.ok(root.startsWith('MIT License'));
    assert.ok(root.includes('Copyright (c) 2026 Aequovia, LLC'));
  });
});

const agentPlugin = () => readJson(join(PLUGIN_DIR, 'plugin.json'));
const agentMcp = () => readJson(join(PLUGIN_DIR, 'mcp.json'));
const openaiMarket = () => readJson(join(REPO, '.agents/plugins/marketplace.json'));

const OPENAI_INTERFACE = {
  displayName: 'Democruit',
  shortDescription: 'Resumes, cover letters, ATS checks and job tracking in your Democruit workspace',
  longDescription: '',
  developerName: 'Aequovia, LLC',
  category: 'Productivity',
  websiteURL: 'https://democruit.com',
  privacyPolicyURL: 'https://democruit.com/privacy-policy',
  termsOfServiceURL: 'https://democruit.com/terms-of-service',
  supportURL: 'https://democruit.com/support',
  logo: './assets/icon.png',
  composerIcon: './assets/icon.png',
};

describe('agent plugins plugin.json keys', () => {
  test('allowed keys, schema, name and extensions', () => {
    const p = agentPlugin();
    const allowed = ['$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions'];
    for (const k of Object.keys(p)) assert.ok(allowed.includes(k), `unexpected key ${k}`);
    assert.equal(p['$schema'], 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
    assert.match(p.name, /^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/);
    assert.deepEqual(Object.keys(p.extensions), ['com.openai']);
    assert.deepEqual(Object.keys(p.extensions['com.openai']), ['interface']);
  });
});

describe('openai interface', () => {
  test('exact interface and existing icons', () => {
    const i = agentPlugin().extensions['com.openai'].interface;
    assert.deepEqual(i, { ...OPENAI_INTERFACE, longDescription: plugin().description });
    for (const f of [i.logo, i.composerIcon]) {
      assert.ok(f.startsWith('./'));
      assert.ok(existsSync(join(PLUGIN_DIR, f)), `${f} missing`);
    }
  });
});

describe('agent plugins mcp.json', () => {
  test('single streamable-http server', () => {
    const m = agentMcp();
    assert.deepEqual(m, {
      $schema: 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',
      mcpServers: { democruit: { type: 'streamable-http', url: 'https://mcp.democruit.com/mcp' } },
    });
    assert.equal(Object.keys(m.mcpServers).length, 1);
  });
});

describe('openai marketplace', () => {
  test('exact content and resolvable source', () => {
    const m = openaiMarket();
    assert.deepEqual(m, {
      name: 'democruit',
      interface: { displayName: 'Democruit' },
      plugins: [
        {
          name: 'democruit',
          source: { source: 'local', path: './plugins/democruit' },
          policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
          category: 'Productivity',
        },
      ],
    });
    assert.ok(existsSync(join(REPO, m.plugins[0].source.path, 'plugin.json')));
  });
});

describe('cross-manifest consistency', () => {
  test('shared fields match between Claude and OpenAI manifests', () => {
    const c = plugin();
    const a = agentPlugin();
    for (const k of ['name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords']) {
      assert.deepEqual(a[k], c[k], `${k} differs`);
    }
  });

  test('marketplace version matches the plugin version', () => {
    assert.equal(market().plugins[0].version, plugin().version);
  });

  test('fixture records the server version the skills were tested against', () => {
    assert.match(FIXTURE.testedServerVersion, /^\d+\.\d+\.\d+$/);
  });

  test('MCP URL and marketplace folders match', () => {
    const claudeUrl = readJson(join(PLUGIN_DIR, '.mcp.json')).mcpServers.democruit.url;
    assert.equal(agentMcp().mcpServers.democruit.url, claudeUrl);
    assert.equal(openaiMarket().plugins[0].source.path, market().plugins[0].source);
  });
});
