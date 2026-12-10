import {
  answerList,
  answerPoints,
  answerText,
  type Answers,
} from '@/lib/friends-first-answers';
import { calculatePriorityAlignment } from '@/lib/friends-first-alignment';
import { speedReflection } from '@/lib/friends-first-speed-dating';

export const reflectionContexts = {
  priorities:
    'In “What Matters Most,” you divided 100 points among partner qualities. In “If You Could Keep…,” you chose five qualities, narrowed them to three, and finally kept one.',
  choices:
    'In Speed Dating, you chose whom you would get to know and whom you would meet. Those could be different decisions.',
};

export function participantReflection(answers: Answers) {
  const points = answerPoints(answers.partnerPoints);
  const result = calculatePriorityAlignment(answers);

  const ready =
    result.status === 'scored' || result.status === 'similar-priorities';

  const highest = Math.max(0, ...Object.values(points));

  const leaders = Object.entries(points)
    .filter(([, value]) => value === highest && value > 0)
    .map(([quality]) => quality);

  const three = answerList(answers.keep3);
  const one = answerText(answers.keep1);
  const retained = leaders.filter((quality) => three.includes(quality));
  const shifted = leaders.filter((quality) => !three.includes(quality));

  const priorities = ready
    ? [
        {
          title: 'Your Highest Point Allocations',
          text: leaders
            .map((quality) => `${quality}: ${points[quality]} points`)
            .join(' · '),
        },
        { title: 'Your Final Three', text: three.join(', ') },
        {
          title: 'What Stayed Important',
          text: `In “If You Could Keep…,” ${one} remained in your selections of five, three, and finally one quality.`,
        },
        ...(retained.length
          ? [
              {
                title: 'Across Both Exercises',
                text: `You gave ${new Intl.ListFormat('en').format(retained)} the most points in “What Matters Most” and kept ${retained.length === 1 ? 'it' : 'them'} among your final three in “If You Could Keep…”.`,
              },
            ]
          : []),
        ...(shifted.length
          ? [
              {
                title: 'What Changed',
                text: `You gave ${new Intl.ListFormat('en').format(shifted)} the most points in “What Matters Most,” but let ${shifted.length === 1 ? 'it' : 'them'} go before your final three in “If You Could Keep…”.`,
              },
            ]
          : []),
      ]
    : [
        {
          title: 'Your Priorities',
          text:
            result.status === 'unsupported-version'
              ? 'These priority answers used an earlier question format. Review your point allocation and “If You Could Keep…” answers to see them together.'
              : 'Complete the point allocation and all three “If You Could Keep…” rounds to see your priorities together.',
        },
      ];

  const choices = speedReflection(answers);

  return { priorities, choices };
}
