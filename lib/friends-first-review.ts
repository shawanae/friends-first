import {
  SPEED_DATING_COUNT,
  speedSummary,
  speedReflection,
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
  alignmentExplanation,
  alignmentMethod,
  alignmentResultText,
  alignmentScope,
  calculatePriorityAlignment,
  alignmentTitle,
  alignmentContext,
  priorityAlignmentHighlights,
} from '@/lib/friends-first-alignment';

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
  const reflection = speedReflection(answers);
  prepared.speedDatingReflection =
    [...reflection.highlights, ...reflection.boundaries]
      .map((r) => `${r.title} ${r.text}`)
      .join('\n') ||
    (reflection.answered
      ? 'Your choices so far do not support a repeated observation.'
      : '');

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

  const alignment = calculatePriorityAlignment(answers);
  const highlights = priorityAlignmentHighlights(alignment);
  sections.push({
    title: `${alignmentTitle} (experimental)`,
    rows: [
      { label: alignmentScope, value: alignmentResultText(alignment) },
      { label: 'What this means', value: alignmentExplanation },
      ...(alignment.status === 'scored' ||
      alignment.status === 'similar-priorities'
        ? [
            {
              label: 'Qualities you consistently prioritized',
              value:
                highlights.consistentlyHigh.length > 0
                  ? highlights.consistentlyHigh
                      .map(
                        (row) =>
                          `${row.trait}: ${row.points} points; ${row.depth === 3 ? 'final choice' : 'kept among the final three'}`,
                      )
                      .join(' · ')
                  : 'No qualities received points close to the highest allocation and also stayed among the final three essentials.',
            },
            { label: 'What stayed important', value: highlights.stayed },
          ]
        : []),
      { label: 'Reflection', value: alignmentContext },
      { label: 'How it is calculated', value: alignmentMethod },
      {
        label: 'Versions',
        value: `Questions: ${alignment.questionVersion || 'Unrecorded'}. Calculation: ${alignment.algorithmVersion}.${alignment.inferredVersion ? ' Question version inferred from compatible earlier saved answers.' : ''}`,
      },
    ],
  });

  const feedback = feedbackRows(answers);

  if (feedback.length)
    sections.push({ title: 'Optional Survey Feedback', rows: feedback });

  return sections;
}
