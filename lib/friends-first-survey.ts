import { answerText, type Answers } from '@/lib/friends-first-answers';
import { boundaryQuestions } from '@/lib/friends-first-boundaries';
import { SPEED_DATING_COUNT } from '@/lib/friends-first-speed-config';

export type SurveyQuestionDefinition = {
  prompt: string;
  reviewLabel: string;
  description?: string;
  pdfPrompt?: string;
};

export const AMERICAN_INDIAN_LABEL = 'American Indian or Alaska Native';

export const AMERICAN_INDIAN_DESCRIPTION =
  'A person having origins in any of the original peoples of North, Central, or South America and who maintains tribal affiliation or community attachment.';

const questionDefinitions = {
  age: {
    prompt: 'What is your age?',
    reviewLabel: 'Age',
  },
  height: {
    prompt: 'What is your height?',
    reviewLabel: 'Height',
  },
  education: {
    prompt: 'What is the highest level of education you have completed?',
    reviewLabel: 'Education',
  },
  gender: {
    prompt: 'What is your gender identity?',
    reviewLabel: 'Gender identity',
  },
  genderOther: {
    prompt: 'Please specify',
    pdfPrompt: 'Please specify your gender identity.',
    reviewLabel: 'Gender self-description',
  },
  genderAlign: {
    prompt:
      'Does your current gender identity align with your assigned sex at birth?',
    reviewLabel: 'Gender identity aligns with assigned sex at birth',
  },
  race: {
    prompt: 'What is your race and or ethnicity?',
    reviewLabel: 'Race/ethnicity',
  },
  religion: {
    prompt:
      'How would you describe your religion, spiritual practice, and or worldview?',
    reviewLabel: 'Religion or spiritual practice',
  },
  religionOther: {
    prompt: 'Please specify.',
    pdfPrompt:
      'Please specify your religion, spiritual practice, or worldview.',
    reviewLabel: 'Religion or spiritual practice (Other)',
  },
  politics: {
    prompt: 'Which statement best reflects your overall political outlook?',
    reviewLabel: 'Political views',
  },
  children: {
    prompt: 'Do you have children?',
    reviewLabel: 'Has children',
  },
  futureChildren: {
    prompt: 'Would you want children in the future?',
    reviewLabel: 'Wants children in the future',
  },
  alcohol: {
    prompt: 'How do you currently use alcohol?',
    reviewLabel: 'Alcohol use',
  },
  nicotine: {
    prompt: 'Do you currently use nicotine products?',
    reviewLabel: 'Nicotine use',
  },
  nicotineTypes: {
    prompt: 'Which nicotine products do you use?',
    reviewLabel: 'Nicotine products',
  },
  cannabis: {
    prompt: 'Do you use cannabis?',
    reviewLabel: 'Cannabis use',
  },
  cannabisTypes: {
    prompt: 'Which cannabis products do you use?',
    reviewLabel: 'Cannabis forms',
  },
  exercise: {
    prompt: 'How would you describe your current exercise habits?',
    reviewLabel: 'Exercise habits',
  },
  lifeValues: {
    prompt: 'Below is a list of common life values.',
    description:
      'Select the five values that are most important to you and that most strongly influence how you live your life.',
    pdfPrompt:
      'Below is a list of common life values. Select the five values that are most important to you and that most strongly influence how you live your life.',
    reviewLabel: 'Five core values',
  },
  pets: {
    prompt: 'Do you currently have pets?',
    reviewLabel: 'Has pets',
  },
  petTypes: {
    prompt: 'What pets do you have?',
    reviewLabel: 'Pets',
  },
  petOther: {
    prompt: 'Please specify',
    pdfPrompt: 'Please specify your other pet.',
    reviewLabel: 'Other pet',
  },
  ageRange: {
    prompt: 'What age range would you prefer in a dating partner?',
    reviewLabel: 'Age range',
  },
  heightPreference: {
    prompt: 'Do you have a height range preference?',
    reviewLabel: 'Has a height range preference',
  },
  heightRange: {
    prompt: 'What height range would you prefer in a dating partner?',
    reviewLabel: 'Height range',
  },
  dateGender: {
    prompt: 'What genders would you consider dating?',
    reviewLabel: 'Genders considered',
  },
  dateGenderOther: {
    prompt: 'Please specify',
    pdfPrompt: 'Please specify the other gender you would consider dating.',
    reviewLabel: 'Other gender considered',
  },
  dateGenderAlign: {
    prompt:
      'Would you consider dating someone whose gender identity differs from the sex they were assigned at birth?',
    reviewLabel:
      'Would consider dating someone whose gender identity differs from sex assigned at birth',
  },
  dateRace: {
    prompt:
      'Which racial/ethnic groups would you prefer a dating partner to belong to?',
    reviewLabel: 'Racial/ethnic groups considered',
  },
  dateReligion: {
    prompt:
      'Which religious, spiritual, or worldview identities would you prefer in a dating partner?',
    reviewLabel: 'Religions/worldviews considered',
  },
  datePolitics: {
    prompt: 'Which political outlooks would you prefer in a partner?',
    reviewLabel: 'Political viewpoints considered',
  },
  datePoliticsOther: {
    prompt: 'Please specify.',
    pdfPrompt: 'Please specify the other political outlook.',
    reviewLabel: 'Other political outlook considered',
  },
  dateEducation: {
    prompt: 'What education levels would you prefer in a partner?',
    reviewLabel: 'Education levels considered',
  },
  dateChildren: {
    prompt: 'Would you date someone with children?',
    reviewLabel: 'Would date someone with children',
  },
  partnerChildren: {
    prompt: 'Are you looking for someone who wants children in the future?',
    reviewLabel: 'Partner should want children',
  },
  dateAlcohol: {
    prompt: 'Which alcohol-use habits would you prefer in a partner?',
    reviewLabel: 'Alcohol-use habits considered',
  },
  dateNicotine: {
    prompt: 'Which nicotine-use habits would you prefer in a partner?',
    reviewLabel: 'Nicotine-use habits considered',
  },
  dateCannabis: {
    prompt: 'Which cannabis-use habits would you prefer in a partner?',
    reviewLabel: 'Cannabis-use habits considered',
  },
  dateExercise: {
    prompt: 'What exercise habits would you prefer in a partner?',
    reviewLabel: 'Exercise habits considered',
  },
  datePets: {
    prompt: 'Which pet ownership situations would you prefer in a partner?',
    reviewLabel: 'Pet situations considered',
  },
  definingQualities: {
    prompt: 'Which qualities would your three closest friends mention first?',
    description:
      'Choose three qualities from the list below that they would be most likely to mention first.',
    pdfPrompt:
      'Which qualities would your three closest friends mention first? Choose three qualities from the list below that they would be most likely to mention first.',
    reviewLabel: 'Three qualities your closest friends would mention first',
  },
  flexFirm: {
    prompt: 'Firm Boundaries',
    reviewLabel: 'Firm boundaries',
  },
  flexStrong: {
    prompt: 'Strong Preferences',
    reviewLabel: 'Strong preferences',
  },
  flexibleAgeRange: {
    prompt:
      'If someone otherwise felt like a strong match, what is the widest age range you would realistically consider?',
    reviewLabel: 'Widest age range considered',
  },
  flexibilityFirmSummary: {
    prompt: 'Which Dating Pool categories are firm boundaries?',
    reviewLabel: 'Firm boundaries',
  },
  flexibilityStrongSummary: {
    prompt: 'Which Dating Pool categories are strong preferences?',
    reviewLabel: 'Strong preferences',
  },
  flexibilityFlexibleSummary: {
    prompt: 'Which Dating Pool categories are flexible preferences?',
    reviewLabel: 'Flexible preferences',
  },
  partnerPoints: {
    prompt:
      'Distribute 100 points across the qualities based on their importance in your ideal long-term partner.',
    reviewLabel: 'Ideal-partner allocation',
  },
  keep5: {
    prompt: 'Round 1: Keep Five',
    pdfPrompt:
      'Round 1: Keep Five - Imagine you can guarantee only five of the following qualities in a future partner. Select the five qualities you would keep.',
    reviewLabel: 'Five essential traits',
  },
  keep3: {
    prompt: 'Round 2: Keep Three',
    pdfPrompt:
      'Round 2: Keep Three - Choose the three previously selected qualities that would be hardest to give up.',
    reviewLabel: 'Three essential traits',
  },
  keep1: {
    prompt: 'Round 3: Keep One',
    pdfPrompt:
      'Round 3: Keep One - Select the single quality you would keep if all others were uncertain.',
    reviewLabel: 'Single essential trait',
  },
  chooseMe: {
    prompt:
      'Imagine someone is getting to know you. Which three qualities do you believe are most likely to draw them toward you?',
    reviewLabel: 'Three qualities most likely to draw someone toward you',
  },
} satisfies Record<string, SurveyQuestionDefinition>;

