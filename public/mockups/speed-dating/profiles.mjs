import { reconcileAgeEducation } from './plausibility.mjs';
import {
  selectBoundaries,
  exampleField,
  preferenceStatus,
} from './boundaries.mjs';
import { examples } from './examples.mjs';

// Fictional design examples. Strength labels are authoring metadata, never participant scores.
export const qualityDescriptions = {
  Kindness: {
    strong: [
      'Notices small things that matter to you and acts thoughtfully.',
      'Shows care through small, thoughtful actions without needing to be asked.',
    ],
    moderate: [
      'Is considerate when you ask for support, but rarely anticipates what would help.',
      'Treats you with care, but small thoughtful gestures are less frequent.',
    ],
  },
  Reliability: {
    strong: [
      'Follows through on commitments, even when time is limited.',
      'Keeps the arrangements you make together, including during busy weeks.',
    ],
    moderate: [
      'Usually keeps plans, but sometimes needs a reminder to confirm arrangements.',
      'Generally follows through, with occasional last-minute changes.',
    ],
  },
  Communication: {
    strong: [
      'Explains what they need clearly and checks that they understand your perspective.',
      'Explains their point of view clearly and asks questions to understand yours.',
    ],
    moderate: [
      'Shares their point of view, but sometimes leaves you guessing what they need.',
      'Can explain their own needs, but does not always check that they understood yours.',
    ],
  },
  'Emotional Maturity': {
    strong: [
      'When disappointed, manages their reaction without blaming others.',
      'When frustrated, takes time to settle and owns their reaction.',
    ],
    moderate: [
      'Usually stays even-tempered, but sometimes blames others when disappointed.',
      'Usually handles frustration calmly, but can struggle to take responsibility for an outburst.',
    ],
  },
  'Shared Values': {
    strong: [
      'Their core beliefs and priorities closely align with yours.',
      'You share the priorities that guide important life decisions.',
    ],
    moderate: [
      'You share some priorities, but differ on several important life choices.',
      'Some core beliefs align, while other important priorities differ.',
    ],
  },
  Attraction: {
    strong: [
      'Based on their profile photos, you find them very physically attractive.',
      'Their profile photos strongly appeal to you physically.',
    ],
    moderate: [
      'Based on their profile photos, you find them somewhat physically attractive.',
      'Their profile photos appeal to you somewhat physically.',
    ],
  },
  Ambition: {
    strong: [
      'Pursues meaningful goals with sustained effort and a clear sense of direction.',
      'Has meaningful long-term goals and consistently works toward them.',
    ],
    moderate: [
      'Has goals, but takes a relaxed approach to pursuing them.',
      'Enjoys making plans for the future, but progress toward goals is less consistent.',
    ],
  },
  Growth: {
    strong: [
      'Actively reflects on experiences and puts what they learn into practice.',
      'Seeks opportunities to learn and is willing to change their approach.',
    ],
    moderate: [
      'Is open to learning, but usually stays with familiar approaches.',
      'Will consider new perspectives, but rarely seeks opportunities to develop further.',
    ],
  },
};

const thirdDescriptions = {
  Kindness: [
    'Pays attention to what would make your day easier and acts on it.',
    'Is caring when a need is obvious, but small considerate gestures are occasional.',
  ],
  Reliability: [
    'Makes realistic commitments and reliably keeps them.',
    'Usually follows through, though some arrangements need checking.',
  ],
  Communication: [
    'States what they mean clearly and checks their understanding of you.',
    'Shares their thoughts, but sometimes assumes you understand without checking.',
  ],
  'Emotional Maturity': [
    'Handles disappointment without making someone else responsible for their feelings.',
    'Usually settles after disappointment, but sometimes takes their frustration out on others.',
  ],
  'Shared Values': [
    'Your beliefs align on the decisions that matter most to you.',
    'Some important beliefs align, but several life priorities differ.',
  ],
  Attraction: [
    'You find their appearance in profile photos very physically attractive.',
    'You find their appearance in profile photos somewhat physically attractive.',
  ],
  Ambition: [
    'Works steadily toward goals that give their life purpose and direction.',
    'Has meaningful interests, but pursues longer-term goals at an unhurried pace.',
  ],
  Growth: [
    'Welcomes feedback and makes changes based on what they learn.',
    'Will consider feedback, but often returns to familiar ways of doing things.',
  ],
};

for (const [q, [strong, moderate]] of Object.entries(thirdDescriptions)) {
  qualityDescriptions[q].strong.push(strong);
  qualityDescriptions[q].moderate.push(moderate);
}

const baselinePairs = [
  ['Kindness', 'Reliability'],
  ['Communication', 'Emotional Maturity'],
  ['Shared Values', 'Attraction'],
  ['Ambition', 'Growth'],
  ['Emotional Maturity', 'Growth'],
  ['Reliability', 'Shared Values'],
  ['Kindness', 'Communication'],
  ['Attraction', 'Ambition'],
  ['Kindness', 'Emotional Maturity'],
  ['Reliability', 'Attraction'],
  ['Communication', 'Ambition'],
  ['Shared Values', 'Growth'],
];

