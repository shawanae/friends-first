export const qualities = {
  Kindness: {
    moderate: 'Shows care and consideration in everyday interactions.',
    strong:
      'Consistently notices your needs and responds with care, including when it is inconvenient.',
  },
  Reliability: {
    moderate: 'Usually follows through on plans and commitments.',
    strong:
      'Consistently follows through on plans and commitments, even when available time is limited.',
  },
  Communication: {
    moderate: 'Expresses needs and listens during ordinary conversations.',
    strong:
      'Consistently expresses needs clearly, listens carefully, and works through difficult conversations.',
  },
  'Emotional Maturity': {
    moderate: 'Usually takes responsibility for emotions and disagreements.',
    strong:
      'Consistently takes responsibility for emotions and handles disagreement thoughtfully, including under stress.',
  },
  'Shared Values': {
    moderate:
      'Shares some beliefs and priorities that shape your life choices.',
    strong:
      'Closely shares the beliefs and priorities that shape your most important life choices.',
  },
  Attraction: {
    moderate: 'You feel a moderate physical and romantic attraction.',
    strong: 'You feel a strong physical and romantic attraction.',
  },
  Ambition: {
    moderate: 'Has meaningful goals and makes steady progress toward them.',
    strong:
      'Has a clear sense of purpose and consistently invests substantial effort in meaningful goals.',
  },
  Growth: {
    moderate: 'Is open to learning and reflecting on new experiences.',
    strong:
      'Actively seeks learning and self-reflection and consistently applies what they learn.',
  },
};

// Equivalent wording varies the everyday setting without changing the assigned level.
const descriptions = {
  Kindness: {
    moderate: [
      'Shows consideration when you spend time together.',
      'Responds kindly when you share a concern.',
    ],
    strong: [
      'Notices small things that matter to you and acts thoughtfully, even when it takes extra effort.',
      'Consistently responds to your needs with thoughtful actions, including on difficult days.',
    ],
  },
  Reliability: {
    moderate: [
      'Usually keeps the arrangements you make together.',
      'Generally does what they say they will do.',
    ],
    strong: [
      'Follows through on commitments even during busy weeks and lets you know promptly if plans must change.',
      'Makes dependable arrangements and keeps them, even when their available time is limited.',
    ],
  },
  Communication: {
    moderate: [
      'Usually shares what they need and hears your perspective.',
      'Talks openly about everyday plans and preferences.',
    ],
    strong: [
      'Addresses difficult subjects directly and listens carefully when your views differ.',
      'Explains their needs clearly and stays engaged in resolving misunderstandings, even under stress.',
    ],
  },
  'Emotional Maturity': {
    moderate: [
      'Usually recognizes their part when a disagreement occurs.',
      'Generally reflects on their reactions after a difficult moment.',
    ],
    strong: [
      'Acknowledges their part in conflict and responds thoughtfully rather than taking frustration out on you.',
      'Handles emotionally difficult moments with care and consistently takes responsibility for their reactions.',
    ],
  },
  'Shared Values': {
    moderate: [
      'Some of your guiding beliefs and priorities overlap.',
      'You agree on several values that influence everyday decisions.',
    ],
    strong: [
      'Your guiding values closely align when you discuss important life decisions.',
      'The priorities behind your most consequential choices closely match.',
    ],
  },
  Attraction: {
    moderate: [
      'Spending time together brings a moderate sense of physical and romantic chemistry.',
      'You feel some physical and romantic pull toward them.',
    ],
    strong: [
      'You feel a powerful physical and romantic pull when you spend time together.',
      'There is strong physical and romantic chemistry between you.',
    ],
  },
  Ambition: {
    moderate: [
      'Works steadily toward goals that matter to them.',
      'Makes regular progress on meaningful personal plans.',
    ],
    strong: [
      'Shows a clear sense of direction and devotes sustained effort to demanding, meaningful goals.',
      'Consistently turns a strong sense of purpose into focused work toward ambitious goals.',
    ],
  },
  Growth: {
    moderate: [
      'Is willing to reflect when a new experience offers something to learn.',
      'Takes an interest in learning and considering fresh perspectives.',
    ],
    strong: [
      'Regularly seeks perspectives that challenge them and puts new insights into practice.',
      'Makes deliberate space for learning and self-reflection and changes their approach based on what they learn.',
    ],
  },
};
function description(quality, strength, index) {
  return [qualities[quality][strength], ...descriptions[quality][strength]][
    index % 3
  ];
}

