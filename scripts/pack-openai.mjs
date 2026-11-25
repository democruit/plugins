import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PLUGINS = ['democruit', 'democruit-career'];

/** Builds the OpenAI upload ZIP for one plugin from committed (HEAD) files, minus the Claude-only ones. Returns the absolute ZIP path. */
export function packOpenai({ plugin = 'democruit', outDir = 'dist' } = {}) {
  if (!PLUGINS.includes(plugin)) throw new Error(`unknown plugin "${plugin}" (expected one of ${PLUGINS.join(', ')})`);
  const pluginRel = `plugins/${plugin}`;
  const pluginDir = join(REPO, pluginRel);
  const { version } = JSON.parse(readFileSync(join(pluginDir, 'plugin.json'), 'utf8'));

  const absOut = resolve(REPO, outDir);
  mkdirSync(absOut, { recursive: true });
  const zip = join(absOut, `${plugin}-openai-${version}.zip`);
  rmSync(zip, { force: true });
  const excludes = [':(exclude).claude-plugin'];
  // Plugins without MCP have no .mcp.json; excluding a missing path is harmless but kept explicit.
  if (existsSync(join(pluginDir, '.mcp.json'))) excludes.push(':(exclude).mcp.json');
  execFileSync('git', ['archive', '--format=zip', '-o', zip, `HEAD:${pluginRel}`, ...excludes], { cwd: REPO });
  return zip;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = process.argv[2];
  for (const plugin of arg ? [arg] : PLUGINS) console.log(packOpenai({ plugin }));
}
