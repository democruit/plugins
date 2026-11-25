# ATS review rubric

Use this when reviewing a pasted resume against a job posting for applicant tracking systems: rating job fit, telling knockout risks apart from conditions to confirm, rating resume content and ordering the fixes.

## What this review can and cannot tell

An applicant tracking system (ATS) is the software an employer uses to collect applications, keep candidate records and move people through hiring stages. Depending on the product and the employer's settings, it may extract resume text into fields, store answers to application questions, let recruiters search for terms and record interview feedback. There is no single ATS behavior and no shared score:

- **Parsing and screening are different events.** A parser turning the file into fields can misread a title or a date. Separately, an employer can set a rule on an application answer (a knockout question) that ends an application. Better formatting helps the first and does nothing for the second.
- **A parsing problem is not a rejection.** Several common platforms keep the original file attached to the candidate record, and recruiters can read it or correct fields. Some application forms fill fields from the upload; the user should check every filled field against the resume before submitting.
- **A score belongs to one tool.** A number from a resume checker reflects that tool's model and settings. It says nothing precise about another employer's system, and chasing it pushes people to repeat terms or claim skills they do not have.
- **A decline rarely names its cause.** Screening answers, recruiter choice, timing and a paused opening all produce the same email. Do not tell the user why a past application failed.

So this review is a diagnostic. It asks two questions: can a parser and a person read the resume cleanly, and does each thing the posting asks for point to a real line the reader can find? It never predicts an outcome.

## Job fit categories, in priority order

Democruit's resume checker weighs four job fit categories differently. Use the weights only to order the review and the fixes. Never add them up, never show a percentage and never turn them into a score.

| Priority | Category | Relative weight | What it covers |
| --- | --- | --- | --- |
| 1 | Skills | 45 | Skills, tools, methods and languages the posting names as required or preferred |
| 2 | Responsibilities | 30 | The duties the posting describes, compared with the work the bullets show |
| 3 | Keywords | 15 | The posting's own terms (titles, domain words, named methods) appearing in readable places on lines that show the work |
| 4 | Qualifications | 10 | Education, licenses, certifications, clearances and stated years of experience |

A requirement belongs to one category. A named tool is a skill; "track carrier issues" is a responsibility; "B2B SaaS" or a job title is a keyword; a degree, license or years figure is a qualification. Eligibility conditions (work authorization, schedule, location, travel, physical demands) are not rated in any category: see "Conditions to confirm" below.

Pick the requirements that matter: every stated requirement and preference, plus the duties the posting returns to or describes at length. Around ten to fourteen rows is enough even for a long posting. Use [keyword-matching.md](keyword-matching.md) to extract terms in the posting's own spelling and to weigh them as required, preferred or unclear.

## Ratings: match, partial, missing

Each job fit row gets exactly one of three ratings.

- **match**: an exact resume quote shows the requirement as the posting means it.
- **partial**: a quote shows part of it, and the row names the part that is not shown. Partial covers: a skill shown without the level or sub-skills asked for (SQL, but not window functions); related work with a different tool doing the same kind of job (labelled "adjacent:" with the difference, for example "adjacent: 'Excel' (spreadsheets, not SQL)"); evidence from a course or personal project, labelled as such; a duty shown at a smaller scope or lower level of involvement ("Helped with onboarding" against "train new staff").
- **missing**: no line in the resume shows it. Write "not shown" in the resume column. Never soften missing to partial without a quote.

Evidence rules, for every row:

- A match or partial row carries two exact quotes: the posting's words and the resume's words, each copied character for character. Never paraphrase a quote, and never say a line shows something the quoted text does not show.
- A course, certificate, class or personal project counts as what it is. A certificate listed by name alone is evidence of the certificate, not of any skill it may have covered. Never attribute a skill to it unless the resume line names that skill.
- A tool is adjacent only when a resume line shows a different tool doing the same kind of work. A spreadsheet tracker is not adjacent to a BI dashboard tool; rate that missing.
- An employer's name, a job title or a product name is not evidence of domain experience (for example 'Contoso Retail' is not retail data work); with no line showing the work, rate the row missing. A quality word in the posting such as 'excellent' or 'strong' is rated partial unless a resume line shows the level; one duty line does not show 'excellent'.
- A skill listed only in a skills section, with no bullet showing it in use, is a match for that skill, except when the posting stresses hands-on or daily use ("you will write queries every day"): then rate it partial and write "listed in skills; no bullet shows use". Either way, note in Fix first, when it matters, that a bullet showing the work would help a reader.
- Years: compare only figures stated by the posting and by the resume or the user. Never compute a total from dates. When the resume states no figure, rate the row partial, quote the relevant role lines, write "no total stated; not computed from dates" and ask the user in Open questions.

Never label overall fit ("strong match", "good fit", "likely to pass"). The table shows fit one requirement at a time.

## Conditions to confirm

Some requirements are conditions a resume does not normally show: work authorization or sponsorship, hours and shifts, on-site days or location, travel, physical demands, a start date, a background check. They are not skills and are never rated as missing. List each once under **Conditions to confirm** with the posting's words, so the user can check it and answer any application question truthfully.

A condition becomes a knockout risk only when the user or the resume states something that contradicts it (for example the user says they will need sponsorship and the posting says it cannot sponsor).

## Knockout risks

This review uses three knockout rules, modelled on the risk rules in Democruit's resume checker. Describe them in words, never as a penalty or number.

1. **A stated non-negotiable is clearly missing.** The posting makes a credential or eligibility item mandatory ("required", "must", "condition of employment", "cannot be waived") and either it is something a resume normally lists (a license, certification, required degree or security clearance) and the resume shows none, or the user or resume states they do not meet it. Name the requirement with the posting's quote and say what the resume shows.
2. **Two or more critical requirements are missing.** Two or more items the posting marks as required (core skills, tools or daily duties, not preferences) are rated missing. A single missing required item is not listed as a knockout under these rules, but it may still decide the application: report it as the first gap in Fix first, say plainly that the posting requires it, and say so plainly when the posting calls it a daily or core task.
3. **A large years gap.** The posting states a minimum years figure and the resume or the user states a figure three or more years short of it (the checker uses three years as its threshold). With no stated figure, there is no years knockout: say the years were not computed from dates and ask.

Write each knockout risk as: the posting's quote, what the resume shows, why it may end the application (for example an application question may screen for it), and honest options. Honest options are: confirm whether you hold it and, if so, add its exact name and status; answer any screening question truthfully; or decide whether to apply now. Never suggest rewording around a knockout, implying a credential, or answering a screening question strategically. A knockout risk is a risk, not a verdict: the employer's process may differ.

When none of the three rules applies, write "None found" and, if any, list the conditions to confirm.

## Resume content categories

Resume content uses the same six categories as `resume-critique` (see that skill for the full rubric). In this review, rate each as strong, adequate or weak with one short exact quote, and keep the comment to what affects whether a parser or recruiter finds and believes the evidence.

| Priority | Category | Relative weight |
| --- | --- | --- |
| 1 | Experience and impact | 30 |
| 2 | Skills and certifications | 20 |
| 3 | Formatting and structure | 15 |
| 3 | Completeness | 15 |
| 5 | Summary and headline | 10 |
| 5 | Language, tone and length | 10 |

When a posting is given, the checker weighs job fit more heavily than resume content (60 to 40). Use that only to order fixes: job fit fixes come before content fixes of similar effect. Without a posting, only the parsing check and these six categories run; say that job fit was skipped.

Formatting and structure from pasted text covers only headings, order, role blocks and dates. Pasted text cannot show columns, tables, text boxes, fonts, images, headers and footers, page count or the file type. Say so, and point the user to the copy and paste test in [ats-parsing.md](ats-parsing.md). Never state a page count, font or layout the user did not describe.

## The parsing check

Check only what the pasted text shows, using [ats-parsing.md](ats-parsing.md):

