import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { PLUGINS } from './lib.mjs';
import { packOpenai } from '../scripts/pack-openai.mjs';

for (const [name, p] of Object.entries(PLUGINS)) {
  test(`pack-openai produces the portable file set for ${name}`, () => {
    const outDir = mkdtempSync(join(tmpdir(), 'democruit-pack-'));
    try {
      const { version } = JSON.parse(readFileSync(join(p.dir, '.claude-plugin/plugin.json'), 'utf8'));
      const zip = packOpenai({ plugin: name, outDir });
      assert.equal(basename(zip), `${name}-openai-${version}.zip`);
      const entries = execFileSync('unzip', ['-Z1', zip], { encoding: 'utf8' }).split('\n').filter(Boolean);

      const required = ['plugin.json', 'README.md', 'LICENSE', 'assets/icon.png'];
      if (p.mcp) required.push('mcp.json');
      for (const file of required) assert.ok(entries.includes(file), `missing ${file}`);
      if (!p.mcp) assert.ok(!entries.includes('mcp.json'), 'no-MCP plugin must not ship mcp.json');

      const skillsDir = join(p.dir, 'skills');
      const skills = existsSync(skillsDir)
        ? readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
        : [];
      for (const skill of skills) {
        assert.ok(entries.includes(`skills/${skill}/SKILL.md`), `missing skill ${skill}`);
      }
      for (const entry of entries) {
        assert.ok(!entry.startsWith('.claude-plugin/'), `Claude-only file shipped: ${entry}`);
        assert.notEqual(entry, '.mcp.json');
        assert.ok(!entry.endsWith('.DS_Store'), `junk shipped: ${entry}`);
        assert.ok(!entry.includes('..'), `unsafe path: ${entry}`);
      }
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });
}