export const identityDimensions = [
  {
    key: 'independence-collaboration',
    first: 'Independent',
    second: 'Collaborative',
    firstDescription:
      'I tend to make decisions independently and value autonomy.',
    secondDescription:
      'I tend to make decisions with others and value collaboration.',
  },
  {
    key: 'reflection-action',
    first: 'Reflective',
    second: 'Action-oriented',
    firstDescription: 'I tend to think things through before acting.',
    secondDescription: 'I tend to learn by taking action.',
  },
  {
    key: 'directness-diplomacy',
    first: 'Direct',
    second: 'Diplomatic',
    firstDescription: 'I tend to communicate plainly and directly.',
    secondDescription: 'I tend to prioritize tact, timing, and delivery.',
  },
  {
    key: 'reserve-expression',
    first: 'Reserved',
    second: 'Expressive',
    firstDescription: 'I tend to process thoughts and feelings internally.',
    secondDescription: 'I tend to share thoughts and feelings openly.',
  },
  {
    key: 'practicality-imagination',
    first: 'Practical',
    second: 'Imaginative',
    firstDescription:
      'I tend to focus on realistic solutions and practical application.',
    secondDescription:
      'I tend to explore possibilities, ideas, and alternative approaches.',
  },
  {
    key: 'content-drive',
    first: 'Content',
    second: 'Driven',
    firstDescription:
      'I tend to focus on appreciating and enjoying where I am right now.',
    secondDescription:
      'I tend to focus on goals, improvement, and forward momentum.',
  },
  {
    key: 'consistency-adaptability',
    first: 'Consistent',
    second: 'Adaptable',
    firstDescription:
      'I tend to prefer consistency, predictability, and dependable routines.',
    secondDescription:
      'I tend to adjust readily and comfortably when circumstances change.',
  },
  {
    key: 'familiarity-exploration',
    first: 'Familiarity-oriented',
    second: 'Exploratory',
    firstDescription: 'I tend to prefer what is known and dependable.',
    secondDescription: 'I tend to seek new experiences and possibilities.',
  },
] as const;

