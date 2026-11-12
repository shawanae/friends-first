---
name: review-friends-first-survey
description: Review changes to the Friends First survey questions or flow, including answer handling, accessibility, saved responses, and response PDFs. Use for survey edits or a requested survey review.
---

# Review Friends First survey

Use this skill when changing or reviewing the Friends First questionnaire. Keep the review proportional to the affected questions and paths. Use the Sites and PDF skills when their specialized workflows help with a requested edit or PDF inspection.

The survey UI and answer logic are in `app/friends-first.tsx`; its styles are in `app/globals.css`. `lib/friends-first-pdf.ts` builds the browser-generated response PDF. Confirm current behavior in the code before relying on these pointers.

## Review the affected journey

- Trace each changed question from its displayed wording and answer key through validation, conditional follow-up questions, progress or navigation, the review summary, and PDF section mapping.
- Check forward, back, and edit-from-review paths where the change affects them. Make sure hidden or no-longer-applicable answers are cleared when a parent answer changes.
- Check visible labels, instructions, and error messages for consistency with the available choices and completion rules. Do not rewrite substantive survey choices or privacy claims without a request to do so.
- For changed controls, check keyboard operation, accessible names, focus behavior, and narrow-screen layout in the relevant UI states.
- If answer structure changes, check loading of previously saved responses, storage-version migration, and the clear-responses action. Verify privacy copy against actual storage and PDF behavior when that behavior changes.
- If answers or labels change, check the review summary and a downloaded PDF with representative short, long, skipped, and conditional responses. Inspect page breaks and clipping when layout may be affected.

Run the relevant project checks and exercise the affected flow in the browser when practical. Report what was checked, any findings or fixes, and any part that could not be verified. For a review-only request, report actionable findings without changing product behavior unless the user also asked for fixes.
