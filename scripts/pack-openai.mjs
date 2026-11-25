import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PLUGIN_REL = 'plugins/democruit';

/** Builds the OpenAI upload ZIP from committed (HEAD) plugin files, minus the Claude-only ones. Returns the absolute ZIP path. */
export function packOpenai({ outDir = 'dist' } = {}) {
  const pluginDir = join(REPO, PLUGIN_REL);
  const { version } = JSON.parse(readFileSync(join(pluginDir, 'plugin.json'), 'utf8'));

  const absOut = resolve(REPO, outDir);
  mkdirSync(absOut, { recursive: true });
  const zip = join(absOut, `democruit-openai-${version}.zip`);
  rmSync(zip, { force: true });
  execFileSync(
    'git',
    [
      'archive',
      '--format=zip',
      '-o',
      zip,
      `HEAD:${PLUGIN_REL}`,
      ':(exclude).claude-plugin',
      ':(exclude).mcp.json',
    ],
    { cwd: REPO },
  );
  return zip;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(packOpenai());
}
