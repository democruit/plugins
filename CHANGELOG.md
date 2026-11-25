# Changelog

All notable changes to this plugin are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). The plugin version is independent of the Democruit server version.

## [1.0.0] - 2026-11-25

### Added

- Remote MCP server configuration for `https://mcp.democruit.com/mcp`, for Claude (`.claude-plugin/plugin.json`, `.mcp.json`) and for ChatGPT and Codex (`plugin.json`, `mcp.json`) from one shared plugin folder, `plugins/democruit`.
- Claude marketplace (`.claude-plugin/marketplace.json`) and OpenAI marketplace (`.agents/plugins/marketplace.json`).
- 18 skills: start, resume-build, resume-edit, resume-review, tailor, ats, cover-letter, track, drafts, agenda, research, interview, website, export, allowance, linkedin, bullet-rewriter and jd-decoder. The last three work on pasted text without a Democruit account. Skills refer to each other by name, so they read the same on every platform.
- Research, interview and tailor skills use idempotency keys so a retried call does not repeat work.
- `npm run pack:openai` builds `dist/democruit-openai-<version>.zip` for upload.
- `npm run sync:rules` and `npm run check:rules` keep the shared ground-rules blocks identical across skills.
