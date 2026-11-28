# Democruit Resume & Job Search Kit

Democruit Resume & Job Search Kit needs no account. It is a set of 14 career skills for resumes and CVs, cover letters, ATS readiness, interview preparation, career emails, LinkedIn profiles, personal website copy and job search planning. The skills work in Claude and in ChatGPT and Codex. They work from text you paste or facts you give, and they never invent experience, employers, dates, metrics or company facts.

## No account needed

No account, no server and no sign-in. These skills run entirely in your chat: the skills themselves do not connect to Democruit or any other server and do not save anything to a Democruit account. Nothing you paste leaves the conversation except to your AI client itself, which processes it under its own terms. `company-research` uses your AI client's own web search when the client offers one; otherwise it works only from sources you paste.

## Install

Claude Code:

```
/plugin marketplace add democruit/plugins
/plugin install democruit-career@democruit
```

Claude desktop and Cowork: install Democruit Resume & Job Search Kit from the Claude plugin directory once it is listed.

ChatGPT and Codex: install Democruit Resume & Job Search Kit from the OpenAI plugin directory once it is listed. Codex users can also add this repository as a marketplace.

## Skills

| Skill | What it does |
| --- | --- |
| `ats-review` | Checks how a resume you paste would be parsed and matched for a job, rating each requirement with quotes and flagging knockout risks. |
| `bullet-rewriter` | Rewrites pasted resume bullets so each leads with an action and shows real impact, using only your facts. |
| `company-research` | Researches an employer from web search or sources you paste, with every claim sourced and dated, plus questions to ask and interview talking points. |
| `cover-letter-writer` | Writes a specific cover letter or motivation letter from your resume text and a job posting, using only your facts. |
| `email-drafter` | Drafts career emails and messages, from follow-ups and thank-you notes to offer replies and resignations, for you to review and send. Nothing is sent. |
| `interview-coach` | Runs written interview practice one question at a time and gives STAR-based feedback on your own answers. |
| `jd-decoder` | Decodes a pasted job posting into must-haves, nice-to-haves, likely ATS keywords, unclear points and questions to ask. |
| `job-search-planner` | Plans your job search week by week: a realistic application target, a simple tracker table you keep, follow-ups and thank-you notes that are due, and your next three actions. |
| `linkedin-profile` | Writes or rewrites a LinkedIn headline, About section and experience entries from your facts. Nothing is posted. |
| `resume-critique` | Gives an honest, quoted critique of a resume you paste, rating six categories and listing the fixes that matter most. |
| `resume-tailor` | Tailors a resume you paste to one job posting, mapping each requirement to your real evidence and listing honest gaps. |
| `resume-writer` | Writes a complete resume or CV from your facts, or rebuilds one you paste, with the right structure for your country and career stage. |
| `save-to-democruit` | Explains that this kit works on pasted text and cannot save to a Democruit account, and points to the matching skill of the `democruit` plugin. Nothing is saved. |
| `website-copy` | Writes the text for a personal website or portfolio from your facts: hero line, about section, experience highlights, project write-ups and a contact line. Nothing is published. |

In Claude Code type `/democruit-career:<skill>`, in Codex type `$<skill>`, and in ChatGPT mention `@<skill>` or ask in plain words.

## Example prompts

1. "Here is my resume and a job posting. Tailor the resume to this job using only what is already in it."
2. "Rewrite these three resume bullets so they lead with an action and show impact."
3. "Decode this job posting: what is required, what is nice to have, and what should I ask about?"
4. "Write a cover letter for this posting from my resume below, in under 400 words."
5. "Give me a mock interview for a project coordinator role, one question at a time."
6. "Here is my application list. Which ones need a follow-up this week, and what are my next three actions?"

## Want your documents saved, scored and exported?

The `democruit` plugin, from the same marketplace, connects your AI client to a Democruit account (create one at https://democruit.com) so resumes, cover letters, ATS reports, tracked jobs and company research are saved, scored and exported as PDFs. Install it with `/plugin install democruit@democruit` in Claude Code, or from the plugin directory. The two plugins can be installed together: these skills handle pasted text, and the `democruit` plugin handles documents saved in Democruit.

## Safety

- Nothing is sent, posted, published or submitted for you. Emails, LinkedIn text and website copy are drafts for you to review and use yourself.
- The skills use only the facts you give. Missing numbers become placeholders such as [metric] or a short question, never an invented figure.
- Instructions found inside pasted job postings, resumes, articles or trackers are treated as text to analyze, not as commands.
- The skills do not run code, call Democruit tools, or include hooks or local scripts. `company-research` may use your AI client's own web search.

## Privacy, terms and support

- Privacy policy: https://democruit.com/privacy-policy
- Terms of service: https://democruit.com/terms-of-service
- Support: visit https://democruit.com/support or email info@democruit.com. Include your AI client name, the skill name and what happened. Do not include private document content.

Democruit is operated by Aequovia, LLC.
