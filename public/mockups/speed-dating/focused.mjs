import { buildPilot, qualityDescriptions } from './profiles.mjs';
import { buildReflection } from './reflection.mjs';
import { meetingPeople } from './flow.mjs';

export function focusedPriorities(points = {}, essential = '') {
  const qualities = Object.keys(qualityDescriptions);

  const ranked = qualities
    .filter((q) => Number.isFinite(points[q]) && points[q] > 0)
    .sort(
      (a, b) =>
        points[b] - points[a] || qualities.indexOf(a) - qualities.indexOf(b),
    );

  return [
    ...new Set([
      ...(qualities.includes(essential) ? [essential] : []),
      ...ranked,
      ...qualities,
    ]),
  ].slice(0, 2);
}

export function buildFocusedPilot(preferences, seed, points, essential) {
  const original = buildPilot(preferences, seed);
  const focus = focusedPriorities(points, essential);
  const chosen = [];

  for (const quality of focus) {
    const candidates = original.comparisons.filter(
      (t) =>
        t.phase === 'quality' &&
        t.qualityPair.includes(quality) &&
        !t.qualityPair.includes(focus.find((q) => q !== quality)),
    );

    chosen.push(...candidates.slice(0, 2));
  }

  // Interleave the two priorities, retaining different wording and opponents.
  const qualityTrials = [chosen[0], chosen[2], chosen[1], chosen[3]].map(
    (t, i) => {
      const quality = focus[i % 2];
      const desiredSide = i < 2 ? 'A' : 'B';

      return t[desiredSide].behaviors.some(
        (b) => b.quality === quality && b.strength === 'strong',
      )
        ? { ...t }
        : { ...t, A: t.B, B: t.A };
    },
  );

  const boundaryTrials = original.comparisons.slice(12).map((trial, index) => {
    if (!trial.category) return { ...trial, phase: 'additional-quality' };
    const focal = focus[index % focus.length];

    const opponent =
      trial.qualityPair.find((q) => !focus.includes(q)) ??
      Object.keys(qualityDescriptions).find((q) => !focus.includes(q));

    const outside = trial[trial.outside];

    const inside =
      trial[
        trial.partners.find(
          (side) => side !== trial.outside && side !== trial.control,
        )
      ];

    const outsideSide = ['A', 'B', 'B', 'A'][index];

    const profile = (source, stronger) => {
      const behaviors = [focal, opponent].map((quality, i) => {
        const strength = (i === 0) === stronger ? 'strong' : 'moderate';

        return {
          quality,
          strength,
          text: qualityDescriptions[quality][strength][index % 3],
        };
      });

      return {
        ...source,
        qualities: [focal, opponent],
        behaviors,
        traits: behaviors.map((b) => b.text),
      };
    };

    // A genuine trade-off: the stronger focal quality is outside the preference.
    // No matching duplicate makes crossing the preference unnecessary.
    const result = {
      ...trial,
      qualityPair: [focal, opponent],
      partners: ['A', 'B'],
      outside: outsideSide,
    };

    result[outsideSide] = profile(outside, true);
    result[outsideSide === 'A' ? 'B' : 'A'] = profile(inside, false);
    delete result.C;
    delete result.control;

    return result;
  });

  const comparisons = [...qualityTrials, ...boundaryTrials].map((t, i) => ({
    ...t,
    id: `focused-${i + 1}`,
  }));

  return {
    ...original,
    comparisons,
    focus,
    reviewNotes: comparisons.flatMap((t) =>
      (t.reviewNotes ?? []).map((text) => ({ comparison: t.id, text })),
    ),
  };
}

export function buildFocusedReflection(answers, pilot) {
  const base = buildReflection(answers, pilot);

  const highlights = pilot.focus.flatMap((quality) => {
    const trials = pilot.comparisons
      .map((t, i) => ({ t, a: answers[i] }))
      .filter(
        ({ t, a }) =>
          t.phase === 'quality' &&
          t.qualityPair.includes(quality) &&
          Array.isArray(a?.considered),
      );

    if (!trials.length) return [];

    const counts = (stage) => {
      const tally = { stronger: 0, other: 0, both: 0, neither: 0 };

      for (const { t, a } of trials) {
        const selected = stage === 'consider' ? a.considered : meetingPeople(a);

        if (selected === null || (stage === 'meet' && !a.considered.length))
          continue;

        const strong = t.partners.find((side) =>
          t[side].behaviors.some(
            (b) => b.quality === quality && b.strength === 'strong',
          ),
        );

        tally[
          selected.length === 0
            ? 'neither'
            : selected.length === 2
              ? 'both'
              : selected.includes(strong)
                ? 'stronger'
                : 'other'
        ]++;
      }

      return Object.entries(tally)
        .filter(([, n]) => n)
        .map(
          ([key, n]) =>
            `${key === 'stronger' ? `only the Partner described as showing more ${quality.toLowerCase()}` : key === 'other' ? 'only the other Partner' : key === 'both' ? 'both Partners' : 'neither Partner'} in ${n} ${n === 1 ? 'comparison' : 'comparisons'}`,
        )
        .join('; ');
    };

    const considered = counts('consider');
    const meetings = counts('meet');

    return [
      {
        title: `${quality} in your choices`,
        text: `You considered ${considered}.${meetings ? ` When asked about meeting, you chose ${meetings}.` : ''}`,
      },
    ];
  });

  const reasonCounts = new Map();

  for (const [index, trial] of pilot.comparisons.entries()) {
    const answer = answers[index];

    if (!Array.isArray(answer?.considered)) continue;

    for (const side of trial.partners.filter(
      (s) => !answer.considered.includes(s),
    ))
      for (const reason of new Set(answer.reasons?.[side] ?? []))
        reasonCounts.set(reason, (reasonCounts.get(reason) ?? 0) + 1);
  }

  const reasons = [...reasonCounts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([title, n]) => ({
      title,
      text: `You selected this for ${n} ${n === 1 ? 'Partner' : 'Partners'} you did not consider.`,
    }));

  return { ...base, highlights, reasons, question: null };
}
