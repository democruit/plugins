# Democruit plugins

This repository publishes two plugins to both Claude and OpenAI (ChatGPT and Codex):

- `democruit` (Democruit Workspace) connects your AI client to your Democruit career workspace through the remote MCP server at `https://mcp.democruit.com/mcp` and adds 16 skills for resumes, cover letters, ATS checks, job tracking, company research, interview practice and personal websites. It needs a Democruit account. See [plugins/democruit/README.md](plugins/democruit/README.md).
- `democruit-career` (Democruit Resume & Job Search Kit) adds 14 career skills that work on text you paste, with no account, server or sign-in: resume writing, critique and tailoring, ATS review, cover letters, interview coaching, career emails, company research, job posting decoding, bullet rewriting, LinkedIn profiles, website copy and job search planning, plus a pointer to the account plugin when you ask to save something in Democruit. See [plugins/democruit-career/README.md](plugins/democruit-career/README.md).

The two plugins can be installed together. Their skill names never overlap, and most `democruit` skills are scoped to documents saved in Democruit while the `democruit-career` skills handle pasted text.

## Layout

```
.claude-plugin/marketplace.json        Claude marketplace (both plugins)
.agents/plugins/marketplace.json       OpenAI marketplace (both plugins)
plugins/democruit/
  .claude-plugin/plugin.json           Claude manifest
  .mcp.json                            Claude MCP config
  plugin.json                          Agent Plugins manifest + extensions["com.openai"]
  mcp.json                             Agent Plugins MCP config
  skills/<16 skills>/SKILL.md          platform neutral, use the Democruit tools
  assets/icon.png, README.md, LICENSE
plugins/democruit-career/
  .claude-plugin/plugin.json           Claude manifest, no MCP server
  plugin.json                          Agent Plugins manifest + extensions["com.openai"]
  skills/<14 skills>/SKILL.md          platform neutral, no tool calls
  skills/<skill>/references/*.md       per-skill references and synced shared references
  assets/icon.png, README.md, LICENSE
shared/ground-rules.md                 ground-rules block for democruit skills
shared/ground-rules-career.md          ground-rules block for democruit-career skills
shared/references/*.md                 source of truth for shared reference files
shared/references/map.json             which skills receive each shared reference
evals/democruit-career/<skill>/        evals.json (behavior) and trigger.json (description triggers)
evals/democruit/<skill>/trigger.json   trigger sets for the democruit skills that share a task with a career skill
evals/fixtures/*.md                    fictional resumes, postings, profiles and trackers used by the evals
scripts/pack-openai.mjs                builds dist/<plugin>-openai-<version>.zip
scripts/sync-shared.mjs                writes or checks ground-rules blocks and synced shared references
scripts/sync-tool-fixture.mjs          refreshes the tool catalog fixture
tests/                                 manifest, skill, reference, eval, content, pack and sync tests
```

## Install

Claude Code:

```
/plugin marketplace add democruit/plugins
/plugin install democruit@democruit
/plugin install democruit-career@democruit
```

Install either plugin or both. Claude desktop and Cowork: install from the Claude plugin directory once the plugins are listed.

ChatGPT and Codex: install from the OpenAI plugin directory once they are listed. Codex users can add this repository as a marketplace.

If you already added the Democruit connector directly, remove it or the `democruit` plugin to avoid duplicate tools. `democruit-career` adds no tools, so it never duplicates the connector.

## Publishing

### Claude

Submit the repository `democruit/plugins` to the Claude plugin directory once per plugin, with branch `main` and plugin path `plugins/democruit` or `plugins/democruit-career`. Each plugin folder is self-contained (skills, README and LICENSE are inside it), and the directory file rules (under 512 files, README and LICENSE inside the plugin folder, and so on) apply to each folder. The root `.claude-plugin/marketplace.json` serves `/plugin marketplace add democruit/plugins`. For `democruit`, also submit the MCP URL (`https://mcp.democruit.com/mcp`) as a connector from the same organization, so the two listings match. `democruit-career` has no connector.

### OpenAI

1. Run `npm run pack:openai` to build both ZIPs, or `npm run pack:openai -- democruit` or `npm run pack:openai -- democruit-career` for one. The ZIPs are built from committed files (git HEAD), so commit first.
2. Upload `dist/democruit-openai-<version>.zip` and `dist/democruit-career-openai-<version>.zip` at platform.openai.com/plugins as separate listings.
3. For `democruit` only, complete domain verification at `https://mcp.democruit.com/.well-known/openai-apps-challenge`. `democruit-career` has no MCP server and needs no domain verification.
4. Supply 5 positive and 3 negative test cases for each plugin, a demo video and release notes, plus reviewer test credentials for `democruit`. Put the credentials in the submission form, never in this repository.
5. Publish after approval.

## Development

```
npm test
npm run check:shared
npm run sync:shared
npm run sync:tools -- <catalog> <server.json>
npm run pack:openai
claude plugin validate . --strict
claude plugin validate ./plugins/democruit --strict
claude plugin validate ./plugins/democruit-career --strict
```

`sync:shared` rewrites the ground-rules block in every skill of both plugins and copies each file in `shared/references/` into the skills that `shared/references/map.json` lists; edit the source in `shared/`, never a synced copy. `check:shared` fails if any block or copy differs. `sync:tools` refreshes the test fixture when the server tool catalog changes.

### Evals

`evals/` holds evaluation data that ships with neither plugin. `evals/democruit-career/<skill>/evals.json` lists behavior evals in skill-creator format (a prompt, optional fixture files and the expectations a reply must meet), and `trigger.json` lists queries that should and should not activate the skill. `evals/democruit/<skill>/trigger.json` covers the `democruit` skills that share a task with a career skill: their true queries name Democruit or saved data, and each false query must be a true query of the paired career skill. `npm test` checks the format and these pairings; running the evals themselves is a manual step with skill-creator. All people, companies and numbers in `evals/` are fictional.

## Version policy

Each plugin has its own semantic version, independent of the Democruit server version. Bump a skill wording fix as a patch, a new or changed skill as a minor, and a breaking change as a major. Bump a plugin's `version` in the three files that carry it together: `plugins/<plugin>/.claude-plugin/plugin.json`, `plugins/<plugin>/plugin.json` and its entry in `.claude-plugin/marketplace.json`; the tests enforce this. Add a CHANGELOG entry for each release.

## Security and privacy

See [SECURITY.md](SECURITY.md) and [PRIVACY.md](PRIVACY.md).

## License

MIT, see [LICENSE](LICENSE).