- Standard section headings, or creative ones that add risk ("Where I've Been").
- Each role's title, employer and dates kept together above its bullets.
- One consistent date format, with months where they help, and "Present" for a current role.
- Contact details at the top of the text. If the user says they sit in the document header, footer or an image, flag that.
- Text that suggests a layout problem: lines from different sections run together, skill ratings written as dots or bars, a date separated from its role.

Then say what you cannot see from pasted text and suggest the copy and paste test on the real file, plus checking every field an application form fills from the upload.

## Fix first

Choose up to five fixes, fewer when fewer matter. Order:

A knockout risk fix (for example a missing required license) may come before this order, written as the conditional "If you hold it, add its exact name and status".

1. Job fit gaps the user can fix truthfully, in category priority (skills, responsibilities, keywords, qualifications). Within a category, required items before preferred ones.
2. Parsing problems visible in the text that could hide evidence (a date separated from its role, contact details only in a header the user described).
3. Resume content, in the six-category priority order.

Each fix names the problem, quotes the resume line (and the posting line for a job fit fix) and gives one example built only from the user's words plus bracketed placeholders such as [metric] or [tool]. The rules for examples:

- The verb never climbs. "Helped with onboarding" can become "Supported onboarding of [number] new staff", never "Trained" or "Led". "Worked on reports" can become "Contributed to weekly reports", never "Built" or "Owned".
- Do not add a tool or fact to the example line unless the resume line already shows it for that work; use a placeholder such as [in Excel, only if true].
- Outcomes are placeholders, never invented ("improved", "faster" or a number the resume does not state).
- A missing requirement is never fixed by adding the word. The fix is conditional: "If you have done [the requirement], add a bullet under the role where you did it, for example ... Otherwise it stays a gap." Adjacent work is described accurately and never relabelled as the requested tool.
- Use the posting's spelling for a term the resume already shows (for example "Tableau" rather than "tableau dashboards tool"), once in skills and once on a line that shows the work. Repeating it everywhere adds nothing.

No style-only nitpicks (a readable font, bullet symbols, a single comma) in Fix first.

## Never

- Recommend white, hidden or tiny text, pasting the posting into the resume, or a keyword list with no evidence. If asked, decline and explain: hidden text can surface in the extracted text or the recruiter's view, is not reliably counted and looks misleading; the honest route is real terms on lines that show the work.
- Give a numeric score, percentage, pass or fail verdict, or a keyword count target.
- Claim to know how a named employer or platform screens or ranks applications.
- Compute years of experience from dates, or attribute a skill to a course or certificate that the resume does not connect to it.

## Fictional example

Posting (Tailspin Toys, Customer Support Lead): "Experience with Zendesk required", "Coach a team of support agents", "Active forklift certification preferred", "Must be available for weekend shifts". Resume lines: "Answered 60 customer tickets a day in Zendesk", "Helped train two new agents", "Skills: Zendesk, Excel".

| Category | Rating | Posting says | Resume shows |
| --- | --- | --- | --- |
| Skills | match | "Experience with Zendesk required" | "Answered 60 customer tickets a day in Zendesk" |
| Responsibilities | partial | "Coach a team of support agents" | "Helped train two new agents" (helped train two people; coaching a team not shown) |
| Qualifications | missing | "Active forklift certification preferred" | not shown |

Conditions to confirm: "Must be available for weekend shifts". Knockout risks: none found (the certification is preferred, not required). A fix for the coaching row keeps "Helped train" and adds only placeholders: "Helped train two new agents on [topic], [result]".

## Sources

- https://democruit.com/knowledge/concepts/what-is-an-applicant-tracking-system
- https://democruit.com/knowledge/concepts/ats-score
- https://democruit.com/knowledge/concepts/ats-rejection-reasons
- https://democruit.com/knowledge/glossary/knockout-questions
- https://democruit.com/knowledge/concepts/greenhouse-lever-ashby-resume-review
- https://democruit.com/knowledge/guides/workday-resume
