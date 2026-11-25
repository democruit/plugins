import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { PLUGIN_DIR } from './lib.mjs';
import { packOpenai } from '../scripts/pack-openai.mjs';

test('pack-openai produces the portable file set', () => {
  const outDir = mkdtempSync(join(tmpdir(), 'democruit-pack-'));
  try {
    const { version } = JSON.parse(readFileSync(join(PLUGIN_DIR, '.claude-plugin/plugin.json'), 'utf8'));
    const zip = packOpenai({ outDir });
    assert.equal(basename(zip), `democruit-openai-${version}.zip`);
    const entries = execFileSync('unzip', ['-Z1', zip], { encoding: 'utf8' }).split('\n').filter(Boolean);

    for (const required of ['plugin.json', 'mcp.json', 'README.md', 'LICENSE', 'assets/icon.png']) {
      assert.ok(entries.includes(required), `missing ${required}`);
    }
    const skills = readdirSync(join(PLUGIN_DIR, 'skills'));
    assert.equal(skills.length, 18);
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
