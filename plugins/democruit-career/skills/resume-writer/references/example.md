# Before and after resume example

Use this when you want a model of a full mid-level rewrite: what changes, what stays, and how missing facts become questions or placeholders. Everything here is fictional.

## Before (pasted by the user)

```
RILEY CHEN
riley.chen@example.com | 555-0142 | 12 Elm Street, Columbus, OH
OBJECTIVE: Hardworking, results-driven professional seeking a challenging role in procurement.

EXPERIENCE
Purchasing Specialist - Contoso Manufacturing - 2019-Present
Responsible for buying raw materials
Worked on supplier onboarding
Helped with the new ERP rollout
Handled purchase orders
Buyer Assistant, Fabrikam Foods, 2016 - 2019
Duties included entering orders and filing invoices

EDUCATION: BS Supply Chain Management, Northwind University
SKILLS: SAP, Excel, negotiation, leadership, Microsoft Office, hard worker
```

**User added** (answers to three questions): "Target is senior buyer jobs in Columbus. I buy steel and resin from about 15 suppliers and negotiate the yearly prices with the steel suppliers. For onboarding I collect new suppliers' documents and check them against our checklist. On the ERP rollout I tested the purchasing screens and wrote the quick guide for the buyers. Contoso since Mar 2019, Fabrikam Jun 2016 to Feb 2019, graduated 2016."

## After

```
# Riley Chen

Columbus, OH | riley.chen@example.com | 555-0142

Purchasing Specialist | Steel and resin sourcing, supplier onboarding

## Summary

Purchasing specialist sourcing steel and resin from about 15 suppliers
for Contoso Manufacturing, including annual price negotiations with steel
suppliers. Supported an ERP rollout by testing purchasing screens and
writing the buyers' quick guide.

## Experience

**Purchasing Specialist**, Contoso Manufacturing | Mar 2019 to Present
- Buy steel and resin from about 15 suppliers and process [number] purchase orders a month
- Negotiate annual pricing with steel suppliers, [result, only if true]
- Collect new suppliers' documents and check them against the onboarding checklist
- Supported the ERP rollout by testing the purchasing screens and writing the quick guide for buyers

**Buyer Assistant**, Fabrikam Foods | Jun 2016 to Feb 2019
- Entered purchase orders and filed supplier invoices [volume, only if true]

## Education

B.S. Supply Chain Management, Northwind University, 2016

## Skills

Purchasing: purchase orders, supplier onboarding, price negotiation
Tools: SAP, Excel
```

**Fill before sending:** [number] purchase orders a month; [result] of the steel negotiations (for example a price change the user can explain); [volume] at Fabrikam. Fill each only if true, otherwise delete the clause.

**Check:** street address removed (city is enough); objective replaced by a summary; "leadership" and "hard worker" dropped because nothing in the history shows them; "Microsoft Office" folded into Excel; one date format throughout; ask which ERP system it was before naming it.

## Why each change

- **Order**: mid-level, so headline, summary, Experience, Education, Skills. The summary is there because the target (senior buyer) needs the sourcing scope up front.
- **Headline**: the real title plus the specialty the answers support. "Senior Buyer" is the target, not a held title, so it does not appear as one.
- **Summary**: names the role, then two proof points from the answers (supplier scope, ERP rollout). No years figure: the user did not state one.
- **"Helped with the new ERP rollout"** becomes "Supported the ERP rollout by...": the answer adds what Riley did, and the verb stays at Riley's level. SAP is not linked to the rollout because the user never said which system it was.
- **Tense**: present for Contoso, past for Fabrikam and for the finished rollout.
- **Nothing new is claimed**: every noun and number in the after version is in the before text or the user's answers. Missing impact is a placeholder.
