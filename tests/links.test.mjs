import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { REPO } from './lib.mjs';

const ALLOWED_EXACT = new Set([
  'https://democruit.com',
  'https://democruit.com/support',
  'https://democruit.com/privacy-policy',
  'https://democruit.com/terms-of-service',
]);
const ALLOWED_PREFIXES = ['https://democruit.com/knowledge/', 'https://democruit.com/templates/cover-letter/'];

const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const careerFiles = walk(join(REPO, 'plugins/democruit-career/skills')).filter((p) => p.endsWith('.md'));

describe('career skill links to democruit.com', () => {
  test('files found', () => assert.ok(careerFiles.length >= 13));
  for (const file of careerFiles) {
    test(file.slice(REPO.length + 1), () => {
      const text = readFileSync(file, 'utf8');
      const urls = text.match(/https?:\/\/(?:www\.)?democruit\.com[^\s)`"'>\]]*/g) ?? [];
      for (const raw of urls) {
        const url = raw.replace(/[.,;:]+$/, '').replace(/\/$/, '');
        assert.ok(!/pricing/i.test(url), `pricing URL: ${url}`);
        const ok = ALLOWED_EXACT.has(url) || ALLOWED_PREFIXES.some((p) => url.startsWith(p) && url.length > p.length);
        assert.ok(ok, `disallowed democruit.com URL: ${url}`);
      }
    });
  }
});
