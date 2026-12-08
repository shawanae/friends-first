import { answerText, type Answers } from '@/lib/friends-first-answers';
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

export function feedbackRows(answers: Answers) {
  const response = answerText(answers.feedbackExpected);

  const question = feedbackQuestions.find(
    (item) => item.value === answers.feedbackQuestion,
  );

  return [
    { label: 'Did an answer seem socially expected?', value: response },
    ...(response === 'Yes'
      ? [
          {
            label: 'Question',
            value: question
              ? questionPdfPrompt(question.value, question.label)
              : '',
          },
          {
            label: 'Answer that seemed expected',
            value: answerText(answers.feedbackAnswer),
          },
          {
            label: 'What made it seem expected',
            value: answerText(answers.feedbackReason),
          },
        ]
      : []),
    { label: 'Other feedback', value: answerText(answers.feedbackNotes) },
  ].filter((row) => row.value.trim());
}
