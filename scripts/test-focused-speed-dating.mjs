import assert from 'node:assert/strict';
import {
  buildFocusedPilot,
  buildFocusedReflection,
  focusedPriorities,
} from '../public/mockups/speed-dating/focused.mjs';
import { qualityDescriptions } from '../public/mockups/speed-dating/profiles.mjs';
import { examples } from '../public/mockups/speed-dating/examples.mjs';

const qualities = Object.keys(qualityDescriptions);

for (const first of qualities)
  for (const second of qualities.filter((q) => q !== first)) {
    const pilot = buildFocusedPilot(
      examples.heightNicotine.preferences,
      'coverage',
      { [first]: 60, [second]: 40 },
      second,
    );

    assert.deepEqual(pilot.focus, [second, first]);
    assert.equal(pilot.comparisons.length, 8);
    assert.equal(new Set(pilot.comparisons.map((t) => t.id)).size, 8);

    for (const focal of pilot.focus) {
      const trials = pilot.comparisons.filter(
        (t) => t.phase === 'quality' && t.qualityPair.includes(focal),
      );

      assert.equal(trials.length, 2);
      assert.equal(
        new Set(trials.map((t) => t.qualityPair.find((q) => q !== focal))).size,
        2,
      );
      assert.equal(
        trials.filter((t) =>
          t.A.behaviors.some(
            (b) => b.quality === focal && b.strength === 'strong',
          ),
        ).length,
        1,
      );
    }

    const boundaries = pilot.comparisons.filter((t) => t.category);
    assert.equal(boundaries.length, 4);

    for (const category of new Set(boundaries.map((t) => t.category))) {
      const trials = boundaries.filter((t) => t.category === category);
      assert.equal(trials.length, 2);
      assert.equal(new Set(trials.map((t) => t.outside)).size, 2);
    }

    for (const t of boundaries) {
      assert.deepEqual(t.partners, ['A', 'B']);
      const other = t.outside === 'A' ? 'B' : 'A';
      const focal = t.qualityPair[0];
      assert.equal(
        t[t.outside].behaviors.find((b) => b.quality === focal).strength,
        'strong',
      );
      assert.equal(
        t[other].behaviors.find((b) => b.quality === focal).strength,
        'moderate',
      );
      assert.equal(t.control, undefined);
    }
  }

assert.deepEqual(
  focusedPriorities({ Kindness: 50, Reliability: 50 }, 'Attraction'),
  ['Attraction', 'Kindness'],
);

const noBoundaries = buildFocusedPilot(
  examples.noBoundaries.preferences,
  'none',
  {},
  '',
);

assert.equal(noBoundaries.comparisons.filter((t) => t.category).length, 0);

assert.equal(
  noBoundaries.comparisons.filter((t) => t.phase === 'additional-quality')
    .length,
  4,
);

assert.equal(
  noBoundaries.coverage.some((r) => r.tested),
  false,
);

const pilot = buildFocusedPilot(
  examples.heightNicotine.preferences,
  'reflection',
  { Kindness: 60, Reliability: 40 },
  'Reliability',
);

const answers = Object.fromEntries(
  pilot.comparisons.map((t, i) => [
    i,
    {
      considered: ['A'],
      preference: i % 2 ? 'Neither' : 'A',
      reasons: { B: ['Overall Combination'] },
    },
  ]),
);

const reflection = buildFocusedReflection(answers, pilot);

assert.equal(reflection.answered, 8);

assert.equal(reflection.highlights.length, 2);

assert.ok(
  reflection.highlights.every((r) => r.text.includes('You considered')),
);

assert.equal(
  reflection.reasons.find((r) => r.title === 'Overall Combination').text,
  'You selected this for 8 Partners you did not consider.',
);

const passed = buildFocusedReflection(
  Object.fromEntries(
    pilot.comparisons.map((t, i) => [i, { considered: [], preference: null }]),
  ),
  pilot,
);

assert.ok(passed.highlights.every((r) => r.text.includes('neither Partner')));

assert.ok(passed.boundaries.every((r) => !r.title.includes('preference held')));

console.log(
  'PASS: all 56 priority pairings, balanced positions, meaningful boundary trade-offs, no-boundary fallback, single-considered reflection and separate reported reasons.',
);
