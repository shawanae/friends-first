import {
  SPEED_DATING_COUNT,
  speedComplete,
  speedPilot,
  speedTrialComplete,
} from '@/lib/friends-first-speed-dating';
import {
  answerList,
  answerPoints,
  answerText,
  isText,
  type Answers,
  type AnswerValue,
} from '@/lib/friends-first-answers';
import { boundaryComplete } from '@/lib/friends-first-boundaries';
import {
  ANY_POLITICAL_OUTLOOK,
  religionOptions,
} from '@/lib/friends-first-options';
import {
  createSurveyNavigation,
  type SurveyScreenDefinition,
} from '@/lib/friends-first-navigation';
import {
  identityDimensions,
  identityResponseComplete,
  surveyModuleSteps,
} from '@/lib/friends-first-survey';

export function valueText(value: AnswerValue | undefined) {
  if (!value || (Array.isArray(value) && value.length === 0))
    return 'Not answered';

  if (Array.isArray(value)) return value.join(', ');

  if (!isText(value)) {
    const entries = Object.entries(value);

    if (entries.length === 0) return 'Not answered';

    return entries.map(([key, number]) => `${key}: ${number}`).join(' · ');
  }

  return value;
}

function validNumber(value: AnswerValue | undefined, min: number, max: number) {
  if (value === undefined || value === '') return false;
  const number = Number(value);

  return Number.isInteger(number) && number >= min && number <= max;
}

export function hasList(value: AnswerValue | undefined, count = 1) {
  return Array.isArray(value) && value.length >= count;
}

export function hasText(value: AnswerValue | undefined) {
  return isText(value) && value.trim().length > 0;
}

const flexibilityCategories = [
  ['Age', 'ageRange', ''],
  ['Height', 'heightPreference', 'No'],
  ['Race/Ethnicity', 'dateRace', 'People of any racial/ethnic group'],
  ['Politics', 'datePolitics', ANY_POLITICAL_OUTLOOK],
  [
    'Religion/Worldview',
    'dateReligion',
    'Any religion, spirituality, or worldview',
  ],
  ['Education', 'dateEducation', 'Any education level'],
  ['Existing children', 'dateChildren', ''],
  ['Wanting children in the future', 'partnerChildren', 'No preference'],
  ['Alcohol', 'dateAlcohol', 'Any alcohol-use habit'],
  ['Nicotine', 'dateNicotine', 'Any nicotine-use habit'],
  ['Cannabis', 'dateCannabis', 'Any cannabis-use habit'],
  ['Exercise', 'dateExercise', 'Any exercise habit'],
  ['Pets', 'datePets', 'Any pet ownership situation'],
] as const;

export function heightRangeText(answers: Answers) {
  if (answers.heightPreference === 'No') return 'No preference';

  if (!answers.minHeightFeet && !answers.maxHeightFeet) return 'Not answered';

  const scalar = (key: string, fallback: string) => {
    const value = answers[key];

    return isText(value) ? value : fallback;
  };

  return `${scalar('minHeightFeet', '—')} ft ${scalar('minHeightInches', '0')} in to ${scalar('maxHeightFeet', '—')} ft ${scalar('maxHeightInches', '0')} in`;
}

export function flexibilityDetails(answers: Answers) {
  return flexibilityCategories.map(([category, key, unrestricted]) => {
    const value = answers[key];

    const isUnrestricted =
      unrestricted !== '' &&
      (Array.isArray(value)
        ? value.includes(unrestricted)
        : value === unrestricted);

    const isAutoFlexible =
      isUnrestricted ||
      (category === 'Existing children' && value === 'Depends');

    let response =
      category === 'Height' ? heightRangeText(answers) : valueText(value);

    if (category === 'Age')
      response = `${answerText(answers.minAge) || '—'} to ${answerText(answers.maxAge) || '—'} years`;

    if (category === 'Existing children')
      response = `Would date someone with children: ${valueText(answers.dateChildren)}`;

    if (category === 'Wanting children in the future')
      response = `Partner should want children in the future: ${valueText(answers.partnerChildren)}`;

    if (
      category === 'Politics' &&
      Array.isArray(value) &&
      value.includes('Other') &&
      hasText(answers.datePoliticsOther)
    )
      response = `${response} (${answerText(answers.datePoliticsOther)})`;

    return { category, response, isUnrestricted, isAutoFlexible };
  });
}

