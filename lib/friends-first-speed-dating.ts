import {
  answerList,
  answerPoints,
  answerText,
  type Answers,
} from '@/lib/friends-first-answers';
import { considerationAnswerOptions } from '@/lib/friends-first-options';
import {
  buildFocusedPilot,
  buildFocusedReflection,
  focusedPriorities,
} from '../public/mockups/speed-dating/focused.mjs';
import {
  SPEED_DATING_VERSION,
  SPEED_DATING_COUNT,
} from '@/lib/friends-first-speed-config';

export { SPEED_DATING_VERSION, SPEED_DATING_COUNT };

export type SpeedStage = 'consider' | 'meet' | 'reasons' | 'reflection';

export type SpeedField = {
  category: string;
  text: string;
  raw: string | number;
  inside: boolean;
};

export type SpeedProfile = {
  fields: SpeedField[];
  traits: string[];
  qualities: string[];
};

export type SpeedTrial = {
  id: string;
  partners: string[];
  category: string | null;
  phase: string;
  outside?: string;
  control?: string;
  A: SpeedProfile;
  B: SpeedProfile;
  C?: SpeedProfile;
};

export type SpeedPilot = {
  focus: string[];
  comparisons: SpeedTrial[];
  selected: Array<{ category: string }>;
  coverage: Array<{
    category: string;
    selection: string;
    tested: boolean;
    reason: string;
  }>;
  reviewNotes: unknown[];
};

export type Preference = {
  category: string;
  unrestricted?: boolean;
  range?: { min: number; max: number };
  inside?: string[];
  outside?: string[];
  exception?: string;
  wideMin?: number;
  wideMax?: number;
};

export type SpeedObservation = { title: string; text: string };

export type SpeedReflection = {
  highlights: SpeedObservation[];
  boundaries: SpeedObservation[];
  reasons?: SpeedObservation[];
  question: string | null;
  answered: number;
  total: number;
};

export const speedKey = (index: number, part: string) =>
  `speedDating${index}-${part}`;

export function speedPreferences(answers: Answers): Preference[] {
  const preferences: Preference[] = [];

  if (answerText(answers.minAge) && answerText(answers.maxAge))
    preferences.push({
      category: 'Age',
      range: { min: Number(answers.minAge), max: Number(answers.maxAge) },
      exception: answerText(answers.boundaryAge),
      wideMin: Number(answers.flexMinAge),
      wideMax: Number(answers.flexMaxAge),
    });

  if (answers.heightPreference === 'No')
    preferences.push({ category: 'Height', unrestricted: true });
  else if (
    answers.heightPreference === 'Yes' &&
    answers.minHeightFeet &&
    answers.maxHeightFeet
  )
    preferences.push({
      category: 'Height',
      range: {
        min:
          Number(answers.minHeightFeet) * 12 + Number(answers.minHeightInches),
        max:
          Number(answers.maxHeightFeet) * 12 + Number(answers.maxHeightInches),
      },
      exception: answerList(answers.flexFirm).includes('Height')
        ? 'No'
        : answerList(answers.flexStrong).includes('Height')
          ? 'Maybe'
          : '',
    });

  const specs: Array<
    [string, keyof typeof considerationAnswerOptions, string]
  > = [
    ['Race/Ethnicity', 'dateRace', 'boundaryRace'],
    ['Religion/Worldview', 'dateReligion', 'boundaryReligion'],
    ['Politics', 'datePolitics', 'boundaryPolitics'],
    ['Education', 'dateEducation', 'boundaryEducation'],
    ['Alcohol', 'dateAlcohol', 'boundaryAlcohol'],
    ['Nicotine', 'dateNicotine', 'boundaryNicotine'],
    ['Cannabis', 'dateCannabis', 'boundaryCannabis'],
    ['Exercise', 'dateExercise', 'boundaryExercise'],
    ['Pets', 'datePets', 'boundaryPets'],
  ];

  for (const [category, key, boundary] of specs) {
    const options: readonly string[] = considerationAnswerOptions[key];
    const unrestricted = options[options.length - 1];

    const selected = answerList(answers[key]).filter((value) =>
      options.includes(value),
    );

    if (!selected.length) continue;
    preferences.push(
      selected.includes(unrestricted)
        ? { category, unrestricted: true }
        : {
            category,
            inside: selected,
            outside: options.filter(
              (value) =>
                value !== unrestricted &&
                !selected.includes(value) &&
                value !== 'Other',
            ),
            exception: answerText(answers[boundary]),
          },
    );
  }

  // Children responses describe eligibility, not an explicit willingness to make
  // exceptions. Keep them in context but never invent an exception classification.
  if (['Yes', 'No'].includes(answerText(answers.dateChildren)))
    preferences.push({
      category: 'Existing children',
      unrestricted: answers.dateChildren === 'Yes',
      inside:
        answers.dateChildren === 'No' ? ['Does not have children'] : undefined,
    });

  if (['Yes', 'No'].includes(answerText(answers.partnerChildren)))
    preferences.push({
      category: 'Wanting children',
      inside: [
        answers.partnerChildren === 'Yes'
          ? 'Wants children in the future'
          : 'Does not want children in the future',
      ],
    });

  return preferences;
}

