# Democruit

Democruit is your career workspace for resumes and CVs, cover letters, ATS checks, job tracking, personal websites, company research and written interview practice. The plugin works in Claude and in ChatGPT and Codex. It connects your AI client to your Democruit account so it can read and update your own career documents and job search records, within your plan's allowances.

The plugin adds 18 skills that guide your AI client through common job search tasks. Fifteen of them use the Democruit tools on the remote Democruit MCP server and need a Democruit account. Three work on pasted text without one, see [Works without a Democruit account](#works-without-a-democruit-account).

## What Democruit will not do

Democruit never submits job applications to employers and never sends email or messages for you. It never invents experience, employers, dates or metrics: it uses only facts you give it or that are saved in your account.

## Install

Claude Code:

```
/plugin marketplace add democruit/plugins
/plugin install democruit@democruit
```

Claude desktop and Cowork: install Democruit from the plugin directory once it is listed.

ChatGPT and Codex: install Democruit from the OpenAI plugin directory once it is listed. Codex users can also add this repository as a marketplace.

## Skills

In Claude Code type `/democruit:<skill>`, in Codex type `$<skill>`, and in ChatGPT mention `@<skill>` or ask in plain words.

| Skill | What it does |
| --- | --- |
| `start` | Introduces the plugin and checks your career workspace. |
| `resume-build` | Creates a new resume or CV through guided questions, or imports an existing one from pasted text or a file. |
| `resume-edit` | Changes a saved resume: fields, experience bullets, entries, design template, or a copy. |
| `resume-review` | Gives a short factual overview of a saved resume and its view statistics, without changing it. |
| `tailor` | Creates a tailored resume copy, a matching cover letter and an ATS report for a job, and can save the job to the tracker. |
| `ats` | Checks a saved resume against a job description, explains the results, and applies only supported fixes after you confirm. |
| `cover-letter` | Writes or edits a cover letter from your saved resume and a job description, or creates a blank letter. |
| `track` | Saves and updates jobs in your tracker: stages, contacts, interactions and linked documents. It never submits applications. |
| `drafts` | Drafts job search emails for you to review and send. Nothing is sent. |
| `agenda` | Reviews weekly progress, upcoming interviews and applications that need a follow-up, and suggests what to do next. |
| `research` | Researches a company with sources and interview preparation, and exports the report as a PDF. |
| `interview` | Runs written interview practice: tailored questions, your own answers, feedback and a focused review round. |
| `website` | Creates and edits the content of a personal website, including building one from a saved resume. |
| `export` | Exports a resume, cover letter, ATS report or company research report as a PDF download link. |
| `allowance` | Shows your plan allowances, such as remaining ATS checks, research and practice sessions. |
| `linkedin` | Rewrites or creates a LinkedIn headline, About section and experience entries from pasted text. Nothing is posted. Works without a Democruit account. |
| `bullet-rewriter` | Rewrites pasted resume bullets to lead with action and show impact, using only your facts. Works without a Democruit account. |
| `jd-decoder` | Decodes a pasted job posting into must-haves, likely ATS keywords and questions to ask. Works without a Democruit account. |

## Works without a Democruit account

`linkedin`, `bullet-rewriter` and `jd-decoder` use text you paste into the conversation. They do not call Democruit tools unless you ask them to use your saved Democruit data, so they never open the sign-in screen on their own. The other skills need a Democruit account.

## Example prompts

1. "List my resumes and summarize the one I choose."
2. "Use my selected resume and this job description to create a tailored resume, cover letter, and ATS report using only my existing facts."
3. "Show my tracked jobs and update the stage of the job I select."
4. "Draft a follow-up email for this tracked job so I can review the wording."
5. "Start a written interview practice session for this role and ask me the questions."
6. "Read my personal website bio and draft an update using the experience on my resume."

## Connect and sign in

Installing the plugin adds the Democruit server but does not sign you in. Sign in once:

- Claude desktop: click Connect next to Democruit when the app offers it. Your browser may ask to open Claude again after you approve, allow it.
- Claude Code: run `/mcp` and sign in to the Democruit server. If the plugin's server does not offer sign-in, add the server directly with `claude mcp add --scope user --transport http democruit https://mcp.democruit.com/mcp` and then run `claude mcp login democruit`.
- Codex: run `codex mcp login democruit`.
- Other apps: connect Democruit from the app's plugin or connector settings.

Each option opens the Democruit sign-in and consent screen in your browser. Sign-in uses OAuth 2.1 with PKCE, and the client registers itself automatically. The consent screen lets you remove individual permissions before you approve. You can disconnect a client connection through Democruit at any time. Disconnecting is separate from deleting an account or a document. If the Democruit tools do not show up after you sign in, start a new session.

If you also added the Democruit connector to your AI client directly, remove one of the two so the tools are not duplicated.

## What this plugin runs and sends

- The plugin runs only the remote Democruit MCP server at `https://mcp.democruit.com/mcp`. It includes no local code, scripts or hooks.
- Your AI client receives the JSON that each tool returns for your own documents. Large responses are paged in groups of 20 items or summarized unless detail is requested. These documents can contain personal details such as your name, email address, phone number and address.
- How your AI client processes or retains the information it receives is governed by that client, not by Democruit.
- What Democruit logs about MCP use, how long it keeps it and how long tokens stay valid are described in section 3.11, "AI Assistant Integrations (MCP)", of the Privacy Policy linked below.

## Safety

- Anything destructive or hard to undo first shows a preview in the conversation. It runs only after you agree and the same call is repeated with confirmation.
- Email and message tools only draft text. Nothing is sent for you.
- Creating or updating a tracked job does not submit a job application.
- Skills use only the facts already in your Democruit documents and what you tell your AI client. They do not invent employers, dates, metrics or credentials.
- Account, billing, website publishing and domain actions are done in the Democruit dashboard.

## Plan allowances

Your plan's allowances apply, and requests are limited to 500 per minute, the same as the Democruit app. When an allowance is used up or not included, the result states that fact. It does not link to a plans or checkout page. Company research and interview answer reviews need a paid Democruit plan; the Free plan does not include them.

## For directory reviewers

Test account details are supplied in the submission form, not in this repository. The repository contains no credentials or tokens.

## Privacy and terms

- Privacy Policy: https://democruit.com/privacy-policy
- Terms of Service: https://democruit.com/terms-of-service

## Support

Visit https://democruit.com/support or email info@democruit.com for setup, permissions or connection questions. Include your client name, the skill or tool name and the error message. Do not include tokens or private document content.

Democruit is operated by Aequovia, LLC.