// Friends First observes choices under constraints; it does not infer why a participant chose.
export const surveyDesignPurpose =
  'Friends First explores the choices people make when dating preferences, valued qualities, and limited options compete.';

export type IdentityDimension = (typeof identityDimensions)[number];

export const identityAnswerKey = (dimension: IdentityDimension) =>
  `identity-${dimension.key}`;

export const identityComparisonPrompt = (dimension: IdentityDimension) =>
  `Are you more ${dimension.first.toLocaleLowerCase()} or ${dimension.second.toLocaleLowerCase()}?`;

export function identityFrequencyPrompt(dimension: IdentityDimension) {
  if (dimension.key === 'consistency-adaptability')
    return 'Think about the past month. When an everyday plan changed unexpectedly, such as a change of time or location, how often did you adjust your approach?';

  if (dimension.key === 'familiarity-exploration')
    return 'When choosing activities or experiences, I tend to choose familiar options.';

  return undefined;
}

export function identityResponseOptions(dimension: IdentityDimension) {
  if (identityFrequencyPrompt(dimension))
    return [
      'Almost never',
      'Rarely',
      'Sometimes',
      'Often',
      'Almost always',
      'It depends on the situation',
      ...(dimension.key === 'consistency-adaptability'
        ? ['No everyday plans changed in the past month']
        : []),
    ];

  return [
    `Definitely ${dimension.first}`,
    `Mostly ${dimension.first}`,
    `Slightly ${dimension.first}`,
    'Both equally',
    `Slightly ${dimension.second}`,
    `Mostly ${dimension.second}`,
    `Definitely ${dimension.second}`,
    'Neither describes me',
  ];
}

