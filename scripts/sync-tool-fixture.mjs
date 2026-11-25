#!/usr/bin/env node
// Usage: node scripts/sync-tool-fixture.mjs <catalogPath> <serverJsonPath>
// Writes tests/fixtures/democruit-tools.json from the private monorepo catalog.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [catalogPath, serverJsonPath] = process.argv.slice(2);
if (!catalogPath || !serverJsonPath) {
  console.error('Usage: node scripts/sync-tool-fixture.mjs <catalogPath> <serverJsonPath>');
  process.exit(1);
}

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../tests/fixtures/democruit-tools.json');
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
if (!Array.isArray(catalog)) throw new Error('catalog must be an array');

const testedServerVersion = JSON.parse(readFileSync(serverJsonPath, 'utf8')).version;

const tools = {};
for (const tool of catalog) {
  const declared = Object.keys(tool.operations ?? {});
  const enumOps = tool.inputSchema?.properties?.operation?.enum;
  const fallback = Array.isArray(enumOps) && enumOps.every((v) => typeof v === 'string') ? enumOps : [];
  tools[tool.name] = {
    operations: declared.length > 0 ? declared : fallback,
    approval: tool.approval ?? 'none',
  };
}

const guided = catalog.find((t) => t.name === 'guided_turn');
const guidedEntities = guided?.inputSchema?.properties?.entity?.anyOf?.[0]?.enum;
if (!Array.isArray(guidedEntities)) throw new Error('guided_turn entity enum not found');

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ testedServerVersion, tools, guidedEntities }, null, 2) + '\n');
console.log(`Wrote ${out}: ${Object.keys(tools).length} tools, ${guidedEntities.length} guided entities, tested against server ${testedServerVersion}`);
