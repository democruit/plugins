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

const HOST_URL = /(?:https?:\/\/)?(?:[a-z0-9-]+\.)*democruit\.com[^\s)`"'>\]]*/gi;

/** Returns the problem with one democruit.com mention, or null when it is allowed. */
export function checkUrl(raw) {
  const url = raw.replace(/[.,;:]+$/, '').replace(/\/$/, '');
  if (/pricing/i.test(url)) return `pricing URL: ${url}`;
  const ok = ALLOWED_EXACT.has(url) || ALLOWED_PREFIXES.some((p) => url.startsWith(p) && url.length > p.length);
  return ok ? null : `disallowed democruit.com URL: ${url}`;
}

const careerFiles = walk(join(REPO, 'plugins/democruit-career/skills')).filter((p) => p.endsWith('.md'));

describe('career skill links to democruit.com', () => {
  test('files found', () => assert.ok(careerFiles.length >= 13));
  for (const file of careerFiles) {
    test(file.slice(REPO.length + 1), () => {
      const text = readFileSync(file, 'utf8');
      const urls = text.match(HOST_URL) ?? [];
      assert.deepEqual(urls.map(checkUrl).filter(Boolean), []);
    });
  }
});

describe('link checker self-test', () => {
  for (const bad of ['https://app.democruit.com/resumes', 'democruit.com/pricing', 'HTTPS://DEMOCRUIT.COM/Pricing', 'https://mcp.democruit.com/mcp', 'https://www.democruit.com/blog']) {
    test(`rejects ${bad}`, () => assert.ok(checkUrl(bad)));
  }
  for (const good of ['https://democruit.com', 'https://democruit.com/support.', 'https://democruit.com/knowledge/guides/read-job-description']) {
    test(`allows ${good}`, () => assert.equal(checkUrl(good), null));
  }
});