export function identityResponseComplete(
  dimension: IdentityDimension,
  answers: Answers,
) {
  const value = answers[identityAnswerKey(dimension)];

  return identityResponseOptions(dimension).includes(answerText(value));
}

export const scenarios = [
  {
    introduction:
      'You have been seeing two people for several months. Both are interested in continuing the relationship.',
    partnerA: [
      'Consistently follows through on promises.',
      'Makes you feel emotionally secure.',
      'Communicates clearly and predictably.',
      'Physical and romantic attraction are present, but moderate.',
    ],
    partnerB: [
      'Creates strong physical and romantic attraction.',
      'You feel powerful chemistry when you are together.',
      'Time together feels energizing and memorable.',
      'Communication is generally good, but not predictable.',
    ],
    comparisonA: 'Steady communication and security; moderate attraction.',
    comparisonB: 'Strong chemistry and energy; less predictability.',
    question:
      'If you could pursue only one of these relationships, who would you choose?',
  },
  {
    introduction:
      'You meet two people who are both interested in a long-term relationship.',
    partnerA: [
      'Shares many of your routines, priorities, and perspectives.',
      'Understands your preferences without much explanation.',
      'Life together feels familiar and comfortable.',
      'Your conversations often start from a similar point of view.',
    ],
    partnerB: [
      'Brings different routines, experiences, and perspectives.',
      'Introduces you to ideas you might otherwise overlook.',
      'Encourages you to reflect and grow.',
      'Building a life together would require more adjustment and discussion.',
    ],
    comparisonA: 'Shared routines and familiarity.',
    comparisonB: 'Different perspectives and growth; more adjustment.',
    question: 'Which relationship would you be more likely to pursue?',
  },
  {
    introduction: 'You are considering a future with two different people.',
    partnerA: [
      'Consistently makes time for the relationship.',
      'Is available emotionally and physically.',
      'Prioritizes quality time together.',
      'Life feels balanced.',
    ],
    partnerB: [
      'Has a strong sense of purpose and direction.',
      'Is building something meaningful.',
      'Pursues ambitious goals.',
      'Has less free time because of those commitments.',
    ],
    comparisonA: 'More time together and a balanced rhythm.',
    comparisonB: 'Ambitious goals and less available time.',
    question: 'Which relationship would you be more likely to pursue?',
  },
  {
    introduction: 'You are developing feelings for two people.',
    partnerA: [
      'Makes you feel accepted as you are.',
      'Enjoys the life and routines you already share.',
      'Places little emphasis on pursuing new goals together.',
      'Being with them feels comfortable, without much pressure to change.',
    ],
    partnerB: [
      'Pursues meaningful, ambitious goals.',
      'Their commitment motivates you to pursue your own.',
      'Frequently introduces possibilities beyond your current routines.',
      'Being with them feels inspiring, but sometimes pushes you outside your comfort zone.',
    ],
    comparisonA: 'Acceptance and comfort; fewer new goals together.',
    comparisonB: 'Inspiration and growth; more discomfort.',
    question: 'Which relationship would you be more likely to pursue?',
  },
  {
    introduction: 'You are choosing between two potential relationships.',
    partnerA: [
      'Enjoys familiar routines and thoughtful plans.',
      'Creates a dependable rhythm in everyday life.',
      'You generally know what to expect from your time together.',
      'New experiences and spontaneous changes happen less often.',
    ],
    partnerB: [
      'Enjoys trying unfamiliar activities and exploring new possibilities.',
      'Frequently suggests spontaneous plans.',
      'Life together feels varied and full of discovery.',
      'Plans and routines are more likely to change unexpectedly.',
    ],
    comparisonA: 'Familiar plans and a dependable routine.',
    comparisonB: 'New experiences and spontaneous changes.',
    question: 'Which relationship would you be more likely to pursue?',
  },
  {
    introduction: 'You have a strong connection with two people.',
    partnerA: [
      'Enjoys sharing experiences, decisions, and daily routines.',
      'Prefers spending much of their free time together.',
      'Creates a strong sense of being a team.',
      'Would want more of your everyday life to be shared.',
    ],
    partnerB: [
      'Values maintaining individual interests, friendships, and goals.',
      'Encourages each person to spend meaningful time independently.',
      'Offers support while allowing substantial personal space.',
      'Would want less of your everyday life to revolve around the relationship.',
    ],
    comparisonA: 'More shared time and daily life.',
    comparisonB: 'More individual space and independence.',
    question: 'Which relationship would you be more likely to pursue?',
  },
] as const;

