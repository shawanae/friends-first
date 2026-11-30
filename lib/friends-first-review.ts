import { isText, type Answers } from '@/lib/friends-first-answers';
import {
  flexibilitySummary,
  heightRangeText,
  needsAgeFlexibility,
  valueText,
} from '@/lib/friends-first-flow';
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

export function prepareSummaryAnswers(answers: Answers) {
  const prepared = { ...answers };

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
    needsAgeFlexibility(answers) &&
    (answers.flexMinAge || answers.flexMaxAge)
  )
    prepared.flexibleAgeRange = `${scalar('flexMinAge', '—')} to ${scalar('flexMaxAge', '—')}`;
  const flexibility = flexibilitySummary(answers);

  for (const classification of ['Firm', 'Strong', 'Flexible']) {
    const rows = flexibility
      .filter((item) => item.classification === classification)
      .map(
        (item) =>
          `${item.category}: ${item.response}${item.isUnrestricted ? ' (No preference selected)' : ''}`,
      );

    prepared[`flexibility${classification}Summary`] =
      rows.length > 0 ? rows.join(' · ') : 'None';
  }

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

  return sections;
}
