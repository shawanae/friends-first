import {
  answerList,
  answerPoints,
  answerText,
  type Answers,
} from '@/lib/friends-first-answers';
import { partnerTraits } from '@/lib/friends-first-options';

export const ALIGNMENT_QUESTION_VERSION = 'partner-priorities-essentials-v1';
export const ALIGNMENT_ALGORITHM_VERSION = 'priority-sequence-v1';
export const ALIGNMENT_TOLERANCE = 5;
export const alignmentTitle = 'How Your Priorities Compare';

export const alignmentSubtitle =
  'Comparing your point allocations with your essential choices.';

export const alignmentScope =
  'Alignment between stated priorities and essential choices';

export const alignmentExplanation =
  'This percentage reflects how closely the qualities you gave more points to matched those you kept longer. Small point differences are treated as similar priorities.';

export const alignmentContext =
  'Different choices can reflect what matters to you under different constraints. This experimental result covers these two exercises only.';

export const alignmentMethod =
  'Each pair of qualities is compared once when one is kept longer than the other. Point differences of five or fewer are treated as similar priorities. For larger differences, the calculation starts at 100 and subtracts the reversed gaps beyond the five-point allowance as a percentage of all compared point gaps. Qualities released in the same round are not ranked against each other.';

export function calculatePriorityAlignment(answers: Answers) {
  const points = answerPoints(answers.partnerPoints);
  const five = answerList(answers.keep5);
  const three = answerList(answers.keep3);
  const one = answerText(answers.keep1);

  const validList = (list: string[], count: number) =>
    list.length === count &&
    new Set(list).size === count &&
    list.every((trait) => partnerTraits.includes(trait));

  const validPoints = Object.entries(points).every(
    ([trait, value]) =>
      partnerTraits.includes(trait) &&
      Number.isFinite(value) &&
      value >= 0 &&
      value <= 100 &&
      Number.isInteger(value),
  );

  const total = partnerTraits.reduce(
    (sum, trait) => sum + (points[trait] ?? 0),
    0,
  );

  const questionVersion = answerText(answers.alignmentQuestionVersion);

  const ready =
    validPoints &&
    total === 100 &&
    validList(five, 5) &&
    validList(three, 3) &&
    three.every((trait) => five.includes(trait)) &&
    three.includes(one);

  const rows = partnerTraits.map((trait) => ({
    trait,
    points: points[trait] ?? 0,
    depth:
      trait === one
        ? 3
        : three.includes(trait)
          ? 2
          : five.includes(trait)
            ? 1
            : 0,
  }));

  const comparisons: Array<{
    kept: string;
    released: string;
    gap: number;
    aligned: boolean;
  }> = [];

  if (ready && questionVersion === ALIGNMENT_QUESTION_VERSION) {
    for (let first = 0; first < rows.length; first++) {
      for (let second = first + 1; second < rows.length; second++) {
        const a = rows[first];
        const b = rows[second];

        if (a.depth === b.depth) continue;
        const kept = a.depth > b.depth ? a : b;
        const released = a.depth > b.depth ? b : a;

        const gap = Math.abs(kept.points - released.points);

        if (gap <= ALIGNMENT_TOLERANCE) continue;
        comparisons.push({
          kept: kept.trait,
          released: released.trait,
          gap,
          aligned: kept.points > released.points,
        });
      }
    }
  }

  const weight = comparisons.reduce((sum, item) => sum + item.gap, 0);

  const reversedWeight = comparisons.reduce(
    (sum, item) => sum + (item.aligned ? 0 : item.gap - ALIGNMENT_TOLERANCE),
    0,
  );

  const status = !ready
    ? 'incomplete'
    : questionVersion !== ALIGNMENT_QUESTION_VERSION
      ? 'unsupported-version'
      : weight === 0
        ? 'similar-priorities'
        : 'scored';

  return {
    status,
    score:
      status === 'scored'
        ? Math.round(100 * (1 - reversedWeight / weight))
        : null,
    rows,
    comparisons,
    questionVersion,
    algorithmVersion: ALIGNMENT_ALGORITHM_VERSION,
    inferredVersion:
      answers.alignmentVersionSource === 'inferred-from-compatible-answers',
  };
}

export function alignmentResultText(
  result: ReturnType<typeof calculatePriorityAlignment>,
) {
  if (result.status === 'incomplete')
    return 'Complete the 100-point allocation and all three Essentials rounds to see this comparison.';

  if (result.status === 'unsupported-version')
    return 'These answers use an unrecognized question version. No alignment percentage has been calculated.';

  if (result.status === 'similar-priorities')
    return 'Your point allocations do not distinguish the qualities kept longer from those released earlier beyond the five-point allowance. No alignment percentage is assigned.';

  return `${result.score}% priority alignment`;
}

export function priorityAlignmentHighlights(
  result: ReturnType<typeof calculatePriorityAlignment>,
) {
  const highestPoints = Math.max(...result.rows.map((row) => row.points));

  const final = result.rows.find((row) => row.depth === 3);

  return {
    consistentlyHigh: result.rows
      .filter(
        (row) =>
          row.depth >= 2 && highestPoints - row.points <= ALIGNMENT_TOLERANCE,
      )
      .sort(
        (a, b) =>
          b.depth - a.depth ||
          b.points - a.points ||
          a.trait.localeCompare(b.trait),
      ),
    stayed: final
      ? `${final.trait} stayed with you through all three rounds and became your final essential choice. You kept it even when you could guarantee only one quality in a future partner.`
      : 'Complete all three rounds to see which quality stayed with you through the final choice.',
  };
}