export function existingChildrenClassificationComplete(answers: Answers) {
  if (answers.dateChildren !== 'Yes' && answers.dateChildren !== 'No')
    return true;

  return (
    answerList(answers.flexFirm).includes('Existing children') ||
    answerList(answers.flexStrong).includes('Existing children')
  );
}

export function flexibilitySummary(answers: Answers) {
  const firm = (answerList(answers.flexFirm) || []).filter(
    (item) => item !== 'None of these',
  );

  const strong = (answerList(answers.flexStrong) || []).filter(
    (item) => item !== 'None of these',
  );

  return flexibilityDetails(answers).map((item) => ({
    ...item,
    classification: item.isAutoFlexible
      ? 'Flexible'
      : firm.includes(item.category)
        ? 'Firm'
        : strong.includes(item.category)
          ? 'Strong'
          : item.category === 'Existing children' &&
              (answers.dateChildren === 'Yes' || answers.dateChildren === 'No')
            ? 'Needs attention'
            : 'Flexible',
  }));
}

function pointsTotal(value: AnswerValue | undefined) {
  return Object.values(answerPoints(value)).reduce(
    (sum, number) => sum + number,
    0,
  );
}

export const aboutScreenDefinitions: SurveyScreenDefinition[] = [
  {
    id: 'age',
    section: 'Basics',
    isComplete: (answers) => validNumber(answers.age, 20, 100),
  },
  {
    id: 'height',
    section: 'Basics',
    isComplete: (answers) =>
      validNumber(answers.heightFeet, 3, 8) &&
      validNumber(answers.heightInches, 0, 11),
  },
  {
    id: 'education',
    section: 'Basics',
    isComplete: (answers) => hasText(answers.education),
  },
  {
    id: 'gender',
    section: 'Identity',
    isComplete: (answers) =>
      hasText(answers.gender) &&
      (answers.gender !== 'Prefer to Self-describe' ||
        hasText(answers.genderOther)),
    revealsFollowUp: (value) => value === 'Prefer to Self-describe',
  },
  {
    id: 'genderAlign',
    section: 'Identity',
    isComplete: (answers) => hasText(answers.genderAlign),
  },
  {
    id: 'race',
    section: 'Identity',
    isComplete: (answers) => hasList(answers.race),
  },
  {
    id: 'religion',
    section: 'Identity',
    isComplete: (answers) =>
      religionOptions.includes(answerText(answers.religion)) &&
      (answers.religion !== 'Other' || hasText(answers.religionOther)),
    revealsFollowUp: (value) => value === 'Other',
  },
  {
    id: 'politics',
    section: 'Identity',
    isComplete: (answers) => hasText(answers.politics),
  },
  {
    id: 'alcohol',
    section: 'Lifestyle',
    isComplete: (answers) => hasText(answers.alcohol),
  },
  {
    id: 'nicotine',
    section: 'Lifestyle',
    isComplete: (answers) =>
      hasText(answers.nicotine) &&
      (answers.nicotine === 'No' || hasList(answers.nicotineTypes)),
    revealsFollowUp: (value) => value !== 'No',
  },
  {
    id: 'cannabis',
    section: 'Lifestyle',
    isComplete: (answers) =>
      hasText(answers.cannabis) &&
      (answers.cannabis === 'No' || hasList(answers.cannabisTypes)),
    revealsFollowUp: (value) => value !== 'No',
  },
  {
    id: 'exercise',
    section: 'Lifestyle',
    isComplete: (answers) => hasText(answers.exercise),
  },
  {
    id: 'lifeValues',
    section: 'Lifestyle',
    isComplete: (answers) => answerList(answers.lifeValues).length === 5,
  },
  {
    id: 'children',
    section: 'Family & Pets',
    isComplete: (answers) => hasText(answers.children),
  },
  {
    id: 'futureChildren',
    section: 'Family & Pets',
    isComplete: (answers) => hasText(answers.futureChildren),
  },
  {
    id: 'pets',
    section: 'Family & Pets',
    isComplete: (answers) =>
      answers.pets === 'No' ||
      (hasList(answers.petTypes) &&
        (!answerList(answers.petTypes).includes('Other') ||
          hasText(answers.petOther))),
    revealsFollowUp: (value) => value === 'Yes',
  },
];

