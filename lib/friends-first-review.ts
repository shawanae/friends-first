import {
  SPEED_DATING_COUNT,
  speedSummary,
} from '@/lib/friends-first-speed-dating';
import { isText, type Answers } from '@/lib/friends-first-answers';
import { feedbackRows } from '@/lib/friends-first-feedback';
import { heightRangeText, valueText } from '@/lib/friends-first-flow';
import { orderSelectionsAsPresented } from '@/lib/friends-first-display';
import {
  considerationAnswerOptions,
  drawTraits,
  essentialTraits,
  lifeValues,
  raceOptions,
  selfQualities,
} from '@/lib/friends-first-options';
import {
  boundaryQuestions,
  boundaryReviewValue,
} from '@/lib/friends-first-boundaries';
import {
  shouldIncludeFriendsFirstPdfResponse,
  type PdfSection,
} from '@/lib/friends-first-pdf';
import {
  questionPdfPrompt,
  reviewSurveyModules,
} from '@/lib/friends-first-survey';
import {
  participantReflection,
  reflectionContexts,
} from '@/lib/friends-first-reflection';

const reviewSelectionOptions = {
  race: raceOptions,
  nicotineTypes: [
    'Cigarettes',
    'Cigars',
    'Vapes/E-cigarettes',
    'Hookah',
    'Other',
  ],
  cannabisTypes: ['Smoking', 'Vaping', 'Edibles', 'Other'],
  lifeValues,
  petTypes: [
    'Dog(s)',
    'Cat(s)',
    'Bird(s)',
    'Fish',
    'Reptile(s)',
    'Small mammals',
    'Other',
  ],
  definingQualities: selfQualities,
  dateGender: [
    'Women',
    'Men',
    'Non-binary people',
    'Self-described gender identities',
    'People of any gender identity',
    'Other',
  ],
  ...considerationAnswerOptions,
  keep5: essentialTraits,
  keep3: essentialTraits,
  keep1: essentialTraits,
  chooseMe: drawTraits,
} satisfies Record<string, readonly string[]>;

export function prepareSummaryAnswers(answers: Answers) {
  const prepared = { ...answers };

  for (const [key, options] of Object.entries(reviewSelectionOptions)) {
    const selected = answers[key];

    if (Array.isArray(selected))
      prepared[key] = orderSelectionsAsPresented(selected, options);
  }

  const scalar = (key: string, fallback: string) => {
    const value = answers[key];

    return isText(value) ? value : fallback;
  };

  if (answers.heightFeet || answers.heightInches)
    prepared.height = `${scalar('heightFeet', '0')} ft ${scalar('heightInches', '0')} in`;

  if (answers.minAge || answers.maxAge)
    prepared.ageRange = `${scalar('minAge', '—')} to ${scalar('maxAge', '—')}`;
  prepared.heightRange = heightRangeText(answers);

  if (
    answers.boundaryAge !== 'No' &&
    (answers.flexMinAge || answers.flexMaxAge)
  )
    prepared.flexibleAgeRange = `${scalar('flexMinAge', '—')} to ${scalar('flexMaxAge', '—')}`;

  for (const question of boundaryQuestions)
    prepared[question.key] = boundaryReviewValue(question.screenId, answers);

  for (let i = 0; i < SPEED_DATING_COUNT; i++)
    prepared[`speedDatingSummary${i}`] = speedSummary(answers, i);

  return prepared;
}

export function pdfSections(answers: Answers): PdfSection[] {
  const prepared = prepareSummaryAnswers(answers);

  const sections = reviewSurveyModules.map((module) => ({
    title: module.title,
    rows: module.reviewRows
      .filter(({ key }) => shouldIncludeFriendsFirstPdfResponse(key, answers))
      .map(({ key, label }) => ({
        label: questionPdfPrompt(key, label),
        value: valueText(prepared[key]),
      })),
  }));

  const reflection = participantReflection(answers);

  const describe = (rows: Array<{ title: string; text: string }>) =>
    rows.map((row) => `${row.title}: ${row.text}`).join('\n');

  sections.push({
    title: 'Your Reflection',
    rows: [
      {
        label: 'What You Prioritized',
        value: `${reflectionContexts.priorities}\n${describe(reflection.priorities)}`,
      },
      {
        label: 'How You Chose',
        value:
          reflectionContexts.choices +
          '\n' +
          (describe([
            ...reflection.choices.highlights,
            ...reflection.choices.boundaries,
            ...(reflection.choices.reasons ?? []).map((row) => ({
              ...row,
              title: `Reported Reason — ${row.title}`,
            })),
          ]) ||
            'Complete the Speed Dating comparisons to see your choices here.'),
      },
    ],
  });

  const feedback = feedbackRows(answers);

  if (feedback.length)
    sections.push({ title: 'Survey Feedback', rows: feedback });

  return sections;
}
