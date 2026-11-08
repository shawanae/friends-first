import { isText, type Answers } from '@/lib/friends-first-answers';
import {
  flexibilitySummary,
  heightRangeText,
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

  return reviewSurveyModules.map((module) => ({
    title: module.title,
    rows: module.reviewRows
      .filter(({ key }) => shouldIncludeFriendsFirstPdfResponse(key, answers))
      .map(({ key, label }) => ({
        label: questionPdfPrompt(key, label),
        value: valueText(prepared[key]),
      })),
  }));
}