export const speedContext = (answers: Answers) =>
  JSON.stringify([
    SPEED_DATING_VERSION,
    answerText(answers.speedDatingSeed) || 'friends-first-speed-dating',
    speedPreferences(answers),
    focusedPriorities(
      answerPoints(answers.partnerPoints),
      answerText(answers.keep1),
    ),
  ]);

export const speedPilot = (answers: Answers): SpeedPilot =>
  buildFocusedPilot(
    speedPreferences(answers),
    answerText(answers.speedDatingSeed) || 'friends-first-speed-dating',
    answerPoints(answers.partnerPoints),
    answerText(answers.keep1),
  );

export function speedProfile(trial: SpeedTrial, side: string): SpeedProfile {
  if (side === 'A') return trial.A;

  if (side === 'B') return trial.B;

  if (side === 'C' && trial.C) return trial.C;
  throw new Error('This Partner is not part of the comparison.');
}

export function speedConsidered(
  answers: Answers,
  index: number,
): string[] | null {
  const value = answers[speedKey(index, 'consider')];

  return Array.isArray(value) ? value : null;
}

export function speedMeeting(answers: Answers, index: number): string[] | null {
  const value = answers[speedKey(index, 'meet')];

  return Array.isArray(value) ? value : null;
}

export function speedStages(
  answers: Answers,
  index: number,
  pilot = speedPilot(answers),
): SpeedStage[] {
  const considered = speedConsidered(answers, index);
  const stages: SpeedStage[] = ['consider'];

  if (considered?.length) stages.push('meet');

  if (
    considered &&
    considered.length < pilot.comparisons[index].partners.length
  )
    stages.push('reasons');

  return stages;
}

export function speedReasons(
  answers: Answers,
  index: number,
  pilot = speedPilot(answers),
) {
  return pilot.comparisons[index].partners.filter(
    (side) => !speedConsidered(answers, index)?.includes(side),
  );
}

export function speedReasonOptions(trial: SpeedTrial, side: string) {
  const p = speedProfile(trial, side);

  return [
    ...new Set([
      ...p.fields.map((f) =>
        f.category === 'Nicotine' ? 'Nicotine Use' : f.category,
      ),
      ...p.qualities,
      'Overall Combination',
      'Something Else',
    ]),
  ];
}

export function speedStageComplete(
  answers: Answers,
  index: number,
  stage: SpeedStage,
  pilot = speedPilot(answers),
) {
  if (stage === 'reflection') return true;
  const trial = pilot.comparisons[index];

  if (!trial || answers.speedDatingContext !== speedContext(answers))
    return false;
  const considered = speedConsidered(answers, index);

  const valid = (v: string[] | null, allowed: string[]) =>
    v !== null &&
    new Set(v).size === v.length &&
    v.every((x) => allowed.includes(x));

  if (!valid(considered, trial.partners)) return false;

  if (stage === 'consider') return true;

  if (stage === 'meet') return valid(speedMeeting(answers, index), considered!);

  return speedReasons(answers, index, pilot).every((side) => {
    const reasons = answerList(answers[speedKey(index, `reason${side}`)]);

    return (
      reasons.length > 0 &&
      valid(reasons, speedReasonOptions(trial, side)) &&
      (!reasons.includes('Overall Combination') || reasons.length === 1)
    );
  });
}

