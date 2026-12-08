import { AMERICAN_INDIAN_LABEL } from '@/lib/friends-first-survey';

export const raceOptions = [
  AMERICAN_INDIAN_LABEL,
  'Asian',
  'Black/African-American',
  'Hispanic/Latino',
  'Middle Eastern/North African',
  'Multiracial',
  'Native Hawaiian or Pacific Islander',
  'White',
  'Other',
];

export const considerationRaceOptions = [
  ...raceOptions,
  'People of any racial/ethnic group',
];

export const educationOptions = [
  'Less than High School',
  'High School Diploma/GED',
  "Associate's Degree",
  "Bachelor's Degree",
  'Master’s Degree',
  'Professional or Doctorate Degree',
];

export const religionOptions = [
  'Agnostic',
  'Atheist',
  'Buddhist',
  'Christian',
  'Hindu',
  'Jewish',
  'Muslim',
  'Pagan',
  'Sikh',
  'Spiritual but not religious',
  'Nothing in particular',
  'Other',
];

export const considerationReligionOptions = [
  ...religionOptions,
  'Any religion, spirituality, or worldview',
];

export const politicalOptions = [
  'Society would benefit from significant social, political, and economic reforms.',
  'Society should continue progressing while maintaining strong institutions and stability.',
  'Practical solutions are more important than political ideology or party affiliation.',
  'Government should generally play a limited role, with greater emphasis on personal responsibility and individual freedom.',
  'Traditional values and institutions should play an important role in shaping society.',
  'My views are not well represented by these statements.',
  'Prefer not to say.',
];

export const ANY_POLITICAL_OUTLOOK = 'Any political outlook';

export const considerationPoliticalOptions = [
  'Prefers significant social, political, and economic reform',
  'Supports gradual progress while maintaining established institutions',
  'Values practical solutions over political ideology',
  'Prefers limited government and greater individual responsibility',
  'Emphasizes traditional values and institutions',
  'Other',
  ANY_POLITICAL_OUTLOOK,
];

export const considerationAnswerOptions = {
  dateRace: considerationRaceOptions,
  dateReligion: considerationReligionOptions,
  datePolitics: considerationPoliticalOptions,
  dateEducation: [...educationOptions, 'Any education level'],
  dateAlcohol: [
    'Does not drink alcohol',
    'Occasionally drinks',
    'Social drinker',
    'Frequent drinker',
    'Any alcohol-use habit',
  ],
  dateNicotine: [
    'Does not use nicotine',
    'Occasionally uses nicotine',
    'Regularly uses nicotine',
    'Vapes nicotine',
    'Cigarette smoker',
    'Cigar smoker',
    'Any nicotine-use habit',
  ],
  dateCannabis: [
    'Does not use cannabis',
    'Occasionally uses cannabis',
    'Regularly uses cannabis',
    'Uses edibles',
    'Smokes cannabis',
    'Vapes cannabis',
    'Any cannabis-use habit',
  ],
  dateExercise: [
    'Rarely or never exercises',
    'Exercises 1–2 times per week',
    'Exercises 3–4 times per week',
    'Exercises 5+ times per week',
    'Competitive athlete',
    'Any exercise habit',
  ],
  datePets: [
    'No pets',
    'Dog owner',
    'Cat owner',
    'Bird owner',
    'Reptile owner',
    'Other pets',
    'Any pet ownership situation',
  ],
} as const;

export const frequencyOptions = ['Yes', 'Sometimes', 'Rarely', 'No'];

export const drawTraits = [
  'Kindness',
  'Humor',
  'Confidence',
  'Curiosity',
  'Dependability',
  'Ambition',
  'Warmth',
  'Attraction',
];

export const selfQualities = [
  'Kindness',
  'Integrity',
  'Humor',
  'Curiosity',
  'Ambition',
  'Confidence',
  'Adaptability',
  'Dependability',
];

export const partnerTraits = [
  'Kindness',
  'Reliability',
  'Communication',
  'Emotional Maturity',
  'Shared Values',
  'Attraction',
  'Ambition',
  'Growth',
];

export const qualityDefinitions = new Map([
  ['Kindness', 'Treating others with care and consideration.'],
  ['Reliability', 'Following through and being someone you can depend on.'],
  ['Communication', 'Expressing needs clearly and listening to understand.'],
  [
    'Emotional Maturity',
    'Taking responsibility for emotions and handling disagreement thoughtfully.',
  ],
  [
    'Shared Values',
    'Alignment on beliefs and priorities that shape important life choices.',
  ],
  ['Attraction', 'Feeling physically and romantically drawn to someone.'],
  ['Ambition', 'Pursuing meaningful goals with effort and direction.'],
  ['Growth', 'Willingness to learn, reflect, and develop over time.'],
]);

export const essentialTraits = [
  'Reliability',
  'Communication',
  'Shared Values',
  'Kindness',
  'Attraction',
  'Growth',
  'Ambition',
  'Emotional Maturity',
];

export const lifeValues = [
  'Family',
  'Honesty',
  'Growth',
  'Achievement',
  'Stability',
  'Adventure',
  'Faith',
  'Independence',
  'Community',
  'Creativity',
  'Curiosity',
  'Service',
  'Wealth',
  'Education',
  'Health',
  'Joy',
];

export const legacyTradeoffResponses = new Map(
  Object.entries({
    'Definitely Person A': 'Definitely Partner A',
    'Probably Person A': 'Probably Partner A',
    'Slightly Prefer Person A': 'Slightly Prefer Partner A',
    'Slightly Prefer Person B': 'Slightly Prefer Partner B',
    'Probably Person B': 'Probably Partner B',
    'Definitely Person B': 'Definitely Partner B',
  }),
);