export const DESIGN_VERSION = 'matched-context-ethnicity-v6';
export const classifications = ['Firm', 'Strong', 'Flexible'];
export const categories = ['Height', 'Age', 'Education', 'Race/Ethnicity'];
export const responses = ['A', 'B', 'Both', 'Neither'];
export const defaultConfig = () => ({
  seed: 'sandbox-1',
  target: 'Height',
  priorities: [],
  pool: {
    Height: { min: 69, max: 76, classification: 'Flexible' },
    Age: { min: 27, max: 31, classification: 'Firm' },
    Education: {
      inside: ['Bachelor’s Degree', 'Master’s Degree', 'Professional Degree'],
      outside: ['Associate’s Degree', 'High School Diploma/GED'],
      classification: 'Firm',
    },
    'Race/Ethnicity': {
      inside: ['Black/African-American', 'Asian'],
      outside: ['White', 'Hispanic/Latino'],
      classification: 'Flexible',
    },
  },
});
export const feetAndInches = (n) => `${Math.floor(n / 12)}′${n % 12}″`;
export function poolText(key, p) {
  return key === 'Height'
    ? `${feetAndInches(p.min)}–${feetAndInches(p.max)}`
    : key === 'Age'
      ? `${p.min}–${p.max} years`
      : p.inside.join(', ');
}
export function validateConfig(c) {
  const errors = [];
  if (!categories.includes(c.target))
    errors.push('Choose the main preference to explore.');
  if (!c.seed?.trim())
    errors.push(
      'Enter a session seed (an identifier that fixes the profile order).',
    );
  if (
    !Array.isArray(c.priorities) ||
    c.priorities.length < 2 ||
    c.priorities.length > 8 ||
    new Set(c.priorities).size !== c.priorities.length ||
    c.priorities.some((q) => !qualities[q])
  )
    errors.push('Choose two different qualities you previously prioritized.');
  for (const key of categories) {
    const p = c.pool?.[key];
    if (!p || !classifications.includes(p.classification)) {
      errors.push(`Complete ${key} and its classification.`);
      continue;
    }
    if (key === 'Height' || key === 'Age') {
      const lo = key === 'Height' ? 36 : 20,
        hi = key === 'Height' ? 107 : 100;
      if (
        !Number.isInteger(p.min) ||
        !Number.isInteger(p.max) ||
        p.min < lo ||
        p.max > hi ||
        p.min > p.max ||
        (p.min === lo && p.max === hi)
      )
        errors.push(
          `Enter a valid ${key.toLowerCase()} range with room for an outside example.`,
        );
    } else if (
      !p.inside?.length ||
      !p.outside?.length ||
      p.inside.some((x) =>
        p.outside.map((v) => v.toLowerCase()).includes(x.toLowerCase()),
      )
    )
      errors.push(`Provide distinct inside and outside examples for ${key}.`);
  }
  return errors;
}
function randomFor(seed) {
  let s = 0;
  for (const x of seed) s = (Math.imul(s, 31) + x.charCodeAt(0)) | 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function value(key, p, index, outside = false) {
  if (key === 'Height' || key === 'Age') {
    const lo = key === 'Height' ? 36 : 20,
      hi = key === 'Height' ? 107 : 100;
    let n;
    if (outside) {
      const direction = index % 2 === 0 ? -1 : 1;
      const distance = index < 2 ? 1 : 3;
      n = direction < 0 ? p.min - distance : p.max + distance;
      if (n < lo || n > hi)
        n =
          direction < 0
            ? Math.min(hi, p.max + distance)
            : Math.max(lo, p.min - distance);
    } else n = [p.min, Math.round((p.min + p.max) / 2), p.max][index % 3];
    return {
      raw: n,
      text: key === 'Height' ? feetAndInches(n) : `${n} years`,
      inside: !outside,
      direction: outside ? (n < p.min ? 'below' : 'above') : null,
    };
  }
  const list = outside ? p.outside : p.inside;
  return {
    raw: list[index % list.length],
    text: list[index % list.length],
    inside: !outside,
  };
}
export function generateTrials(c) {
  const errors = validateConfig(c);
  if (c.selectionMode === 'answers') {
    const selected = selectQualityPlan(c.earlierAnswers, c.seed);
    errors.push(...selected.errors);
    if (
      !selected.errors.length &&
      JSON.stringify(selected) !== JSON.stringify(c.qualityPlan)
    )
      errors.push(
        'Recalculate qualities from the earlier answers before starting.',
      );
  }
  if (errors.length) throw Error(errors.join(' '));
  const rand = randomFor(c.seed),
    others = categories.filter((k) => k !== c.target);
  const checks = others.slice(0, 2);
  const plans = [0, 1, 2, 3]
    .map((i) => ({ category: c.target, offset: i, focus: true }))
    .concat(
      checks.map((category, i) => ({ category, offset: i, focus: false })),
    );
  const trials = plans.map((plan, i) => {
    // Cross shorter/taller with A/B position and quality strength, rather than coupling direction to either.
    const outsideSide = [0, 3, 4].includes(i) ? 'A' : 'B';
    const outsideStronger = [0, 1, 4].includes(i);
    const qualityPair = c.qualityPlan
      ? plan.focus
        ? c.qualityPlan.focusPair
        : c.qualityPlan.boundaryPair
      : c.priorities;
    const people = {};
    for (const side of ['A', 'B']) {
      const outside = side === outsideSide;
      const fields = {};
      for (const key of categories)
        fields[key] = value(
          key,
          c.pool[key],
          key === plan.category
            ? plan.offset
            : key === 'Race/Ethnicity'
              ? i
              : i + (side === 'B' ? 1 : 0),
          outside && key === plan.category,
        );
      const high = outside === outsideStronger;
      people[side] = {
        fields,
        behaviors: qualityPair.map((q, j) => ({
          quality: q,
          strength: (j === 0 ? high : !high) ? 'strong' : 'moderate',
          text: description(
            q,
            (j === 0 ? high : !high) ? 'strong' : 'moderate',
            i + (side === 'B' ? 1 : 0),
          ),
        })),
      };
    }
    return {
      id: `comparison-${i + 1}`,
      plan: { ...plan, outsideSide, outsideStronger, qualityPair },
      ...people,
    };
  });
  for (let i = trials.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [trials[i], trials[j]] = [trials[j], trials[i]];
  }
  return trials;
}
function validReasons(r, c, maximum) {
  return (
    Array.isArray(r?.reasons) &&
    r.reasons.length >= 1 &&
    r.reasons.length <= maximum &&
    new Set(r.reasons).size === r.reasons.length &&
    r.reasons.every((x) =>
      [
        ...categories,
        ...c.priorities,
        'Overall combination',
        'Something else',
      ].includes(x),
    ) &&
    (!r.reasons.includes('Something else') || !!r.note?.trim())
  );
}
export function validAnswer(a, c) {
  return (
    responses.includes(a?.choice) &&
    (a.choice === 'Neither'
      ? ['A', 'B'].every((side) =>
          validReasons(a.partners?.[side], c, Infinity),
        )
      : validReasons(a, c, 2))
  );
}
export function answerReasons(a) {
  return a.choice === 'Neither'
    ? [
        ...new Set(
          ['A', 'B'].flatMap((side) => a.partners?.[side]?.reasons ?? []),
        ),
      ]
    : a.reasons;
}
export function summarize(c, trials, answers) {
  return categories.map((category) => {
    const row = {
      category,
      classification: c.pool[category].classification,
      preference: poolText(category, c.pool[category]),
      opportunities: 0,
      onlyInside: 0,
      onlyOutside: 0,
      both: 0,
      neither: 0,
      reasonMentions: 0,
      competingOpportunities: 0,
      insideDespiteQuality: 0,
      below: 0,
      above: 0,
    };
    for (const t of trials) {
      if (t.plan.category !== category || !validAnswer(answers[t.id], c))
        continue;
      const a = answers[t.id];
      row.opportunities++;
      if (t[t.plan.outsideSide].fields[category].direction)
        row[t[t.plan.outsideSide].fields[category].direction]++;
      const inside = t.plan.outsideSide === 'A' ? 'B' : 'A';
      if (a.choice === 'Both') row.both++;
      else if (a.choice === 'Neither') row.neither++;
      else if (a.choice === inside) row.onlyInside++;
      else row.onlyOutside++;
      if (answerReasons(a).includes(category)) row.reasonMentions++;
      if (t.plan.outsideStronger) {
        row.competingOpportunities++;
        if (a.choice === inside) row.insideDespiteQuality++;
      }
    }
    row.pattern =
      row.opportunities >= 4 &&
      row.classification === 'Flexible' &&
      row.onlyInside >= 3 &&
      row.reasonMentions >= 3
        ? 'worth-revisiting'
        : 'descriptive-only';
    return row;
  });
}

// These are selection rules for experimental profiles, not an alignment score.
export function selectQualityPlan(input, seed) {
  const names = Object.keys(qualities);
  const points = input?.points;
  const rounds = [input?.keep5, input?.keep3, input?.keep1];
  const errors = [];
  if (
    !points ||
    Object.keys(points).length !== names.length ||
    names.some(
      (q) => !Number.isInteger(points[q]) || points[q] < 0 || points[q] > 100,
    ) ||
    Object.values(points).reduce((a, b) => a + b, 0) !== 100
  )
    errors.push(
      'Enter a complete allocation of 100 whole-number points across the eight qualities.',
    );
  for (const [i, count] of [5, 3, 1].entries()) {
    const round = rounds[i];
    if (
      !Array.isArray(round) ||
      round.length !== count ||
      new Set(round).size !== count ||
      round.some((q) => !names.includes(q)) ||
      (i > 0 && round.some((q) => !rounds[i - 1]?.includes(q)))
    )
      errors.push(
        `Enter ${count} distinct ${i === 0 ? 'Round 1' : i === 1 ? 'Round 2' : 'final-round'} qualities${i ? ' from the previous round' : ''}.`,
      );
  }
  if (errors.length) return { errors };
  // Include everyone tied at the second-place cutoff; do not rank tied qualities.
  const cutoff = Object.values(points).sort((a, b) => b - a)[1];
  const allocationTop = names.filter(
    (q) => points[q] > 0 && points[q] >= cutoff,
  );
  const shared = allocationTop.filter((q) => input.keep3.includes(q));
  const differences = [
    ...new Set([
      ...allocationTop.filter((q) => !input.keep3.includes(q)),
      ...input.keep3.filter((q) => !allocationTop.includes(q)),
    ]),
  ];
  const random = randomFor(`${seed}:qualities`);
  const sample = (xs) => {
    const copy = [...xs];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const notes = [];
  let focusPair;
  if (shared.length >= 2) {
    focusPair = shared.includes(input.keep1[0])
      ? [input.keep1[0], sample(shared.filter((q) => q !== input.keep1[0]))[0]]
      : sample(shared).slice(0, 2);
    notes.push(
      'The four main comparisons use two qualities supported by both exercises. When the final retained quality is among them, it is included.',
    );
  } else if (shared.length === 1) {
    focusPair = [shared[0], sample(differences)[0]];
    notes.push(
      'Only one quality was supported by both exercises. The main comparisons also explore a difference between them.',
    );
  } else {
    focusPair = [
      sample(allocationTop)[0],
      sample(input.keep3.filter((q) => !allocationTop.includes(q)))[0],
    ];
    notes.push(
      'The exercises did not share a leading quality. The main comparisons explore one from each exercise; neither answer is treated as more correct.',
    );
  }
  const distinctDifferences = sample(differences);
  const boundaryPair =
    distinctDifferences.length >= 2
      ? distinctDifferences.slice(0, 2)
      : distinctDifferences.length === 1
        ? [
            distinctDifferences[0],
            focusPair.find((q) => q !== distinctDifferences[0]),
          ]
        : [...focusPair];
  notes.push(
    differences.length
      ? 'The two additional comparisons explore qualities that differed between the exercises.'
      : 'The exercises did not differ at this cutoff. The two additional comparisons keep the same qualities.',
  );
  if (allocationTop.length > 2 || shared.length > 2)
    notes.push(
      'Tied qualities remain tied. This session samples two without declaring them more important; the seed makes that sample reproducible.',
    );
  return {
    errors: [],
    source: 'earlier-answers',
    allocationTop,
    cutoff,
    shared,
    differences,
    finalChoice: input.keep1[0],
    focusPair,
    boundaryPair,
    notes,
    input: structuredClone(input),
  };
}
