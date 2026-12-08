import {
  answerList,
  answerText,
  type Answers,
} from '@/lib/friends-first-answers';

export const boundaryOptions = [
  { value: 'No', label: 'No — This Is a Dealbreaker' },
  { value: 'Maybe', label: 'Maybe — For the Right Person' },
  { value: 'Yes', label: 'Yes — I’m Open' },
] as const;

export const boundaryQuestions = [
  {
    screenId: 'ageRange',
    key: 'boundaryAge',
    label: 'Age range',
    prompt: 'Would you consider dating someone outside this age range?',
    answerKey: '',
    unrestricted: '',
  },
  {
    screenId: 'dateRace',
    key: 'boundaryRace',
    label: 'Race/ethnicity',
    prompt:
      'Would you consider dating someone from a racial or ethnic group you did not select?',
    answerKey: 'dateRace',
    unrestricted: 'People of any racial/ethnic group',
  },
  {
    screenId: 'dateReligion',
    key: 'boundaryReligion',
    label: 'Religion/worldview',
    prompt:
      'Would you consider someone with a religion or worldview you did not select?',
    answerKey: 'dateReligion',
    unrestricted: 'Any religion, spirituality, or worldview',
  },
  {
    screenId: 'datePolitics',
    key: 'boundaryPolitics',
    label: 'Politics',
    prompt:
      'Would you consider someone with a political outlook you did not select?',
    answerKey: 'datePolitics',
    unrestricted: 'Any political outlook',
  },
  {
    screenId: 'dateEducation',
    key: 'boundaryEducation',
    label: 'Education',
    prompt:
      'Would you consider someone with an education level you did not select?',
    answerKey: 'dateEducation',
    unrestricted: 'Any education level',
  },
  {
    screenId: 'dateAlcohol',
    key: 'boundaryAlcohol',
    label: 'Alcohol',
    prompt:
      'Would you consider someone with an alcohol-use habit you did not select?',
    answerKey: 'dateAlcohol',
    unrestricted: 'Any alcohol-use habit',
  },
  {
    screenId: 'dateNicotine',
    key: 'boundaryNicotine',
    label: 'Nicotine',
    prompt:
      'Would you consider someone with a nicotine-use habit you did not select?',
    answerKey: 'dateNicotine',
    unrestricted: 'Any nicotine-use habit',
  },
  {
    screenId: 'dateCannabis',
    key: 'boundaryCannabis',
    label: 'Cannabis',
    prompt:
      'Would you consider someone with a cannabis-use habit you did not select?',
    answerKey: 'dateCannabis',
    unrestricted: 'Any cannabis-use habit',
  },
  {
    screenId: 'dateExercise',
    key: 'boundaryExercise',
    label: 'Exercise',
    prompt:
      'Would you consider someone whose exercise habits differ from what you selected?',
    answerKey: 'dateExercise',
    unrestricted: 'Any exercise habit',
  },
  {
    screenId: 'datePets',
    key: 'boundaryPets',
    label: 'Pets',
    prompt:
      'Would you consider someone whose pet situation differs from what you selected?',
    answerKey: 'datePets',
    unrestricted: 'Any pet ownership situation',
  },
] as const;

export type BoundaryQuestion = (typeof boundaryQuestions)[number];

export function boundaryQuestion(screenId: string) {
  return boundaryQuestions.find((question) => question.screenId === screenId);
}

export function boundaryRelevant(screenId: string, answers: Answers) {
  const question = boundaryQuestion(screenId);

  if (!question) return false;

  if (screenId === 'ageRange')
    return Number(answers.minAge) !== 20 || Number(answers.maxAge) !== 100;

  const selected = answerList(answers[question.answerKey]);

  return selected.length > 0 && !selected.includes(question.unrestricted);
}

export function ageWidestRangeComplete(answers: Answers) {
  const values = [
    answers.minAge,
    answers.maxAge,
    answers.flexMinAge,
    answers.flexMaxAge,
  ].map(Number);

  return (
    values.every(
      (value) => Number.isInteger(value) && value >= 20 && value <= 100,
    ) &&
    values[2] <= values[0] &&
    values[3] >= values[1] &&
    values[3] >= values[2]
  );
}

export function boundaryComplete(screenId: string, answers: Answers) {
  if (!boundaryRelevant(screenId, answers)) return true;

  const question = boundaryQuestion(screenId);

  if (!question) return true;

  const choice = answerText(answers[question.key]);

  if (!boundaryOptions.some((option) => option.value === choice)) return false;

  return (
    screenId !== 'ageRange' ||
    choice === 'No' ||
    ageWidestRangeComplete(answers)
  );
}

export function boundaryAnswerSummary(screenId: string, answers: Answers) {
  if (screenId === 'ageRange')
    return `${answerText(answers.minAge)} to ${answerText(answers.maxAge)} years`;

  const question = boundaryQuestion(screenId);

  return question ? answerList(answers[question.answerKey]).join(', ') : '';
}

export function boundaryReviewValue(screenId: string, answers: Answers) {
  if (!boundaryRelevant(screenId, answers)) return 'No preference';

  const question = boundaryQuestion(screenId);
  const choice = question ? answerText(answers[question.key]) : '';

  if (choice === 'No') return 'Dealbreaker — would not consider other answers';

  if (choice === 'Maybe') return 'Possible exception for the right person';

  if (choice === 'Yes') return 'Open to other answers';

  return 'Not answered';
}
