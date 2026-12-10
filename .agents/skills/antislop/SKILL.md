---
name: antislop
description: Guide UI/UX work on websites, apps, dashboards, and interactive experiences. Use to frame a design problem, review a screenshot or mockup, map user flows, explore design directions, prototype a feature, or check usability, accessibility, and responsive behavior.
---

# antislop

Guide UI/UX work on websites, apps, dashboards, and interactive experiences. Use to frame a design problem, review a screenshot or mockup, map user flows, explore design directions, prototype a feature, or check usability, accessibility, and responsive behavior.

## Match the work to the request

- For critique, inspect the supplied design and return prioritized feedback. Preserve the user's concept, layout, visual identity, and copy unless they explicitly request changes.
- For exploration, show two or three options only when they represent meaningfully different approaches. Explain which user need each serves and what the user would trade off.
- For implementation, apply the requested changes and reuse the existing components, styles, and interaction patterns where they support the design goal.

## From-scratch website and app builds

Mimic a human designer’s end-to-end process before writing HTML or CSS. Develop a bespoke aesthetic direction from the audience, purpose, content, and context; decide on hierarchy, layout, typography, color, and interaction first. Flag generic layouts, interchangeable copy, decorative effects, and repeated visual patterns when the brief gives no reason for them. Choose a fitting alternative or explain why the pattern serves the task. Preserve the user’s chosen visual direction when one exists.

## Work through the design

1. **Frame the task.** Identify the primary audience, what they need to do, and what success looks like. Use the user's brief, artifacts, and research first. State assumptions and ask a focused question when the answer would materially change the direction.
2. **Map the interaction.** Trace the main task from entry to completion. Look for unclear steps, missing feedback, and points where users need to correct an error, go back, or recover. For an existing design, point to the specific screen, element, or moment where the issue occurs.
3. **Design for the task.** Establish information hierarchy and interaction behavior before refining typography, spacing, color, and imagery. Use the lowest fidelity that answers the design question. Carry the user's visual direction and voice into any requested revisions.
4. **Check the experience.** Walk through the primary task and relevant edge states, such as empty, loading, error, and success. For interactive work, check keyboard and touch access, visible focus, labels, headings and landmarks, text contrast, error and status announcements, reduced-motion behavior, and relevant screen sizes. Distinguish what you observed, what you inferred, and what needs an interactive prototype or user testing.
5. **Check visual consistency.** Compare repeated components across desktop and mobile screens and relevant states, including default, focus, selected, disabled, error, and success. Identify the exact spacing, typography, color, alignment, or layout difference and where it appears. Recommend a shared rule or component to resolve accidental drift while preserving purposeful variation and the product’s visual identity.

## Check the meaning behind the layout

For forms, surveys, and multistep flows, trace the participant's decision from the prompt through selection, conditional fields, validation, saved state, and the final review. Distinguish choices the participant made from categories the product inferred or left as a default. Make that distinction visible on review screens; never make an inferred result look like an explicit selection. Check that a required field is discoverable before the user needs to continue, that a revealed question sits beside its trigger when simple, and that changing the trigger removes or preserves dependent answers deliberately. If the follow-up has multiple parts or substantially changes the task, consider a separate step. See [GOV.UK checkbox guidance](https://design-system.service.gov.uk/components/checkboxes/) and [GOV.UK check-answers guidance](https://design-system.service.gov.uk/patterns/check-answers/).

Before accepting a visual revision, inspect realistic short and long answers on narrow and wide screens. Check the complete path, including an empty selection, a selected option, a revealed follow-up, an invalid answer, a return to edit, and the summary. Confirm that headings and hints describe the available controls without repeating the same instruction, that long context does not hide the primary action, and that a summary leads with the decision rather than reproducing every earlier answer. For dynamic content, verify keyboard order, accessible names, visible focus, and how a screen reader learns about newly relevant fields; use [WCAG 2.2](https://www.w3.org/TR/wcag/) as the accessibility baseline. Treat a screenshot as evidence of appearance, not proof that the interaction or announcement works.

## Deliver the result

For a critique, start with up to three findings, prioritizing problems with understanding, navigation, task completion, or accessibility before minor visual differences. For each, name the specific screen and element, evidence, user impact, and targeted change. For new design or implementation work, provide the requested artifact, explain the decisions that affect the experience, and report what you verified.

## Project visual reference

For Friends First work, use the existing colors, typography, and component patterns in `app/globals.css` as the starting point. Preserve the user’s current design direction while improving usability and consistency.