function dynamicQuestionDefinition(
  key: string,
): SurveyQuestionDefinition | undefined {
  if (key.startsWith('identity-')) {
    const dimension = identityDimensions.find(
      (item) => identityAnswerKey(item) === key,
    );

    if (dimension)
      return {
        prompt:
          identityFrequencyPrompt(dimension) ??
          `${identityComparisonPrompt(dimension)} A: ${dimension.firstDescription} B: ${dimension.secondDescription}`,
        reviewLabel:
          identityFrequencyPrompt(dimension) ??
          identityComparisonPrompt(dimension),
      };
  }

  if (key.startsWith('scenario')) {
    const index = Number(key.replace('scenario', ''));
    const scenario = scenarios[index];

    if (scenario)
      return {
        prompt: `${scenario.introduction} Partner A: ${scenario.partnerA.join(' ')} Partner B: ${scenario.partnerB.join(' ')} ${scenario.question}`,
        reviewLabel: `Challenge ${index + 1}`,
      };
  }
}

export function questionDefinition(
  key: string,
): SurveyQuestionDefinition | undefined {
  // SAFETY: Object.hasOwn confirms key belongs to questionDefinitions before indexing it.
  const definition: SurveyQuestionDefinition | undefined = Object.hasOwn(
    questionDefinitions,
    key,
  )
    ? questionDefinitions[key as keyof typeof questionDefinitions]
    : undefined;

  const boundary = boundaryQuestions.find((question) => question.key === key);

  return (
    definition ??
    (boundary
      ? {
          prompt: boundary.prompt,
          reviewLabel: `${boundary.label}: exceptions`,
        }
      : dynamicQuestionDefinition(key))
  );
}

export function questionPrompt(key: string, fallback = key) {
  return questionDefinition(key)?.prompt ?? fallback;
}

export function questionDescription(key: string) {
  return questionDefinition(key)?.description;
}

export function questionPdfPrompt(key: string, fallback = key) {
  const definition = questionDefinition(key);

  return definition?.pdfPrompt ?? definition?.prompt ?? fallback;
}

export function questionReviewLabel(key: string, fallback = key) {
  return questionDefinition(key)?.reviewLabel ?? fallback;
}

type ReviewRow = {
  key: string;
  label: string;
};

