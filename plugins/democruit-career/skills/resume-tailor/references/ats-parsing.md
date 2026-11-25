<!-- synced from shared/references/ats-parsing.md, edit the source and run npm run sync:shared -->
# ATS parsing and resume format

Use this when checking or advising on whether a resume's layout, file type and structure can be read cleanly by an applicant tracking system (ATS) and scanned quickly by a recruiter.

## What parsing does

An ATS stores applications and helps employers search and review them. Many use a parser that turns the uploaded file into candidate fields. Roughly:

1. **Intake**: the portal accepts the file types the employer allows.
2. **Text extraction**: the parser reads characters in sequence. A scanned or image-only file may need text recognition, which adds errors.
3. **Section recognition**: headings such as Work Experience, Education and Skills tell the parser what the next lines describe.
4. **Field assignment**: the parser tries to link a title, an employer and a date range into one role.
5. **Candidate record**: the extracted fields are stored for search and review, often next to the original file.

Systems and employer settings differ. No layout guarantees a perfect parse everywhere, and a parsing problem is not the same as a rejection. The practical goal is to remove avoidable ambiguity for both software and people.

## Layout

- **Single column.** One clear reading order is the safest choice. Two columns, sidebars and interlocking boxes can make extracted text read in a different order from what a person sees.
- **No tables or text boxes for content.** Tables and floating text boxes are common causes of scrambled or dropped text. Plain lines and bullets parse more predictably.
- **Text, not images.** Never put essential information (name, titles, skills, skill ratings) in images, icons, logos, charts or graphics. Charts that rate skills with bars or dots carry no readable meaning.
- **Contact details in the body.** Put name, email, phone, city and profile links at the top of the page body, not in the document header or footer, which some parsers skip.
- **Standard fonts and plain bullets.** Use a common font, ordinary bullet characters and enough white space.

## Section headings

Use familiar labels so the parser and the reader know what each section holds:

- Contact details (no heading needed, name at the top)
- Summary or Professional Summary (optional)
- Skills
- Work Experience (or Experience)
- Education
- Certifications, Projects, Volunteer Experience, Languages (when relevant)

Creative headings ("Where I've Been", "My Toolkit") may be understood by some systems, but they add risk for no gain. Use a reverse-chronological order unless a different structure solves a real problem.

## Dates and role blocks

- Keep each role's title, employer and date range together on one or two adjacent lines, directly above that role's bullets. For example: `Operations Analyst | Contoso | Feb 2021 to Aug 2024`.
- Use one consistent date format, preferably `Mon YYYY` (for example `Sep 2020 to Jun 2023`). Avoid ambiguous numeric dates such as `03/04`.
- Mark a current role with `Present`, never a blank end date.
- Give each promotion its own title and date range under the same employer, so the progression is visible and the dates attach to the right title.
- Label contract, freelance and self-employed work plainly, with dates.
- A gap is not a parsing error. A short truthful line such as `Career break, Oct 2023 to May 2024` is fine when the user wants to explain it. Never stretch dates to hide a gap.
- Keep resume dates consistent with what the user enters in application forms.

## File type

- **Follow the employer's instructions first.** If the posting or portal asks for DOCX, use DOCX.
- **When both are accepted**, a text-based PDF exported from a document editor is usually a sound choice because it keeps the layout. A simple DOCX is equally valid.
- **Never submit a scanned or photographed PDF.** It may contain no real text.
- **Test the file.** Open the final file, select all text, paste it into a plain-text editor and check that the name, contact details, headings, titles, employers, dates and skills come out in a sensible order. This is a useful check, not proof of how a specific employer's system will read it. If the portal shows parsed fields or a preview, review and correct them.
- No file extension guarantees accurate parsing. Readable text and clear structure matter more.

## Hidden text and keyword tricks

- **Never use white or hidden text** (keywords in white font, tiny text, text behind images). It may show up in extracted text or the recruiter's view, it is not reliably counted, and it can look misleading.
- Never repeat keywords unnaturally or paste the job posting into the resume.
- Put relevant terms in readable places: the skills section and accomplishment bullets that show how the skill was used. See the keyword guidance where available.

## File naming

- Use the person's name and the document type: `Alex_Rivera_Resume.pdf`. Add the target role only when it is accurate: `Alex_Rivera_Data_Analyst_Resume.pdf`.
- Use plain letters, numbers, hyphens or underscores. Avoid labels such as `final_final_v3`.
- Make sure the extension matches the real file type.
- A clear file name helps people find the file. It does not change how an ATS ranks it.

## Quick checklist

- [ ] One column, no tables or text boxes holding content
- [ ] No essential text in images, icons, headers or footers
- [ ] Contact details at the top of the body
- [ ] Standard section headings
- [ ] Every role has title, employer and `Mon YYYY to Mon YYYY` (or `Present`) together
- [ ] No hidden or white text, no keyword lists without evidence
- [ ] File type matches the employer's request; text-based PDF or simple DOCX otherwise
- [ ] Copy and paste test gives a sensible reading order
- [ ] File named with the person's name and document type

## What not to claim

- Do not say a resume "will pass" or "will fail" any ATS, or that an employer's system rejects a layout outright.
- Do not give a universal ATS score or keyword threshold. Any score is one tool's diagnostic, not a hiring decision.
- Do not claim to know how a specific employer configures or ranks in its ATS.

## Sources

- https://democruit.com/knowledge/concepts/how-ats-parses-resumes
- https://democruit.com/knowledge/guides/ats-friendly-resume
- https://democruit.com/knowledge/faq/can-ats-read-two-column-resumes
- https://democruit.com/knowledge/faq/can-an-ats-read-a-pdf-resume
- https://democruit.com/knowledge/faq/white-text-resume-keywords
- https://democruit.com/knowledge/concepts/ats-employment-dates
- https://democruit.com/knowledge/faq/resume-file-name
