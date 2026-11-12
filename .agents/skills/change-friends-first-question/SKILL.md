---
name: change-friends-first-question
description: Add or change a Friends First survey question and carry the requested change through answer handling, navigation, saved responses, review, and PDF output. Use for question implementation, not review-only requests.
---

# Change a Friends First question

Implement the user's requested question or answer-choice change across the survey. Preserve the requested wording and scope; ask for missing substantive content when it cannot be inferred. Use the Sites skill for its site workflow when applicable.

The survey UI, answer state, completion rules, review summary, and PDF section mapping are in `app/friends-first.tsx`. The PDF renderer is in `lib/friends-first-pdf.ts`; styles are in `app/globals.css`. Inspect the current code before editing because locations may change.

1. Trace the existing question or the nearest comparable question from its display through answer storage, conditional follow-ups, completion rules, navigation, review summary, and PDF mapping. Identify affected answer keys before editing.
2. Update the requested UI and behavior together. Keep labels, help text, validation, and visible choices aligned. When a parent choice changes, clear answers that no longer apply. Preserve working back navigation and edit-from-review behavior.
3. If stored answer keys or formats change, handle previously saved responses deliberately. Check `STORAGE_VERSION`, `migrateSavedAnswers`, and dependent-answer clearing; change them only as needed. Do not discard existing responses without a reason grounded in the request.
4. Keep the review summary and PDF labels and values consistent with what the survey collects. Check whether skipped or conditional answers should appear in the PDF.
5. Verify the affected path in the browser when practical, including keyboard use and a narrow viewport. Run relevant project checks and inspect a representative PDF if the export changed. Use the review-friends-first-survey skill for a broader requested review.

Report the changed files, the user-visible behavior, and the verification results. Identify any part that could not be checked.
