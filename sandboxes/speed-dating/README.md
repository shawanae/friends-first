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

Participants choose only A, only B, both, or neither. A brief follow-up requires one or two influential characteristics; Overall combination and Something else are available. Something else requires a short explanation. Changing the partner choice resets its reasons to avoid stale attribution. Back navigation retains other answers. There is no auto-advance.

## Planned comparison map

Design: `full-profile-six-pair-v3`.

- Four pairs explore the main preference. One person is outside that preference; the other is inside. All other background characteristics remain within the supplied pool, although particular in-pool values can differ.
- The first selected relationship quality is stronger outside the preference in two focus pairs and stronger inside it in two. The second selected quality favors the other partner, adding a real trade-off. Neither person is uniformly better on the two descriptions.
- Two boundary checks explore the first two other categories in the fixed order Height, Age, Education, Race/Ethnicity. Setup and results disclose the limited scope; the remaining category is not tested for an outside-preference choice.
- For a numeric main preference, two profiles are below and two above the range, balanced within both first-quality strength conditions and A/B side. Offsets are 1 and 3 inches/years. At hard limits (height 36–107 inches; age 20–100), unavailable directions fall back to valid values on the available side. Results disclose counts.
- Seed-based order is reproducible. The seed changes order, not the underlying six assignments. Changing the main preference explores a different comparison map.
- Race/ethnicity labels do not assign a behavior level. Six pairs cannot balance all particular identities, background combinations, and quality descriptions; do not interpret identity-level effects from this set.

## Reflection and provisional rules

Results provide counts and stated reasons for each tested category, not a percentage, grade, or validated consistency score. Both counts separately and does not mean equal preference. Neither remains valid. Missing/incomplete answers are excluded.

A main preference marked Flexible receives a tentative Worth revisiting reflection only after four completed opportunities, at least three only-inside choices, and at least three mentions of that category among reasons. Other classifications receive descriptive counts. These cutoffs are a transparent prototype rule for review, not an established algorithm or a statistical finding. One-off boundary checks cannot trigger the repeated-pattern statement.

Multiple features differ. Reasons are self-reports, not proof of causation. These hypothetical choices do not establish actual dating behavior. The JSON download contains the exact profiles, comparison plan, configuration, answers, reasons, design identifier, timestamps, and derived observations so future rules can be audited against the same session.