const boundaryPairs = [
  ['Kindness', 'Growth'],
  ['Reliability', 'Ambition'],
  ['Communication', 'Attraction'],
  ['Emotional Maturity', 'Shared Values'],
];

const firstStrongA = [
  true,
  false,
  true,
  true,
  false,
  true,
  false,
  true,
  true,
  false,
  true,
  false,
];

firstStrongA.push(false, true, false, true);

export function buildPilot(preferences, seed = 'pilot') {
  const boundaryPlan = selectBoundaries(preferences, seed);
  const pairs = [...baselinePairs, ...boundaryPairs];

  const usable = preferences.filter(
    (p) =>
      !p.unrestricted &&
      (p.range
        ? Number.isInteger(p.range.min) &&
          Number.isInteger(p.range.max) &&
          !preferenceStatus(p).includes('invalid')
        : p.inside?.length),
  );

  const trials = pairs.map((pair, index) => {
    const ordinal = index - baselinePairs.length;

    const boundary =
      ordinal >= 0 && boundaryPlan.selected.length
        ? boundaryPlan.selected[ordinal % boundaryPlan.selected.length]
        : null;

    const repetition = boundary
      ? Math.floor(ordinal / boundaryPlan.selected.length)
      : 0;

    const outside = boundary ? ['A', 'B', 'B', 'A'][ordinal] : null;

    const t = {
      id: `comparison-${index + 1}`,
      category: boundary?.category ?? null,
      phase: ordinal >= 0 ? 'boundary' : 'quality',
      qualityPair: pair,
    };

    if (outside) t.outside = outside;

    if (boundary) {
      t.preference = boundary;
      t.selection = boundaryPlan.coverage.find(
        (r) => r.category === boundary.category,
      ).selection;
    }

    const allBySide = Object.fromEntries(
      ['A', 'B'].map((side) => [
        side,
        usable.map((p) =>
          exampleField(
            p,
            boundary && p.category === boundary.category ? repetition : index,
            Boolean(
              boundary && side === outside && p.category === boundary.category,
            ),
          ),
        ),
      ]),
    );

    t.reviewNotes = reconcileAgeEducation(
      allBySide,
      preferences,
      index,
      t.category,
    );

    for (const side of ['A', 'B']) {
      const allFields = allBySide[side];

      const testedField = allFields.find(
        (f) => f.category === boundary?.category,
      );

      if (side === outside) {
        t.direction = testedField.direction;
        t.outsideText = testedField.text;
        t.band = testedField.band;
      }

      // Keep all other recorded requirements met; display only a few for readability.
      const fields = [
        ...(boundary
          ? [allFields.find((f) => f.category === boundary.category)]
          : []),
        ...allFields
          .filter((f) => f.category !== boundary?.category)
          .slice(0, boundary ? 3 : 4),
      ];

      const behaviors = pair.map((quality, k) => {
        const strength =
          ((side === 'A') === firstStrongA[index]) === (k === 0)
            ? 'strong'
            : 'moderate';

        const variant =
          pairs.slice(0, index).filter((previous) => previous.includes(quality))
            .length % qualityDescriptions[quality][strength].length;

        return {
          quality,
          strength,
          text: qualityDescriptions[quality][strength][variant],
        };
      });

      t[side] = {
        fields,
        qualities: [...pair],
        behaviors,
        traits: behaviors.map((b) => b.text),
      };
    }

    t.partners = ['A', 'B'];
    if (boundary) {
      // Two preference-matching profiles and a matched quality control for the
      // outside profile. Only its focal boundary differs from that control.
      const matching = t[outside === 'A' ? 'B' : 'A'];
      const outsideProfile = t[outside];
      const control = {
        ...outsideProfile,
        fields: matching.fields.map((f) => ({ ...f })),
      };
      const rotation =
        (Array.from(seed).reduce((n, c) => n + c.charCodeAt(0), 0) + ordinal) %
        3;
      const slots = ['A', 'B', 'C'];
      const profiles = [matching, outsideProfile, control];
      profiles.forEach((profile, i) => {
        t[slots[(i + rotation) % 3]] = profile;
      });
      t.outside = slots[(1 + rotation) % 3];
      t.control = slots[(2 + rotation) % 3];
      t.partners = slots;
    }
    return t;
  });

  return {
    comparisons: trials,
    coverage: boundaryPlan.coverage,
    selected: boundaryPlan.selected,
    seed,
    reviewNotes: trials.flatMap((t) =>
      t.reviewNotes.map((text) => ({ comparison: t.id, text })),
    ),
  };
}

export const comparisons = buildPilot(
  examples.heightNicotine.preferences,
).comparisons;
