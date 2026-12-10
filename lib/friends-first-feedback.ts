import {
  answerList,
  answerText,
  type Answers,
} from '@/lib/friends-first-answers';
import {
  identityAnswerKey,
  identityDimensions,
  questionPdfPrompt,
} from '@/lib/friends-first-survey';

export const feedbackQuestions = [
  { value: 'lifeValues', label: 'Core values' },
  ...identityDimensions.map((dimension) => ({
    value: identityAnswerKey(dimension),
    label: `${dimension.first} / ${dimension.second}`,
  })),
  { value: 'definingQualities', label: 'Your closest friends’ description' },
  { value: 'dating-pool', label: 'Dating Pool preferences or exceptions' },
  { value: 'partnerPoints', label: 'What Matters Most' },
  { value: 'essentials', label: 'If You Could Keep…' },
  { value: 'speed-dating', label: 'Speed Dating' },
  { value: 'chooseMe', label: 'How Others See You' },
  { value: 'other', label: 'Another question' },
];

export type FeedbackField = 'question' | 'questionDetail' | 'answer' | 'reason';

export const feedbackExampleKey = (id: string, field: FeedbackField) =>
  `feedbackExample:${id}:${field}`;

const validId = (id: string) => /^[A-Za-z0-9_-]{1,64}$/.test(id);

export function migrateFeedbackAnswers(answers: Answers): Answers {
  const next = { ...answers };

  if (
    !Array.isArray(next.feedbackEntries) &&
    ['feedbackQuestion', 'feedbackAnswer', 'feedbackReason'].some((key) =>
      answerText(next[key]).trim(),
    )
  ) {
    if (next.feedbackExpected === 'Yes') {
      next.feedbackEntries = ['legacy'];

      for (const field of ['question', 'answer', 'reason'] as const) {
        const legacyKey = `feedback${field[0].toUpperCase()}${field.slice(1)}`;
        next[feedbackExampleKey('legacy', field)] = answerText(next[legacyKey]);
      }
    }
  }

  delete next.feedbackQuestion;
  delete next.feedbackAnswer;
  delete next.feedbackReason;

  if (next.feedbackExpected === 'Yes' && !Array.isArray(next.feedbackEntries))
    next.feedbackEntries = ['entry-1'];

  if (Array.isArray(next.feedbackEntries))
    next.feedbackEntries = [
      ...new Set(answerList(next.feedbackEntries).filter(validId)),
    ];
  const ids = new Set(answerList(next.feedbackEntries));

  for (const key of Object.keys(next)) {
    const match = key.match(
      /^feedbackExample:([^:]+):(question|questionDetail|answer|reason)$/,
    );

    if (match && (!ids.has(match[1]) || next.feedbackExpected !== 'Yes'))
      delete next[key];
  }

  if (next.feedbackExpected !== 'Yes') delete next.feedbackEntries;

  return next;
}

export function feedbackExamples(answers: Answers) {
  if (answers.feedbackExpected !== 'Yes') return [];
  const current = migrateFeedbackAnswers(answers);

  const ids = Array.isArray(current.feedbackEntries)
    ? answerList(current.feedbackEntries)
    : ['entry-1'];

  return ids.map((id) => ({
    id,
    question: answerText(current[feedbackExampleKey(id, 'question')]),
    questionDetail: answerText(
      current[feedbackExampleKey(id, 'questionDetail')],
    ),
    answer: answerText(current[feedbackExampleKey(id, 'answer')]),
    reason: answerText(current[feedbackExampleKey(id, 'reason')]),
  }));
}

export function reconcileFeedbackAnswers(
  previous: Answers,
  next: Answers,
  key: string,
): Answers {
  if (!key.startsWith('feedback')) return next;
  const result = migrateFeedbackAnswers(next);

  if (
    key === 'feedbackExpected' &&
    next.feedbackExpected === 'Yes' &&
    previous.feedbackExpected !== 'Yes' &&
    !answerList(result.feedbackEntries).length
  )
    result.feedbackEntries = ['entry-1'];
  const changed = key.match(/^feedbackExample:([^:]+):question$/);

  if (changed) {
    delete result[feedbackExampleKey(changed[1], 'questionDetail')];
    delete result[feedbackExampleKey(changed[1], 'answer')];
    delete result[feedbackExampleKey(changed[1], 'reason')];
  }

  return result;
}

export function feedbackRows(answers: Answers) {
  const response = answerText(answers.feedbackExpected);

  return [
    { label: 'Did an answer seem socially expected?', value: response },
    ...(response === 'Yes'
      ? feedbackExamples(answers).flatMap((entry, index) => {
          const question = feedbackQuestions.find(
            (item) => item.value === entry.question,
          );

          return [
            {
              label: `Example ${index + 1}: question`,
              value: question
                ? questionPdfPrompt(question.value, question.label)
                : '',
            },
            {
              label: `Example ${index + 1}: specific question`,
              value: entry.questionDetail,
            },
            {
              label: `Example ${index + 1}: answer that seemed expected`,
              value: entry.answer,
            },
            {
              label: `Example ${index + 1}: what made it seem expected`,
              value: entry.reason,
            },
          ];
        })
      : []),
    { label: 'Other feedback', value: answerText(answers.feedbackNotes) },
  ].filter((row) => row.value.trim());
}

export function feedbackComplete(answers: Answers): boolean {
  return ['Yes', 'No', 'Not sure'].includes(
    answerText(answers.feedbackExpected),
  );
}