export type SurveyModuleDefinition = {
  id: string;
  step: number;
  title: string;
  subtitle?: string;
  editSubstep?: number;
  reviewRows: ReviewRow[];
};

const rows = (...keys: string[]): ReviewRow[] =>
  keys.map((key) => ({ key, label: questionReviewLabel(key) }));

export const surveyModules: SurveyModuleDefinition[] = [
  {
    id: 'privacy',
    step: 0,
    title: 'Privacy Notice',
    reviewRows: [],
  },
  {
    id: 'about-you',
    step: 1,
    title: "Let's Start with You",
    editSubstep: 0,
    reviewRows: rows(
      'age',
      'height',
      'education',
      'gender',
      'genderOther',
      'genderAlign',
      'race',
      'religion',
      'religionOther',
      'politics',
      'children',
      'futureChildren',
      'alcohol',
      'nicotine',
      'nicotineTypes',
      'cannabis',
      'cannabisTypes',
      'exercise',
      'lifeValues',
      'pets',
      'petTypes',
      'petOther',
    ),
  },
  {
    id: 'self-view',
    step: 2,
    title: 'How You See Yourself',
    subtitle: 'Your everyday tendencies and defining qualities.',
    editSubstep: 1,
    reviewRows: [
      ...identityDimensions.map((dimension) => {
        const key = identityAnswerKey(dimension);

        return { key, label: questionReviewLabel(key) };
      }),
      ...rows('definingQualities'),
    ],
  },
  {
    id: 'dating-pool',
    step: 3,
    title: 'Your Dating Pool',
    editSubstep: 0,
    reviewRows: rows(
      'ageRange',
      'boundaryAge',
      'flexibleAgeRange',
      'heightRange',
      'dateGender',
      'dateGenderOther',
      'dateGenderAlign',
      'dateRace',
      'boundaryRace',
      'dateReligion',
      'boundaryReligion',
      'datePolitics',
      'datePoliticsOther',
      'boundaryPolitics',
      'dateEducation',
      'boundaryEducation',
      'dateChildren',
      'partnerChildren',
      'dateAlcohol',
      'boundaryAlcohol',
      'dateNicotine',
      'boundaryNicotine',
      'dateCannabis',
      'boundaryCannabis',
      'dateExercise',
      'boundaryExercise',
      'datePets',
      'boundaryPets',
    ),
  },
  {
    id: 'partner-priorities',
    step: 4,
    title: 'What Matters Most',
    subtitle:
      'Before compromises and trade-offs, what is your ideal partner like?',
    editSubstep: 0,
    reviewRows: rows('partnerPoints'),
  },
  {
    id: 'essentials',
    step: 5,
    title: 'If You Could Keep…',
    subtitle: 'Which qualities are essential to you in a long-term partner?',
    editSubstep: 0,
    reviewRows: rows('keep5', 'keep3', 'keep1'),
  },
  {
    id: 'speed-dating',
    step: 6,
    title: 'Speed Dating',
    subtitle: 'Choose who you’d get to know or meet.',
    editSubstep: 0,
    reviewRows: Array.from({ length: SPEED_DATING_COUNT }, (_, index) => ({
        key: `speedDatingSummary${index}`,
        label: `Comparison ${index + 1}`,
      })),
  },
  {
    id: 'appeal',
    step: 7,
    title: 'How Others See You',
    subtitle: 'The qualities people may notice first.',
    editSubstep: 0,
    reviewRows: rows('chooseMe'),
  },
  {
    id: 'review',
    step: 8,
    title: 'Review & Complete',
    subtitle: 'Review your responses before completing the survey.',
    reviewRows: [],
  },
];

export const reviewSurveyModules = surveyModules.filter(
  (module) => module.reviewRows.length > 0,
);

export const surveyModuleSteps = reviewSurveyModules.map(
  (module) => module.step,
);

export function surveyModule(step: number) {
  return surveyModules.find((module) => module.step === step);
}
