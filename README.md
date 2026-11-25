# Democruit plugins

This repository publishes one plugin, Democruit, to both Claude and OpenAI (ChatGPT and Codex). It connects your AI client to your Democruit career workspace through the remote MCP server at `https://mcp.democruit.com/mcp` and adds 18 skills for resumes, cover letters, ATS checks, job tracking, company research, interview practice and personal websites. Three of them (`linkedin`, `bullet-rewriter` and `jd-decoder`) also work on pasted text without a Democruit account.

See [plugins/democruit/README.md](plugins/democruit/README.md) for the skill list, example prompts and data handling.

## Layout

```
.claude-plugin/marketplace.json        Claude marketplace (source ./plugins/democruit)
.agents/plugins/marketplace.json       OpenAI marketplace (source.path ./plugins/democruit)
plugins/democruit/
  .claude-plugin/plugin.json           Claude manifest
  .mcp.json                            Claude MCP config
  plugin.json                          Agent Plugins manifest + extensions["com.openai"]
  mcp.json                             Agent Plugins MCP config
  skills/<18 skills>/SKILL.md          shared, platform neutral
  assets/icon.png, README.md, LICENSE
scripts/pack-openai.mjs                builds dist/democruit-openai-<version>.zip
scripts/sync-ground-rules.mjs          writes or checks the shared ground-rules blocks
scripts/sync-tool-fixture.mjs          refreshes the tool catalog fixture
tests/                                 manifest, skill, content, pack and sync tests
```

## Install

Claude Code:

```
/plugin marketplace add democruit/plugins
/plugin install democruit@democruit
```

Claude desktop and Cowork: install from the Claude plugin directory once the plugin is listed.

ChatGPT and Codex: install from the OpenAI plugin directory once it is listed. Codex users can add this repository as a marketplace.

If you already added the Democruit connector directly, remove one of the two to avoid duplicate tools.

## Publishing

### Claude

Submit the repository `democruit/plugins` to the Claude plugin directory with plugin path `plugins/democruit` and branch `main`. The plugin folder is self-contained (skills, README and LICENSE are inside it), and the directory file rules (under 512 files, README and LICENSE inside the plugin folder, and so on) apply to `plugins/democruit`. The root `.claude-plugin/marketplace.json` serves `/plugin marketplace add democruit/plugins`. Also submit the MCP URL (`https://mcp.democruit.com/mcp`) as a connector from the same organization, so the two listings match.

### OpenAI

1. Run `npm run pack:openai`.
2. Upload `dist/democruit-openai-<version>.zip` at platform.openai.com/plugins.
3. Complete domain verification at `https://mcp.democruit.com/.well-known/openai-apps-challenge`.
4. Supply 5 positive and 3 negative test cases, a demo video, reviewer test credentials and release notes. Put the credentials in the submission form, never in this repository.
5. Publish after approval.

## Development

```
npm test
npm run check:rules
npm run sync:rules
npm run sync:tools -- <catalog> <server.json>
npm run pack:openai
claude plugin validate . --strict
claude plugin validate ./plugins/democruit --strict
```

`sync:rules` rewrites the shared ground-rules blocks in the skills, and `check:rules` fails if they differ. `sync:tools` refreshes the test fixture when the server tool catalog changes.

## Version policy

The plugin has its own semantic version, independent of the Democruit server version. Bump a skill wording fix as a patch, a new or changed skill as a minor, and a breaking change as a major. Bump the `version` in the three files that carry it together: `plugins/democruit/.claude-plugin/plugin.json`, `plugins/democruit/plugin.json` and `.claude-plugin/marketplace.json`; the tests enforce this. Add a CHANGELOG entry for each release.

## Security and privacy

See [SECURITY.md](SECURITY.md) and [PRIVACY.md](PRIVACY.md).

## License

MIT, see [LICENSE](LICENSE).
