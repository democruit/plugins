# Changelog

All notable changes to the plugins in this repository are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Each plugin version is independent of the Democruit server version.

## [1.0.1] - 2026-12-14

`democruit` 1.0.1. `democruit-career` is unchanged at 1.0.0.

### Changed

- `democruit` `tailor` skill: tailoring a resume now creates only a tailored resume copy, through `guided_turn(entity=tailored_resume)` or `create_item(operation=tailored_resume)`. It creates no cover letter or ATS report unless the user asks. The full application kit (tailored resume, cover letter and ATS report) is used only when the user explicitly asks for the whole package. Updated the skill description, steps and output, and the plugin README.
- `democruit` `ats` skill: for an attached resume file, tell the user first that the check saves the file as a new resume in their workspace (one resume import and one resume slot), then share the new resume's title and link.
- `democruit` `tailor` skill: a tailored resume keeps the source resume's language, whatever the posting language; only cover letters follow the posting language.
- Refreshed the Democruit tool fixture for the new `tailored_resume` operation and guided entity.

## [1.0.0] - 2026-11-25

Initial release of two plugins, published together from one repository: `democruit` and `democruit-career`, both at version 1.0.0.

### Added

- `democruit` (Democruit Workspace): remote MCP server configuration for `https://mcp.democruit.com/mcp`, for Claude (`.claude-plugin/plugin.json`, `.mcp.json`) and for ChatGPT and Codex (`plugin.json`, `mcp.json`) from one shared plugin folder, `plugins/democruit`.
- `democruit` skills (16): start, resume-build, resume-edit, resume-review, tailor, ats, cover-letter, track, drafts, linkedin, agenda, research, interview, website, export and allowance. Their descriptions are scoped to documents and jobs saved in Democruit. Research, interview and tailor use idempotency keys so a retried call does not repeat work.
- `democruit-career` (Democruit Resume & Job Search Kit): a plugin with no MCP server, account or sign-in, for Claude and for ChatGPT and Codex, in `plugins/democruit-career`.
- `democruit-career` skills (14): resume-writer, resume-critique, resume-tailor, ats-review, cover-letter-writer, interview-coach, email-drafter, company-research, job-search-planner, website-copy, linkedin-profile, bullet-rewriter, jd-decoder and save-to-democruit (explains that the kit cannot save to Democruit and points to the matching `democruit` skill). They work on pasted text and the facts the user gives, make no tool calls, and carry their own reference files.
- Claude marketplace (`.claude-plugin/marketplace.json`) and OpenAI marketplace (`.agents/plugins/marketplace.json`), each listing both plugins.
- Skills in both plugins refer to each other by name, so they read the same on every platform, and no skill name is used by both plugins.
- `npm run pack:openai` builds `dist/<plugin>-openai-<version>.zip` for each plugin from committed files; the `democruit-career` ZIP contains no MCP config.
- `npm run sync:shared` and `npm run check:shared` keep each plugin's ground-rules block identical across its skills and copy shared reference files from `shared/references/` into the skills listed in `shared/references/map.json`.
- `evals/`: behavior evals and description trigger sets for every `democruit-career` skill, trigger sets for the `democruit` skills that share a task with a career skill, and fictional fixtures. Tests check their format and that each pair of skills routes requests apart.