export function speedTrialComplete(
  answers: Answers,
  index: number,
  pilot = speedPilot(answers),
) {
  return speedStages(answers, index, pilot).every((stage) =>
    speedStageComplete(answers, index, stage, pilot),
  );
}

export function speedComplete(answers: Answers) {
  const pilot = speedPilot(answers);

  return pilot.comparisons.every((_, i) =>
    speedTrialComplete(answers, i, pilot),
  );
}

export function speedReflection(answers: Answers): SpeedReflection {
  const pilot = speedPilot(answers);

  const records = Object.fromEntries(
    pilot.comparisons.flatMap((t, i) => {
      const considered = speedConsidered(answers, i);

      if (!considered || !speedStageComplete(answers, i, 'consider', pilot))
        return [];
      const meeting = speedMeeting(answers, i);

      const preference =
        meeting === null
          ? null
          : meeting.length === 0
            ? 'Neither'
            : meeting.length === 1
              ? meeting[0]
              : t.partners.length === 2
                ? 'Both'
                : meeting;

      const reasons = Object.fromEntries(
        t.partners
          .filter((side) => !considered.includes(side))
          .map((side) => [
            side,
            answerList(answers[speedKey(i, `reason${side}`)]),
          ]),
      );

      return [[i, { considered, preference, reasons }]];
    }),
  );

  return buildFocusedReflection(records, pilot);
}

export function clearSpeedChoices(answers: Answers) {
  const result = { ...answers };

  for (const key of Object.keys(result))
    if (/^speedDating\d+-/.test(key)) delete result[key];
  delete result.speedDatingContext;

  return result;
}

export function reconcileSpeedAnswers(
  previous: Answers,
  next: Answers,
  key: string,
) {
  let result = next;

  if (speedContext(previous) !== speedContext(next))
    result = clearSpeedChoices(result);
  const match = key.match(/^speedDating(\d+)-consider$/);

  if (match) {
    const index = Number(match[1]);
    delete result[speedKey(index, 'meet')];

    for (const side of ['A', 'B', 'C'])
      delete result[speedKey(index, `reason${side}`)];
  }

  if (/^speedDating\d+-/.test(key))
    result.speedDatingContext = speedContext(result);

  return result;
}

export function profileSentence(profile: SpeedProfile) {
  const age = profile.fields.find((f) => f.category === 'Age'),
    height = profile.fields.find((f) => f.category === 'Height'),
    education = profile.fields.find((f) => f.category === 'Education');

  let text = [age?.text, height?.text].filter(Boolean).join(' and ');
  text = text ? `They are ${text}.` : '';

  if (education)
    text += ` They have ${/^[aeiou]/i.test(education.text) ? 'an' : 'a'} ${education.text.toLowerCase()}.`;

  for (const f of profile.fields.filter(
    (f) => !['Age', 'Height', 'Education'].includes(f.category),
  ))
    text +=
      f.category === 'Nicotine' && f.text === 'Does not use nicotine'
        ? ' They do not use nicotine.'
        : ` ${f.category}: ${f.text}.`;

  return text.trim() || 'All unlisted Dating Pool preferences are met.';
}

export function speedSummary(answers: Answers, index: number) {
  const pilot = speedPilot(answers),
    trial = pilot.comparisons[index];

  if (!speedStageComplete(answers, index, 'consider', pilot)) return '';

  const considered = speedConsidered(answers, index)!,
    meeting = speedMeeting(answers, index);

  const names = (s: string[]) =>
    s.length ? s.map((x) => `Partner ${x}`).join(', ') : 'No one';

  const rows = trial.partners.map((side) => {
    const p = speedProfile(trial, side);

    return `Partner ${side}: ${profileSentence(p)} ${p.traits.join(' ')}`;
  });

  rows.push(
    `Open to getting to know: ${names(considered)}.`,
    `Wanted to meet: ${considered.length === 0 ? 'Not asked' : meeting === null ? 'Not answered' : names(meeting)}.`,
  );

  for (const side of speedReasons(answers, index, pilot))
    rows.push(
      `Reasons for not considering Partner ${side}: ${answerList(answers[speedKey(index, `reason${side}`)]).join(', ') || 'Not answered'}.`,
    );

  return rows.join('\n');
}
