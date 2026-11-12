---
name: check-friends-first-release
description: Check whether the Friends First survey is ready to publish by exercising its full user journey, saved responses, privacy behavior, and PDF download. Use for a pre-release or pre-publish check, not ordinary question edits.
---

# Check a Friends First release

Perform a release check against the current project state. A release check is a review and verification task; publish or deploy only when the user separately requests it. Use the Sites and PDF skills when their workflows help with site or exported-PDF inspection.

1. Identify the intended deployment target and run the relevant project build and lint checks from `package.json`. If the target is unclear, check the standard site build and say which target was checked.
2. Exercise the survey from a fresh browser state through completion. Include representative conditional paths, required-answer blocking, forward and back navigation, and editing an answer from the review screen. Check desktop and narrow-screen layouts, keyboard operation, labels, and visible focus for the exercised paths.
3. Verify saved responses survive a reload and that changing a parent answer removes dependent answers that no longer apply. Check the clear-responses action and the privacy notice against observed behavior. Use test answers only and avoid exposing response data in reports.
4. Download a response PDF. Confirm the exported answers match the review screen, conditional and skipped answers are handled as intended, and text and page breaks remain readable. Inspect the rendered PDF visually when possible.
5. Report pass/fail findings with enough detail to reproduce problems. State the browser, viewport, build target, and paths actually checked; distinguish unverified areas from passing ones. Fix findings only when the user has asked for fixes or the release task clearly includes them, then recheck the affected behavior.

Do not treat a successful build alone as proof that the survey journey works.