export const considerationScreenDefinitions: SurveyScreenDefinition[] = [
  {
    id: 'ageRange',
    section: 'Basics',
    isComplete: (answers) => {
      const minAge = Number(answers.minAge);
      const maxAge = Number(answers.maxAge);

      return (
        validNumber(answers.minAge, 20, 100) &&
        validNumber(answers.maxAge, 20, 100) &&
        maxAge >= minAge
      );
    },
  },
  {
    id: 'heightRange',
    section: 'Basics',
    isComplete: (answers) => {
      if (answers.heightPreference === 'No') return true;

      if (answers.heightPreference !== 'Yes') return false;

      const minHeight =
        Number(answers.minHeightFeet) * 12 + Number(answers.minHeightInches);

      const maxHeight =
        Number(answers.maxHeightFeet) * 12 + Number(answers.maxHeightInches);

      return (
        validNumber(answers.minHeightFeet, 3, 8) &&
        validNumber(answers.minHeightInches, 0, 11) &&
        validNumber(answers.maxHeightFeet, 3, 8) &&
        validNumber(answers.maxHeightInches, 0, 11) &&
        maxHeight >= minHeight
      );
    },
    revealsFollowUp: (value) => value === 'Yes',
  },
  {
    id: 'dateGender',
    section: 'Identity',
    isComplete: (answers) =>
      hasList(answers.dateGender) &&
      (!answerList(answers.dateGender).includes('Other') ||
        hasText(answers.dateGenderOther)),
  },
  {
    id: 'dateGenderAlign',
    section: 'Identity',
    isComplete: (answers) =>
      ['Yes', 'No', 'It depends'].includes(answerText(answers.dateGenderAlign)),
  },
  {
    id: 'dateRace',
    section: 'Identity',
    isComplete: (answers) => hasList(answers.dateRace),
  },
  {
    id: 'dateReligion',
    section: 'Identity',
    isComplete: (answers) => hasList(answers.dateReligion),
  },
  {
    id: 'datePolitics',
    section: 'Identity',
    isComplete: (answers) =>
      hasList(answers.datePolitics) &&
      (!answerList(answers.datePolitics).includes('Other') ||
        hasText(answers.datePoliticsOther)),
  },
  {
    id: 'dateEducation',
    section: 'Basics',
    isComplete: (answers) => hasList(answers.dateEducation),
  },
  {
    id: 'dateChildren',
    section: 'Family & Pets',
    isComplete: (answers) => hasText(answers.dateChildren),
  },
  {
    id: 'partnerChildren',
    section: 'Family & Pets',
    isComplete: (answers) => hasText(answers.partnerChildren),
  },
  {
    id: 'dateAlcohol',
    section: 'Lifestyle',
    isComplete: (answers) => hasList(answers.dateAlcohol),
  },
  {
    id: 'dateNicotine',
    section: 'Lifestyle',
    isComplete: (answers) => hasList(answers.dateNicotine),
  },
  {
    id: 'dateCannabis',
    section: 'Lifestyle',
    isComplete: (answers) => hasList(answers.dateCannabis),
  },
  {
    id: 'dateExercise',
    section: 'Lifestyle',
    isComplete: (answers) => hasList(answers.dateExercise),
  },
  {
    id: 'datePets',
    section: 'Family & Pets',
    isComplete: (answers) => hasList(answers.datePets),
  },
];

export const aboutScreens = aboutScreenDefinitions.map(
  ({ section }) => section,
);

export const considerationScreens = considerationScreenDefinitions.map(
  ({ section }) => section,
);

export const aboutSections = [
  'Basics',
  'Identity',
  'Lifestyle',
  'Family & Pets',
];

export const considerationSections = [
  'Basics',
  'Identity',
  'Lifestyle',
  'Family & Pets',
];

export function aboutScreenComplete(index: number, answers: Answers) {
  return aboutScreenDefinitions[index]?.isComplete(answers) ?? false;
}

export function considerationScreenComplete(index: number, answers: Answers) {
  const screen = considerationScreenDefinitions[index];

  return Boolean(
    screen &&
    screen.isComplete(answers) &&
    boundaryComplete(screen.id, answers),
  );
}

export function strengthScreenComplete(
  index: number,
  answers: Answers,
  question?: number,
) {
  if (index === 0) return true;

  if (index === 1 && question !== undefined)
    return Boolean(
      identityDimensions[question] &&
      identityResponseComplete(identityDimensions[question], answers),
    );

  if (index === 1)
    return identityDimensions.every((dimension) =>
      identityResponseComplete(dimension, answers),
    );
  const definingQualities = answerList(answers.definingQualities) || [];

  return definingQualities.length === 3;
}

