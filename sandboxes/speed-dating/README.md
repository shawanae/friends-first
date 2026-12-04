# Speed Dating sandbox — full-profile prototype

This standalone local prototype does not read or write survey answers, send requests to a remote server, or use persistent browser storage. Reloading clears the session. Download JSON before leaving to retain it. The main survey's Who Would You Choose module remains until this replacement is approved.

Run from the repository root:

```sh
python3 -m http.server 4180 --bind 127.0.0.1 --directory sandboxes/speed-dating
node --test sandboxes/speed-dating/engine.test.mjs
node --check sandboxes/speed-dating/app.mjs
```

Open http://127.0.0.1:4180/.

## Setup and participant flow

The supplied preferences are prefilled: age 27–31 Firm; height 5′9″–6′4″ Flexible; Bachelor's/Master's/Professional Degree Firm; Black/African-American or Asian Flexible. All can be edited. Outside education/race examples are editable experimental stimuli, not participant answers. Choose two actual previously prioritized relationship qualities; neither is assumed or imported. Height setup uses total inches (69–76 corresponds to the supplied range).

Six partner pairs each contain age, height, education, race/ethnicity, and two descriptions of relationship behavior. Description wording varies across everyday settings; the intended moderate/strong levels remain experimental, unvalidated stimuli. Both people are assumed equally interested, and unlisted characteristics equally acceptable.

Participants choose only A, only B, both, or neither. A brief follow-up requires one or two influential characteristics for a choice of A, B, or both. Neither opens separate Partner A and Partner B reason groups; each requires at least one reason and permits all that apply. Overall combination and Something else are available. Something else requires a short explanation. Changing the partner choice resets its reasons to avoid stale attribution. Back navigation retains other answers. There is no auto-advance.

## Planned comparison map

Design: `partner-specific-reasons-v4`.

- Four pairs explore the main preference. One person is outside that preference; the other is inside. All other background characteristics remain within the supplied pool, although particular in-pool values can differ.
- The first selected relationship quality is stronger outside the preference in two focus pairs and stronger inside it in two. The second selected quality favors the other partner, adding a real trade-off. Neither person is uniformly better on the two descriptions.
- Two boundary checks explore the first two other categories in the fixed order Height, Age, Education, Race/Ethnicity. Setup and results disclose the limited scope; the remaining category is not tested for an outside-preference choice.
- For a numeric main preference, two profiles are below and two above the range, balanced within both first-quality strength conditions and A/B side. Offsets are 1 and 3 inches/years. At hard limits (height 36–107 inches; age 20–100), unavailable directions fall back to valid values on the available side. Results disclose counts.
- Seed-based order is reproducible. The seed changes order, not the underlying six assignments. Changing the main preference explores a different comparison map.
- Race/ethnicity labels do not assign a behavior level. Six pairs cannot balance all particular identities, background combinations, and quality descriptions; do not interpret identity-level effects from this set.

## Reflection and provisional rules

Results use plain-language sentences about whom the participant wanted to get to know and the reasons they gave. Detailed counts and provisional rules are in an optional disclosure. No percentage, grade, or validated consistency score is assigned. Separate reasons for rejected partners are preserved in review and export; category mentions count once per comparison in aggregate totals. Both counts separately and does not mean equal preference. Neither remains valid. Missing/incomplete answers are excluded.

A main preference marked Flexible receives a tentative Worth revisiting reflection only after four completed opportunities, at least three only-inside choices, and at least three mentions of that category among reasons. Other classifications receive descriptive counts. These cutoffs are a transparent prototype rule for review, not an established algorithm or a statistical finding. One-off boundary checks cannot trigger the repeated-pattern statement.

Multiple features differ. Reasons are self-reports, not proof of causation. These hypothetical choices do not establish actual dating behavior. The JSON download contains the exact profiles, comparison plan, configuration, answers, reasons, design identifier, timestamps, and derived observations so future rules can be audited against the same session.

## Answer-informed quality selection (v5)

The default setup now takes the actual complete 100-point allocation and nested retained sets (5, 3, 1). Inputs start blank; no participant priorities are invented. This sandbox still requires manual entry of those earlier answers and does not access main-survey storage. A production integration can supply the same structure directly when Speed Dating is approved.

`selectQualityPlan(input, seed)` is the reusable selection function. Current main-survey partner and retained-quality labels already match the eight sandbox qualities; no conceptual labels such as Curiosity and Growth are merged. Unknown labels, incomplete allocations, duplicate selections, and invalid nesting are rejected.

- Leading allocations are the top two positions including every tie at the second-place cutoff; zero-point qualities are not included as leading allocations.
- Shared support means a leading allocation also retained in the final three. The four main pairs use two shared qualities when available. If the final retained quality has shared support, it is included.
- If fewer than two have shared support, the setup explains that difference and includes an exploration quality rather than claiming agreement.
- The two additional pairs explore qualities appearing in just one of those two sets. If there is no difference, they retain the same pair.
- Tied candidates remain tied in the evidence record. Seeded sampling picks examples for the session, not a new importance ranking. Different seeds may select different tied candidates as well as shuffle comparisons.
- Lower allocations are not interpreted as unimportant. No module weights or consistency percentage are introduced.

Use **Show how qualities will be selected** to inspect shared support, differences, ties, actual pairs and rationale before beginning. The rationale is also available in the researcher disclosure on the instruction page. Trial-specific behaviors and reason options use each pair's selected qualities.

Export schema 5 / design `answer-informed-qualities-v5` retains the complete earlier-answer input, candidate/tie sets, selected pairs, selection explanation, exact profiles, responses and reasons. Manual quality selection remains an explicitly labeled testing alternative. Changing modes does not read, write or clear the main survey.

## Ethnicity context correction (v6)

Design `matched-context-ethnicity-v6` holds race/ethnicity identical for both people whenever the pair is testing another preference. Accepted identities rotate across pairs: the supplied two-identity pool appears in three pairs each in the default height session. It no longer repeatedly pits Black/African-American against Asian in unrelated comparisons. If Race/Ethnicity is the explicitly tested category, the planned inside/outside examples remain. The export design identifier distinguishes the changed stimuli; other selection rules and schema 5 are unchanged.