export function needsAgeFlexibility(answers: Answers) {
  return !answerList(answers.flexFirm).includes('Age');
}

export function ageFlexibilityComplete(answers: Answers) {
  if (!needsAgeFlexibility(answers)) return true;

  return (
    validNumber(answers.minAge, 20, 100) &&
    validNumber(answers.maxAge, 20, 100) &&
    validNumber(answers.flexMinAge, 20, 100) &&
    validNumber(answers.flexMaxAge, 20, 100) &&
    Number(answers.flexMinAge) <= Number(answers.minAge) &&
    Number(answers.flexMaxAge) >= Number(answers.maxAge) &&
    Number(answers.flexMaxAge) >= Number(answers.flexMinAge)
  );
}

const moduleCompletionRules = {
  1: (answers) =>
    aboutScreenDefinitions.every((screen) => screen.isComplete(answers)),
  2: (answers) =>
    strengthScreenComplete(1, answers) && strengthScreenComplete(2, answers),
  3: (answers) =>
    considerationScreenDefinitions.every((_, index) =>
      considerationScreenComplete(index, answers),
    ),
  4: (answers) => pointsTotal(answers.partnerPoints) === 100,
  5: (answers) =>
    answerList(answers.keep5).length === 5 &&
    answerList(answers.keep3).length === 3 &&
    hasText(answers.keep1) &&
    answerList(answers.keep3).includes(answerText(answers.keep1)),
  6: speedComplete,
  7: (answers) => answerList(answers.chooseMe).length === 3,
} satisfies Record<number, (answers: Answers) => boolean>;

export function moduleComplete(module: number, answers: Answers) {
  if (!Object.hasOwn(moduleCompletionRules, module)) return true;

  // SAFETY: Object.hasOwn confirms module belongs to moduleCompletionRules before indexing it.
  return moduleCompletionRules[module as keyof typeof moduleCompletionRules](
    answers,
  );
}

export function surveyProgress(answers: Answers) {
  const identityPairsComplete = identityDimensions.filter((dimension) =>
    identityResponseComplete(dimension, answers),
  ).length;

  const keep5Count = Array.isArray(answers.keep5) ? answers.keep5.length : 0;
  const keep3Count = Array.isArray(answers.keep3) ? answers.keep3.length : 0;

  const chooseMeCount = Array.isArray(answers.chooseMe)
    ? answers.chooseMe.length
    : 0;

  const moduleFractions = {
    1:
      aboutScreenDefinitions.filter((screen) => screen.isComplete(answers))
        .length / aboutScreenDefinitions.length,
    2:
      (identityPairsComplete + Number(strengthScreenComplete(2, answers))) /
      (identityDimensions.length + 1),
    3:
      considerationScreenDefinitions.filter((_, index) =>
        considerationScreenComplete(index, answers),
      ).length / considerationScreenDefinitions.length,
    4: Math.min(1, pointsTotal(answers.partnerPoints) / 100),
    5:
      (Math.min(1, keep5Count / 5) +
        Math.min(1, keep3Count / 3) +
        Number(
          hasText(answers.keep1) &&
            Array.isArray(answers.keep3) &&
            answers.keep3.includes(answerText(answers.keep1)),
        )) /
      3,
    6:
      speedPilot(answers).comparisons.filter((_, index) =>
        speedTrialComplete(answers, index),
      ).length / SPEED_DATING_COUNT,
    7: Math.min(1, chooseMeCount / 3),
  } satisfies Record<number, number>;

  const progressFractions = surveyModuleSteps.map((step) => {
    if (!Object.hasOwn(moduleFractions, step)) return 0;

    // SAFETY: Object.hasOwn confirms step belongs to moduleFractions before indexing it.
    return moduleFractions[step as keyof typeof moduleFractions];
  });

  return Math.round(
    (progressFractions.reduce((total, fraction) => total + fraction, 0) /
      progressFractions.length) *
      100,
  );
}

export const {
  firstIncompleteLocation,
  locationForModuleStep,
  nextSurveyLocation,
  previousSurveyLocation,
  previewLocation,
  questionLocation,
  surveyLocationView,
} = createSurveyNavigation({
  aboutScreenDefinitions,
  considerationScreenDefinitions,
  scenariosLength: SPEED_DATING_COUNT,
  strengthQuestionCount: identityDimensions.length,
  surveyModuleSteps,
  moduleComplete,
  strengthScreenComplete,
  hasList,
  hasText,
});
