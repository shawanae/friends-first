'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Check,
  FileDown,
  HeartHandshake,
  Info,
  Minus,
  Plus,
  Trash2,
  UserRound,
  Waves,
} from 'lucide-react';
import {
  buildFriendsFirstPdf,
  shouldIncludeFriendsFirstPdfResponse,
  type PdfSection,
} from '@/lib/friends-first-pdf';
import {
  archetypeProfiles,
  calculateArchetypeResult,
  dimensions,
  type ArchetypeResult,
} from '@/lib/archetype-scoring';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

type Points = Record<string, number>;
type AnswerValue = string | string[] | Points;
type Answers = Record<string, AnswerValue>;

const STORAGE_KEY = 'friends-first-responses-v2';
const SCENARIO_SET_VERSION = 'closeness-autonomy-v1';
const IDENTITY_MODULE_VERSION = 'neutral-continuums-v1';
const blankAnswers: Answers = {
  selfPoints: {},
  partnerPoints: {},
  scenarioSetVersion: SCENARIO_SET_VERSION,
  identityModuleVersion: IDENTITY_MODULE_VERSION,
};

const modules = [
  ['Privacy Notice', 'Privacy Notice', ''],
  ["Let's Start with You", 'Module 1'],
  ['How You See Yourself', 'Module 2'],
  ['Your Dating Pool', 'Module 3'],
  ['What Are You Flexible About?', 'Module 3.5'],
  ['What Matters Most', 'Module 4'],
  ['If You Could Keep…', 'Module 5'],
  ['Who Would You Choose', 'Module 6'],
  ['What Draws People to You?', 'Module 7'],
  ['Review & Complete', 'Review'],
] as const;

const AMERICAN_INDIAN_LABEL = 'American Indian or Alaska Native';
const AMERICAN_INDIAN_DESCRIPTION =
  'A person having origins in any of the original peoples of North, Central, or South America and who maintains tribal affiliation or community attachment.';
const LEGACY_AMERICAN_INDIAN_VALUE = `${AMERICAN_INDIAN_LABEL} (${AMERICAN_INDIAN_DESCRIPTION.slice(0, -1)})`;
const raceOptions = [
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
const considerationRaceOptions = [
  ...raceOptions,
  'People of any racial/ethnic group',
];
const educationOptions = [
  'Less than High School',
  'High School Diploma/GED',
  "Associate's Degree",
  "Bachelor's Degree",
  'Master’s Degree',
  'Professional or Doctorate Degree',
];
const religionOptions = [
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
const considerationReligionOptions = [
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
  'Any religion, spirituality, or worldview',
];
const politicalOptions = [
  'Society would benefit from significant social, political, and economic reforms.',
  'Society should continue progressing while maintaining strong institutions and stability.',
  'Practical solutions are more important than political ideology or party affiliation.',
  'Government should generally play a limited role, with greater emphasis on personal responsibility and individual freedom.',
  'Traditional values and institutions should play an important role in shaping society.',
  'My views are not well represented by these statements.',
  'Prefer not to say.',
];
const considerationPoliticalOptions = [
  'Prefers significant social, political, and economic reform',
  'Supports gradual progress while maintaining established institutions',
  'Values practical solutions over political ideology',
  'Prefers limited government and greater individual responsibility',
  'Emphasizes traditional values and institutions',
  "My partner's political outlook is not important to me",
  'Other',
];
const frequencyOptions = ['Yes', 'Sometimes', 'Rarely', 'No'];
const importanceOptions = [
  'Essential',
  'Very Important',
  'Moderately Important',
  'Slight Preference',
  'Not Important',
];
const drawTraits = [
  'Kindness',
  'Humor',
  'Confidence',
  'Curiosity',
  'Dependability',
  'Ambition',
  'Charisma',
  'Attraction',
];
const identityDimensions = [
  {
    key: 'consistency-adaptability',
    first: 'Consistent',
    second: 'Adaptable',
    firstDescription: 'I tend to value consistency and dependable routines.',
    secondDescription: 'I tend to adjust readily when circumstances change.',
    balancedDescription:
      'I can be consistent or adaptable, depending on the situation.',
  },
  {
    key: 'independence-collaboration',
    first: 'Independent',
    second: 'Collaborative',
    firstDescription: 'I tend to value autonomy and make decisions on my own.',
    secondDescription:
      'I tend to involve others and make decisions collaboratively.',
    balancedDescription:
      'I can be independent or collaborative, depending on the situation.',
  },
  {
    key: 'reflection-action',
    first: 'Reflective',
    second: 'Action-oriented',
    firstDescription: 'I tend to think things through before acting.',
    secondDescription: 'I tend to learn by taking action.',
    balancedDescription:
      'I balance reflection and action depending on the situation.',
  },
  {
    key: 'directness-diplomacy',
    first: 'Direct',
    second: 'Diplomatic',
    firstDescription: 'I tend to communicate plainly and directly.',
    secondDescription: 'I tend to prioritize tact, timing, and delivery.',
    balancedDescription:
      'I can be direct or diplomatic, depending on the situation.',
  },
  {
    key: 'reserve-expression',
    first: 'Reserved',
    second: 'Expressive',
    firstDescription: 'I tend to process thoughts and feelings internally.',
    secondDescription: 'I tend to share thoughts and feelings openly.',
    balancedDescription:
      'I can be reserved or expressive, depending on the situation.',
  },
  {
    key: 'practicality-imagination',
    first: 'Practical',
    second: 'Imaginative',
    firstDescription: 'I tend to focus on realistic application.',
    secondDescription: 'I tend to focus on possibilities and new ideas.',
    balancedDescription:
      'I balance practical thinking and imagination depending on the situation.',
  },
  {
    key: 'ease-drive',
    first: 'Easygoing',
    second: 'Driven',
    firstDescription: 'I tend to value flexibility, ease, and balance.',
    secondDescription: 'I tend to value goals and forward momentum.',
    balancedDescription:
      'I can be easygoing or driven, depending on the situation.',
  },
  {
    key: 'familiarity-exploration',
    first: 'Familiarity-oriented',
    second: 'Exploratory',
    firstDescription: 'I tend to prefer what is known and dependable.',
    secondDescription: 'I tend to seek new experiences and possibilities.',
    balancedDescription:
      'I value both familiarity and exploration depending on the situation.',
  },
] as const;
type IdentityDimension = (typeof identityDimensions)[number];
const identityAnswerKey = (dimension: IdentityDimension) =>
  `identity-${dimension.key}`;
const identityScaleOptions = (dimension: IdentityDimension) => [
  `Much more like ${dimension.first}`,
  `Somewhat more like ${dimension.first}`,
  'Depends on the situation',
  `Somewhat more like ${dimension.second}`,
  `Much more like ${dimension.second}`,
];
const identityScaleDisplayLabels = [
  'Much more',
  'Leans',
  'Depends',
  'Leans',
  'Much more',
] as const;
function identityDescriptor(
  dimension: IdentityDimension,
  response: AnswerValue | undefined,
) {
  if (typeof response === 'string' && response.includes(dimension.first))
    return dimension.firstDescription;
  if (typeof response === 'string' && response.includes(dimension.second))
    return dimension.secondDescription;
  return dimension.balancedDescription;
}
const partnerTraits = [
  'Kindness',
  'Reliability',
  'Communication',
  'Emotional Maturity',
  'Shared Values',
  'Attraction',
  'Ambition',
  'Growth',
];
const essentialTraits = [
  'Reliability',
  'Communication',
  'Shared Values',
  'Kindness',
  'Attraction',
  'Curiosity',
  'Ambition',
  'Passion',
  'Emotional Maturity',
];
const lifeValues = [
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
  'Security',
  'Service',
  'Wealth',
  'Education',
  'Health',
];
const responseScale = [
  'Definitely Partner A',
  'Probably Partner A',
  'Slightly Prefer Partner A',
  'Equal Preference',
  'Slightly Prefer Partner B',
  'Probably Partner B',
  'Definitely Partner B',
];
const legacyTradeoffResponses: Record<string, string> = {
  'Definitely Person A': 'Definitely Partner A',
  'Probably Person A': 'Probably Partner A',
  'Slightly Prefer Person A': 'Slightly Prefer Partner A',
  'Slightly Prefer Person B': 'Slightly Prefer Partner B',
  'Probably Person B': 'Probably Partner B',
  'Definitely Person B': 'Definitely Partner B',
};
const responseScaleLabels = [
  'Definitely',
  'Probably',
  'Slightly',
  'Equal preference',
  'Slightly',
  'Probably',
  'Definitely',
];
const scenarios = [
  {
    introduction: 'You have been seeing two people for several months.',
    partnerA: [
      'Consistently follows through on promises.',
      'Makes you feel emotionally secure.',
      'Communicates clearly and directly.',
      'Physical attraction is present, but moderate.',
    ],
    partnerB: [
      'Creates strong chemistry and excitement.',
      'You feel a powerful physical and romantic attraction.',
      'Time together feels energizing and memorable.',
      'Communication is generally good, but not predictable.',
    ],
    question:
      'If you could pursue only one of these relationships, who would you choose?',
  },
  {
    introduction:
      'You meet two people who are both interested in a long-term relationship.',
    partnerA: [
      'Shares many of your lifestyle preferences.',
      'Similar routines, priorities, and worldview.',
      'Life together feels easy and comfortable.',
      'Disagreements are rare.',
    ],
    partnerB: [
      'Sees the world differently.',
      'Frequently introduces you to new ideas.',
      'Encourages growth and self-reflection.',
      'Discussions are often challenging and thought-provoking.',
    ],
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
    question: 'Which relationship would you be more likely to pursue?',
  },
  {
    introduction: 'You are developing feelings for two people.',
    partnerA: [
      'Makes you feel accepted and understood.',
      'You feel comfortable being yourself.',
      'The relationship feels natural and easy.',
      'You rarely feel the need to impress them.',
    ],
    partnerB: [
      'You deeply admire them.',
      'Their accomplishments, competence, or sense of purpose inspire you.',
      'They motivate you to push yourself.',
      'Being with them makes you think bigger about your own future.',
    ],
    question: 'Which relationship would you be more likely to pursue?',
  },
  {
    introduction: 'You are choosing between two potential relationships.',
    partnerA: [
      'Enjoys routine and stability.',
      'Life together feels predictable and dependable.',
      'Plans tend to be thoughtful and structured.',
      'You generally know what to expect.',
    ],
    partnerB: [
      'Enjoys new experiences and spontaneity.',
      'Frequently introduces fresh ideas and opportunities.',
      'Life together feels dynamic and surprising.',
      'Change is often welcomed rather than avoided.',
    ],
    question: 'Which relationship would you be more likely to pursue?',
  },
  {
    introduction: 'You have a strong connection with two people.',
    partnerA: [
      'Wants a deeply integrated relationship.',
      'Enjoys sharing experiences, decisions, and daily life.',
      'Places a high value on emotional closeness.',
      'The relationship feels highly connected.',
    ],
    partnerB: [
      'Values personal independence.',
      'Encourages individual goals and interests.',
      'Believes strong relationships can coexist with significant autonomy.',
      'The relationship feels supportive without requiring constant togetherness.',
    ],
    question: 'Which relationship would you be more likely to pursue?',
  },
] as const;

function Question({
  title,
  description,
  hint,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="ff-question">
      <legend>{title}</legend>
      {description && (
        <div className="ff-question-description">{description}</div>
      )}
      {hint && <p className="ff-hint">{hint}</p>}
      <div className="ff-options">{children}</div>
    </fieldset>
  );
}

function NumberInput(props: React.ComponentProps<typeof Input>) {
  return (
    <Input
      {...props}
      type="number"
      onWheel={(event) => {
        props.onWheel?.(event);
        if (!event.defaultPrevented) event.currentTarget.blur();
      }}
    />
  );
}

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- The focusable tooltip is inline inside an option label. */
function OptionLabel({ option }: { option: string }) {
  if (option !== AMERICAN_INDIAN_LABEL) return <span>{option}</span>;
  return (
    <span className="ff-option-copy">
      <span>{option}</span>
      <span
        className="ff-tooltip-trigger"
        role="button"
        tabIndex={0}
        aria-label={`${option}: ${AMERICAN_INDIAN_DESCRIPTION}`}
      >
        <Info aria-hidden="true" />
        <span className="ff-tooltip-bubble" role="tooltip">
          {AMERICAN_INDIAN_DESCRIPTION}
        </span>
      </span>
    </span>
  );
}
/* oxlint-enable jsx-a11y/prefer-tag-over-role */

const AutoAdvanceContext = createContext<((value: string) => void) | null>(
  null,
);

function Choices({
  options,
  value,
  onChange,
  multi = false,
  max,
  exclusive,
  singleColumn = false,
  twoColumn = false,
  cards = false,
}: {
  options: readonly string[];
  value?: AnswerValue;
  onChange: (value: string | string[]) => void;
  multi?: boolean;
  max?: number;
  exclusive?: string;
  singleColumn?: boolean;
  twoColumn?: boolean;
  cards?: boolean;
}) {
  const autoAdvance = useContext(AutoAdvanceContext);
  const idPrefix = useId();
  const selected = Array.isArray(value) ? value : [];
  const exclusiveSelected = Boolean(exclusive && selected.includes(exclusive));
  const isYesNo =
    !multi &&
    options.length === 2 &&
    options.includes('Yes') &&
    options.includes('No');
  const layoutClass = `ff-choice-grid ${singleColumn ? 'ff-single-column' : ''} ${twoColumn ? 'ff-two-column' : ''} ${isYesNo ? 'ff-yes-no' : ''} ${cards ? 'ff-selection-cards' : ''}`;
  if (multi)
    return (
      <div className={layoutClass}>
        {options.map((option, index) => {
          const active = selected.includes(option);
          const disabled = exclusiveSelected && option !== exclusive;
          return (
            <label
              htmlFor={`${idPrefix}-${index}`}
              className={`ff-choice ${active ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`}
              key={option}
            >
              <Checkbox
                id={`${idPrefix}-${index}`}
                checked={active}
                disabled={disabled}
                onCheckedChange={() => {
                  if (active)
                    return onChange(selected.filter((item) => item !== option));
                  if (exclusive && option === exclusive)
                    return onChange([option]);
                  const withoutExclusive = exclusive
                    ? selected.filter((item) => item !== exclusive)
                    : selected;
                  if (max && withoutExclusive.length >= max) return;
                  onChange([...withoutExclusive, option]);
                }}
              />
              <OptionLabel option={option} />
            </label>
          );
        })}
      </div>
    );
  return (
    <RadioGroup
      value={typeof value === 'string' ? value : ''}
      onValueChange={(nextValue) => {
        onChange(nextValue);
        autoAdvance?.(nextValue);
      }}
      className={layoutClass}
    >
      {options.map((option, index) => (
        <label
          htmlFor={`${idPrefix}-${index}`}
          className={`ff-choice ${value === option ? 'is-selected' : ''}`}
          key={option}
        >
          <RadioGroupItem id={`${idPrefix}-${index}`} value={option} />
          <OptionLabel option={option} />
        </label>
      ))}
    </RadioGroup>
  );
}

function TradeoffScale({
  value,
  onChange,
}: {
  value?: AnswerValue;
  onChange: (value: string) => void;
}) {
  const selectedIndex =
    typeof value === 'string' ? responseScale.indexOf(value) : -1;
  const sliderValue = selectedIndex >= 0 ? selectedIndex : 3;

  return (
    <fieldset className="ff-tradeoff-response">
      <legend className="ff-visually-hidden">
        Choose the response that most closely reflects what you would do.
      </legend>
      <div className="ff-slider-control">
        <div className="ff-slider-wrap">
          <div className="ff-slider-dots" aria-hidden="true">
            {responseScale.map((option, index) => (
              <span
                className={selectedIndex === index ? 'is-selected' : ''}
                key={option}
              />
            ))}
          </div>
          <input
            className={`ff-decision-slider ${selectedIndex >= 0 ? 'has-value' : ''}`}
            type="range"
            min="0"
            max="6"
            step="1"
            value={sliderValue}
            aria-label="Partner preference"
            aria-valuetext={
              selectedIndex >= 0
                ? responseScale[selectedIndex]
                : 'No choice selected'
            }
            onChange={(event) =>
              onChange(responseScale[Number(event.currentTarget.value)])
            }
          />
        </div>
        <div className="ff-slider-labels">
          {responseScale.map((option, index) => (
            <button
              type="button"
              className={selectedIndex === index ? 'is-selected' : ''}
              key={option}
              onClick={() => onChange(option)}
            >
              <span className="ff-slider-label-short">
                {responseScaleLabels[index]}
              </span>
              <span className="ff-slider-label-full">{option}</span>
            </button>
          ))}
        </div>
      </div>
    </fieldset>
  );
}

function HeightFields({
  prefix,
  answers,
  setAnswer,
  startAtZero = false,
  disabled = false,
}: {
  prefix: string;
  answers: Answers;
  setAnswer: (key: string, value: AnswerValue) => void;
  startAtZero?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="ff-inline-fields">
      <label htmlFor={`${prefix}-feet`}>
        <span>Feet</span>
        <NumberInput
          id={`${prefix}-feet`}
          type="number"
          min="3"
          max="8"
          inputMode="numeric"
          disabled={disabled}
          value={(answers[`${prefix}Feet`] as string) || ''}
          onChange={(event) => setAnswer(`${prefix}Feet`, event.target.value)}
          placeholder={startAtZero ? '0' : undefined}
        />
      </label>
      <label htmlFor={`${prefix}-inches`}>
        <span>Inches</span>
        <NumberInput
          id={`${prefix}-inches`}
          type="number"
          min="0"
          max="11"
          inputMode="numeric"
          disabled={disabled}
          value={(answers[`${prefix}Inches`] as string) || ''}
          onChange={(event) => setAnswer(`${prefix}Inches`, event.target.value)}
          placeholder={startAtZero ? '0' : undefined}
        />
      </label>
    </div>
  );
}

function Allocator({
  items,
  value,
  onChange,
  cardLayout = false,
  compact = false,
}: {
  items: string[];
  value: Points;
  onChange: (value: Points) => void;
  cardLayout?: boolean;
  compact?: boolean;
}) {
  const total = items.reduce((sum, item) => sum + (value[item] ?? 0), 0);
  const changeItem = (item: string, change: number) => {
    const next = { ...value };
    const current = next[item] ?? 0;
    const maximum = 100 - (total - current);
    const nextValue = Math.max(0, Math.min(maximum, current + change));
    if (nextValue === 0) delete next[item];
    else next[item] = nextValue;
    onChange(next);
  };
  const setItemPoints = (item: string, input: string) => {
    const next = { ...value };
    if (input === '') {
      delete next[item];
      onChange(next);
      return;
    }

    const amount = Number(input);
    if (!Number.isInteger(amount) || amount < 0) return;

    const maximum = Math.max(0, 100 - (total - (value[item] ?? 0)));
    const nextValue = Math.min(maximum, amount);
    if (nextValue === 0) delete next[item];
    else next[item] = nextValue;
    onChange(next);
  };

  return (
    <div
      className={`ff-allocator ${cardLayout ? 'ff-allocator-cards' : ''} ${compact ? 'ff-allocator-compact' : ''}`}
    >
      <div
        className={`ff-points ${total === 100 ? 'is-complete' : total > 100 ? 'is-over' : ''}`}
        aria-live="polite"
      >
        {compact && (
          <span
            className="ff-points-fill"
            style={{ width: `${Math.min(100, total)}%` }}
            aria-hidden="true"
          />
        )}
        <strong>
          {total === 100 && <Check aria-hidden="true" />}
          {total}/100 points allocated · {Math.max(0, 100 - total)} points
          remaining
        </strong>
      </div>
      {items.map((item) => (
        <div className="ff-trait" key={item}>
          <span className="ff-trait-name">{item}</span>
          <div className="ff-point-controls">
            <button
              type="button"
              aria-label={`Remove one point from ${item}`}
              onClick={() => changeItem(item, -1)}
              disabled={(value[item] ?? 0) === 0}
            >
              <Minus aria-hidden="true" />
            </button>
            <NumberInput
              aria-label={`${item} points`}
              className="ff-point-value"
              inputMode="numeric"
              min={0}
              max={Math.max(0, 100 - (total - (value[item] ?? 0)))}
              step={1}
              placeholder="0"
              value={value[item] ?? ''}
              onChange={(event) => setItemPoints(item, event.target.value)}
            />
            <button
              type="button"
              aria-label={`Add one point to ${item}`}
              onClick={() => changeItem(item, 1)}
              disabled={total >= 100}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

const summaryGroups: Array<[string, Array<[string, string]>]> = [
  [
    "Let's Start with You",
    [
      ['age', 'Age'],
      ['height', 'Height'],
      ['gender', 'Gender identity'],
      ['genderOther', 'Gender self-description'],
      ['genderAlign', 'Gender identity aligns with assigned sex at birth'],
      ['race', 'Race/ethnicity'],
      ['education', 'Education'],
      ['religion', 'Religion or spiritual practice'],
      ['religionOther', 'Religion or spiritual practice (Other)'],
      ['politics', 'Political views'],
      ['children', 'Has children'],
      ['futureChildren', 'Wants children in the future'],
      ['alcohol', 'Alcohol use'],
      ['nicotine', 'Nicotine use'],
      ['nicotineTypes', 'Nicotine products'],
      ['cannabis', 'Cannabis use'],
      ['cannabisTypes', 'Cannabis forms'],
      ['exercise', 'Exercise habits'],
      ['lifeValues', 'Five core values'],
      ['pets', 'Has pets'],
      ['petTypes', 'Pets'],
      ['petOther', 'Other pet'],
    ],
  ],
  [
    'How You See Yourself',
    [
      ...identityDimensions.map(
        (dimension) =>
          [
            identityAnswerKey(dimension),
            `${dimension.first} or ${dimension.second}`,
          ] as [string, string],
      ),
      ['definingQualities', 'Descriptions that feel central to who you are'],
    ],
  ],
  [
    'Your Dating Pool',
    [
      ['ageRange', 'Age range'],
      ['heightRange', 'Height range'],
      ['dateGender', 'Genders considered'],
      ['dateGenderOther', 'Other gender considered'],
      ['dateRace', 'Racial/ethnic groups considered'],
      ['dateReligion', 'Religions/worldviews considered'],
      ['datePolitics', 'Political viewpoints considered'],
      ['datePoliticsOther', 'Other political outlook considered'],
      ['dateEducation', 'Education levels considered'],
      ['dateChildren', 'Would date someone with children'],
      ['partnerChildren', 'Partner should want children'],
      ['dateAlcohol', 'Alcohol-use habits considered'],
      ['dateNicotine', 'Nicotine-use habits considered'],
      ['dateCannabis', 'Cannabis-use habits considered'],
      ['dateExercise', 'Exercise habits considered'],
      ['datePets', 'Pet situations considered'],
    ],
  ],
  [
    'What Are You Flexible About?',
    [
      ['flexibilityFirmSummary', 'Firm boundaries'],
      ['flexibilityStrongSummary', 'Strong preferences'],
      ['flexibilityFlexibleSummary', 'Flexible preferences'],
    ],
  ],
  ['What Matters Most', [['partnerPoints', 'Ideal-partner allocation']]],
  [
    'If You Could Keep…',
    [
      ['keep5', 'Five essential traits'],
      ['keep3', 'Three essential traits'],
      ['keep1', 'Single essential trait'],
    ],
  ],
  [
    'Who Would You Choose',
    [
      ['scenario0', 'Challenge 1'],
      ['scenario1', 'Challenge 2'],
      ['scenario2', 'Challenge 3'],
      ['scenario3', 'Challenge 4'],
      ['scenario4', 'Challenge 5'],
      ['scenario5', 'Challenge 6'],
    ],
  ],
  [
    'What Draws People to You?',
    [['chooseMe', 'Three qualities most likely to draw someone toward you']],
  ],
];

const pdfQuestionLabels: Record<string, string> = {
  age: 'What is your age?',
  height: 'What is your height?',
  gender: 'What is your gender identity?',
  genderOther: 'Please specify your gender identity.',
  genderAlign:
    'Does your current gender identity align with your assigned sex at birth?',
  race: 'What is your race and or ethnicity?',
  education: 'What is the highest level of education you have completed?',
  religion:
    'How would you describe your religion, spiritual practice, and or worldview?',
  religionOther:
    'Please specify your religion, spiritual practice, or worldview.',
  politics: 'Which statement best reflects your overall political outlook?',
  children: 'Do you have children?',
  futureChildren: 'Would you want children in the future?',
  alcohol: 'How do you currently use alcohol?',
  nicotine: 'Do you currently use nicotine products?',
  nicotineTypes: 'Which nicotine products do you use?',
  cannabis: 'Do you use cannabis?',
  cannabisTypes: 'Which cannabis products do you use?',
  exercise: 'How would you describe your current exercise habits?',
  lifeValues:
    'Below is a list of common life values. Select the five values that are most important to you and that most strongly influence how you live your life.',
  pets: 'Do you currently have pets?',
  petTypes: 'What pets do you have?',
  petOther: 'Please specify your other pet.',
  ageRange: 'What age range would you consider dating?',
  heightRange: 'What height range would you consider dating?',
  dateGender: 'What genders would you consider dating?',
  dateGenderOther: 'Please specify the other gender you would consider dating.',
  dateRace: 'Which racial/ethnic groups would you consider dating people from?',
  raceImportance:
    'How important is racial/ethnic background to you when choosing a partner?',
  dateReligion:
    'Which religious, spiritual, and or worldview identities would you consider in a dating partner?',
  religionImportance:
    'How important is a potential partner’s religion, spirituality, or worldview when deciding whether to date them?',
  datePolitics: 'Which political outlooks would you consider in a partner?',
  datePoliticsOther: 'Please specify the other political outlook.',
  dateEducation:
    'What education levels would you consider in a potential partner?',
  dateChildren: 'Would you date someone with children?',
  partnerChildren:
    'Are you looking for someone who wants children in the future?',
  dateAlcohol: 'Which alcohol use habits would you consider in a partner?',
  alcoholImportance:
    'How important is a potential partner’s alcohol use habits?',
  dateNicotine: 'Which nicotine use habits would you consider in a partner?',
  nicotineImportance:
    'How important is a potential partner’s nicotine use habits?',
  dateCannabis: 'Which cannabis use habits would you consider in a partner?',
  cannabisImportance:
    'How important is a potential partner’s cannabis use habits?',
  dateExercise: 'What exercise habits would you consider in a partner?',
  exerciseImportance:
    'How important are a potential partner’s exercise habits?',
  datePets: 'Which pet ownership situations would you consider in a partner?',
  petsImportance:
    "How important is a potential partner's pet ownership situation when deciding whether to date them?",
  definingQualities:
    'Which three descriptions feel most central to how you understand yourself?',
  flexibilityFirmSummary: 'Which Dating Pool categories are firm boundaries?',
  flexibilityStrongSummary:
    'Which Dating Pool categories are strong preferences?',
  flexibilityFlexibleSummary:
    'Which Dating Pool categories are flexible preferences?',
  partnerPoints:
    'Distribute 100 points across the qualities based on their importance in your ideal long-term partner.',
  chooseMe:
    'Imagine someone is getting to know you. Which three qualities do you believe are most likely to draw them toward you?',
  keep5:
    'Round 1: Keep Five - Imagine you can guarantee only five of the following qualities in a future partner. Select the five qualities you would keep.',
  keep3:
    'Round 2: Keep Three - Choose the three previously selected qualities that would be hardest to give up.',
  keep1:
    'Round 3: Keep One - Select the single quality you would keep if all others were uncertain.',
};

function pdfQuestionLabel(key: string, fallback: string) {
  if (key.startsWith('identity-')) {
    const dimension = identityDimensions.find(
      (item) => identityAnswerKey(item) === key,
    );
    if (dimension)
      return `Which is more like you: ${dimension.first} or ${dimension.second}?`;
  }
  if (key.startsWith('scenario')) {
    const index = Number(key.replace('scenario', ''));
    const scenario = scenarios[index];
    if (scenario)
      return `${scenario.introduction} Partner A: ${scenario.partnerA.join(' ')} Partner B: ${scenario.partnerB.join(' ')} ${scenario.question}`;
  }
  return pdfQuestionLabels[key] || fallback;
}

function valueText(value: AnswerValue | undefined) {
  if (!value || (Array.isArray(value) && value.length === 0))
    return 'Not answered';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object')
    return Object.entries(value)
      .map(([key, number]) => `${key}: ${number}`)
      .join(' · ');
  return value;
}

function prepareSummaryAnswers(answers: Answers) {
  const prepared = { ...answers };
  const scalar = (key: string, fallback: string) =>
    typeof answers[key] === 'string' ? answers[key] : fallback;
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

function pdfSections(answers: Answers): PdfSection[] {
  const prepared = prepareSummaryAnswers(answers);
  return summaryGroups.map(([title, rows]) => ({
    title,
    rows: rows
      .filter(([key]) => shouldIncludeFriendsFirstPdfResponse(key, answers))
      .map(([key, label]) => ({
        label: pdfQuestionLabel(key, label),
        value: valueText(prepared[key]),
      })),
  }));
}

function ReviewSummary({
  answers,
  printable = false,
}: {
  answers: Answers;
  printable?: boolean;
}) {
  const prepared = prepareSummaryAnswers(answers);
  return (
    <div className={printable ? 'ff-print-summary' : 'ff-review'}>
      {printable && (
        <div className="ff-print-title">
          <FriendsFirstLogo variant="print" />
          <p>
            Private response summary ·{' '}
            <span suppressHydrationWarning>
              {new Date().toLocaleDateString()}
            </span>
          </p>
        </div>
      )}
      {summaryGroups.map(([title, rows]) => (
        <section className="ff-review-section" key={title}>
          <h3>{title}</h3>
          <dl>
            {rows.map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{valueText(prepared[key])}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

function FriendsFirstLogo({
  variant,
  className = '',
  heading = false,
}: {
  variant: 'hero' | 'compact' | 'card' | 'print';
  className?: string;
  heading?: boolean;
}) {
  const Wordmark = heading ? 'h1' : 'span';
  return (
    <div
      className={`ff-logo ff-logo--${variant} ${className}`.trim()}
      aria-label="Friends First"
    >
      <span className="ff-logo-arch" aria-hidden="true" />
      <Wordmark className="ff-logo-wordmark">
        <strong>Friends</strong> <span>First</span>
      </Wordmark>
    </div>
  );
}

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- The custom progress bars include accessible values and labels. */
function ArchetypeResults({
  result,
  onBack,
  onReview,
  onDownload,
}: {
  result: ArchetypeResult;
  onBack: () => void;
  onReview: () => void;
  onDownload: () => void;
}) {
  const primaryArchetype = result.archetypes[0];
  const profile = archetypeProfiles[primaryArchetype.name];
  return (
    <section className="ff-archetype-page">
      <header className="ff-archetype-heading">
        <p className="ff-archetype-eyebrow">Your relationship archetype</p>
        <h1>What primarily drives your relationship decisions?</h1>
        <p>
          Your result reflects the priorities, trade-offs, and essential
          qualities you selected throughout Friends First.
        </p>
      </header>

      <section className="ff-archetype-result-card">
        <p className="ff-archetype-result-type">Your relationship archetype</p>
        <h2>{primaryArchetype.name}</h2>
        <div className="ff-archetype-motivation">
          <strong>Core Motivation</strong>
          <p>{profile.coreMotivation}</p>
        </div>
      </section>

      <section className="ff-dimension-panel">
        <div className="ff-dimension-heading">
          <h2>Dimension Profile</h2>
          <p>
            Each score shows how strongly that relationship priority influenced
            your answers. A lower score is not negative—it simply means that
            priority played a smaller role in your choices. The scores are
            independent and do not add up to 100.
          </p>
        </div>
        <div className="ff-dimension-list">
          {dimensions.map((dimension) => {
            const score = Math.max(
              0,
              Math.min(100, result.dimensions[dimension]),
            );
            return (
              <div className="ff-dimension" key={dimension}>
                <div>
                  <strong>{dimension}</strong>
                  <span>{Math.round(score)}</span>
                </div>
                <div
                  className="ff-dimension-track"
                  role="progressbar"
                  aria-label={`${dimension} score`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(score)}
                >
                  <span style={{ width: `${score}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="ff-archetype-profile-card">
        <h2>About This Archetype</h2>
        <div className="ff-archetype-description">
          {profile.description.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="ff-archetype-profile-grid">
          <section>
            <h3>Strengths</h3>
            <ul>
              {profile.strengths.map((strength) => (
                <li key={strength}>{strength}</li>
              ))}
            </ul>
          </section>
          <section>
            <h3>Potential Blind Spots</h3>
            <ul>
              {profile.blindSpots.map((blindSpot) => (
                <li key={blindSpot}>{blindSpot}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="ff-archetype-drivers">
          <h3>Primary Drivers</h3>
          <ol>
            {profile.drivers.map((driver) => (
              <li key={driver}>{driver}</li>
            ))}
          </ol>
        </section>
      </section>

      <div className="ff-archetype-actions">
        <Button size="lg" onClick={onReview}>
          Review My Responses
        </Button>
        <Button size="lg" variant="outline" onClick={onDownload}>
          <FileDown /> Download PDF
        </Button>
        <button type="button" onClick={onBack}>
          Back to completion
        </button>
      </div>
    </section>
  );
}
/* oxlint-enable jsx-a11y/prefer-tag-over-role */

function validNumber(value: AnswerValue | undefined, min: number, max: number) {
  if (value === undefined || value === '') return false;
  const number = Number(value);
  return Number.isInteger(number) && number >= min && number <= max;
}
function hasList(value: AnswerValue | undefined, count = 1) {
  return Array.isArray(value) && value.length >= count;
}
function hasText(value: AnswerValue | undefined) {
  return typeof value === 'string' && value.trim().length > 0;
}

const flexibilityCategories = [
  ['Height', 'heightPreference', 'No'],
  ['Race/Ethnicity', 'dateRace', 'People of any racial/ethnic group'],
  [
    'Politics',
    'datePolitics',
    "My partner's political outlook is not important to me",
  ],
  [
    'Religion/Worldview',
    'dateReligion',
    'Any religion, spirituality, or worldview',
  ],
  ['Education', 'dateEducation', 'Any education level'],
  ['Alcohol', 'dateAlcohol', 'Any alcohol-use habit'],
  ['Nicotine', 'dateNicotine', 'Any nicotine-use habit'],
  ['Cannabis', 'dateCannabis', 'Any cannabis-use habit'],
  ['Exercise', 'dateExercise', 'Any exercise habit'],
  ['Pets', 'datePets', 'Any pet ownership situation'],
] as const;

function heightRangeText(answers: Answers) {
  if (answers.heightPreference === 'No') return 'No preference';
  if (!answers.minHeightFeet && !answers.maxHeightFeet) return 'Not answered';
  const scalar = (key: string, fallback: string) =>
    typeof answers[key] === 'string' ? answers[key] : fallback;
  return `${scalar('minHeightFeet', '—')} ft ${scalar('minHeightInches', '0')} in to ${scalar('maxHeightFeet', '—')} ft ${scalar('maxHeightInches', '0')} in`;
}

function flexibilityDetails(answers: Answers) {
  return flexibilityCategories.map(([category, key, unrestricted]) => {
    const value = answers[key];
    const isUnrestricted = Array.isArray(value)
      ? value.includes(unrestricted)
      : value === unrestricted;
    let response =
      category === 'Height' ? heightRangeText(answers) : valueText(value);
    if (
      category === 'Politics' &&
      Array.isArray(value) &&
      value.includes('Other') &&
      hasText(answers.datePoliticsOther)
    )
      response = `${response} (${answers.datePoliticsOther as string})`;
    return { category, response, isUnrestricted };
  });
}

function flexibilitySummary(answers: Answers) {
  const firm = ((answers.flexFirm as string[]) || []).filter(
    (item) => item !== 'None of these',
  );
  const strong = ((answers.flexStrong as string[]) || []).filter(
    (item) => item !== 'None of these',
  );
  return flexibilityDetails(answers).map((item) => ({
    ...item,
    classification: item.isUnrestricted
      ? 'Flexible'
      : firm.includes(item.category)
        ? 'Firm'
        : strong.includes(item.category)
          ? 'Strong'
          : 'Flexible',
  }));
}
function pointsTotal(value: AnswerValue | undefined) {
  return Object.values((value || {}) as Points).reduce(
    (sum, number) => sum + number,
    0,
  );
}

function migrateSavedAnswers(saved: Answers) {
  const migrated = { ...saved };
  if (migrated.identityModuleVersion !== IDENTITY_MODULE_VERSION) {
    for (const key of Object.keys(migrated)) {
      if (key.startsWith('strength-') || key.startsWith('identity-'))
        delete migrated[key];
    }
    delete migrated.definingQualities;
    migrated.identityModuleVersion = IDENTITY_MODULE_VERSION;
  }
  if (!hasText(migrated.heightPreference)) {
    if (migrated.heightNoPreference === 'No preference')
      migrated.heightPreference = 'No';
    else if (hasText(migrated.minHeightFeet) || hasText(migrated.maxHeightFeet))
      migrated.heightPreference = 'Yes';
  }
  if (Array.isArray(migrated.dateEducation)) {
    migrated.dateEducation = (migrated.dateEducation as string[]).map(
      (value) => (value === 'No preference' ? 'Any education level' : value),
    );
  }
  if (Array.isArray(migrated.dateExercise)) {
    migrated.dateExercise = (migrated.dateExercise as string[]).map((value) =>
      value === 'Any activity level' ? 'Any exercise habit' : value,
    );
  }
  if (migrated.scenarioSetVersion !== SCENARIO_SET_VERSION) {
    const shiftedResponses = [
      migrated.scenario3,
      migrated.scenario4,
      migrated.scenario5,
    ];
    for (let index = 2; index < scenarios.length; index += 1) {
      const response = shiftedResponses[index - 2];
      if (response === undefined) delete migrated[`scenario${index}`];
      else migrated[`scenario${index}`] = response;
    }
    migrated.scenarioSetVersion = SCENARIO_SET_VERSION;
  }
  if (migrated.partnerPoints && !Array.isArray(migrated.partnerPoints)) {
    migrated.partnerPoints = Object.fromEntries(
      partnerTraits
        .filter((trait) =>
          Object.hasOwn(migrated.partnerPoints as Points, trait),
        )
        .map((trait) => [trait, (migrated.partnerPoints as Points)[trait]]),
    );
  }
  for (let index = 0; index < scenarios.length; index += 1) {
    const key = `scenario${index}`;
    const response = migrated[key];
    if (typeof response === 'string' && legacyTradeoffResponses[response])
      migrated[key] = legacyTradeoffResponses[response];
  }
  for (const key of ['race', 'dateRace']) {
    if (Array.isArray(migrated[key])) {
      migrated[key] = (migrated[key] as string[]).map((value) =>
        value === LEGACY_AMERICAN_INDIAN_VALUE ? AMERICAN_INDIAN_LABEL : value,
      );
    }
  }
  if (Array.isArray(migrated.petTypes)) {
    migrated.petTypes = (migrated.petTypes as string[]).map((value) =>
      value === 'Reptiles' ? 'Reptile(s)' : value,
    );
  }
  if (migrated.religion === 'Spiritual but not Religious')
    migrated.religion = 'Spiritual but not religious';
  if (Array.isArray(migrated.dateReligion)) {
    migrated.dateReligion = (migrated.dateReligion as string[])
      .map((value) =>
        value === 'Spiritual but not Religious'
          ? 'Spiritual but not religious'
          : value,
      )
      .filter((value) => considerationReligionOptions.includes(value));
  }
  if (!politicalOptions.includes(migrated.politics as string))
    delete migrated.politics;
  if (Array.isArray(migrated.datePolitics)) {
    migrated.datePolitics = (migrated.datePolitics as string[]).filter(
      (value) => considerationPoliticalOptions.includes(value),
    );
  }
  for (const key of [
    'raceImportance',
    'religionImportance',
    'politicsImportance',
    'alcoholImportance',
    'nicotineImportance',
    'cannabisImportance',
    'exerciseImportance',
    'petsImportance',
  ]) {
    if (migrated[key] === 'No Preference') migrated[key] = 'Not Important';
  }
  if (!hasText(migrated.religion)) {
    if (
      migrated.agnosticAtheist === 'Agnostic' ||
      migrated.agnosticAtheist === 'Atheist'
    )
      migrated.religion = migrated.agnosticAtheist;
    if (migrated.agnosticAtheist === 'Neither')
      migrated.religion = 'Nothing in particular';
  }
  delete migrated.religionPractice;
  delete migrated.agnosticAtheist;
  delete migrated.dateReligionPractice;
  return migrated;
}

const aboutScreens = [
  'Basics',
  'Basics',
  'Identity',
  'Identity',
  'Identity',
  'Identity',
  'Identity',
  'Identity',
  'Lifestyle',
  'Lifestyle',
  'Lifestyle',
  'Lifestyle',
  'Lifestyle',
  'Family & Pets',
  'Family & Pets',
  'Family & Pets',
] as const;

const aboutSections = [
  'Basics',
  'Identity',
  'Lifestyle',
  'Family & Pets',
] as const;

const considerationSections = [
  'Basics',
  'Identity',
  'Lifestyle',
  'Family & Pets',
] as const;

const considerationScreens = [
  'Basics',
  'Basics',
  'Identity',
  'Identity',
  'Identity',
  'Identity',
  'Basics',
  'Family & Pets',
  'Family & Pets',
  'Lifestyle',
  'Lifestyle',
  'Lifestyle',
  'Lifestyle',
  'Family & Pets',
] as const;

function aboutScreenComplete(index: number, answers: Answers) {
  const nicotineOkay =
    answers.nicotine === 'No' || hasList(answers.nicotineTypes);
  const cannabisOkay =
    answers.cannabis === 'No' || hasList(answers.cannabisTypes);
  const petsOkay =
    answers.pets === 'No' ||
    (hasList(answers.petTypes) &&
      (!(answers.petTypes as string[]).includes('Other') ||
        hasText(answers.petOther)));
  const religionOkay =
    religionOptions.includes(answers.religion as string) &&
    (answers.religion !== 'Other' || hasText(answers.religionOther));
  return (
    [
      validNumber(answers.age, 20, 100),
      validNumber(answers.heightFeet, 3, 8) &&
        validNumber(answers.heightInches, 0, 11),
      hasText(answers.gender) &&
        (answers.gender !== 'Prefer to Self-describe' ||
          hasText(answers.genderOther)),
      hasText(answers.genderAlign),
      hasList(answers.race),
      hasText(answers.education),
      religionOkay,
      hasText(answers.politics),
      hasText(answers.alcohol),
      hasText(answers.nicotine) && nicotineOkay,
      hasText(answers.cannabis) && cannabisOkay,
      hasText(answers.exercise),
      hasList(answers.lifeValues, 5) &&
        (answers.lifeValues as string[]).length === 5,
      hasText(answers.children),
      hasText(answers.futureChildren),
      hasText(answers.pets) && petsOkay,
    ][index] ?? false
  );
}

function considerationScreenComplete(index: number, answers: Answers) {
  const minAge = Number(answers.minAge),
    maxAge = Number(answers.maxAge);
  const minHeight =
    Number(answers.minHeightFeet) * 12 + Number(answers.minHeightInches);
  const maxHeight =
    Number(answers.maxHeightFeet) * 12 + Number(answers.maxHeightInches);
  const screenCompletions = [
    validNumber(answers.minAge, 20, 100) &&
      validNumber(answers.maxAge, 20, 100) &&
      maxAge >= minAge,
    answers.heightPreference === 'No' ||
      (answers.heightPreference === 'Yes' &&
        validNumber(answers.minHeightFeet, 3, 8) &&
        validNumber(answers.minHeightInches, 0, 11) &&
        validNumber(answers.maxHeightFeet, 3, 8) &&
        validNumber(answers.maxHeightInches, 0, 11) &&
        maxHeight >= minHeight),
    hasList(answers.dateGender) &&
      (!(answers.dateGender as string[]).includes('Other') ||
        hasText(answers.dateGenderOther)),
    hasList(answers.dateRace),
    hasList(answers.dateReligion),
    hasList(answers.datePolitics) &&
      (!(answers.datePolitics as string[]).includes('Other') ||
        hasText(answers.datePoliticsOther)),
    hasList(answers.dateEducation),
    hasText(answers.dateChildren),
    hasText(answers.partnerChildren),
    hasList(answers.dateAlcohol),
    hasList(answers.dateNicotine),
    hasList(answers.dateCannabis),
    hasList(answers.dateExercise),
    hasList(answers.datePets),
  ];
  return screenCompletions[index] ?? false;
}

function strengthScreenComplete(index: number, answers: Answers) {
  if (index === 0) return true;
  if (index === 1)
    return identityDimensions.every((dimension) =>
      hasText(answers[identityAnswerKey(dimension)]),
    );
  const definingQualities = (answers.definingQualities as string[]) || [];
  return definingQualities.length === 3;
}

function flexibilityComplete(answers: Answers) {
  const constrained = flexibilityDetails(answers).filter(
    (item) => !item.isUnrestricted,
  );
  if (constrained.length === 0) return true;
  return hasList(answers.flexFirm) && hasList(answers.flexStrong);
}

function moduleComplete(module: number, answers: Answers) {
  if (module === 1)
    return aboutScreens.every((_, index) =>
      aboutScreenComplete(index, answers),
    );
  if (module === 2)
    return (
      strengthScreenComplete(1, answers) && strengthScreenComplete(2, answers)
    );
  if (module === 3)
    return considerationScreens.every((_, index) =>
      considerationScreenComplete(index, answers),
    );
  if (module === 4) return flexibilityComplete(answers);
  if (module === 5) return pointsTotal(answers.partnerPoints) === 100;
  if (module === 6)
    return (
      hasList(answers.keep5, 5) &&
      (answers.keep5 as string[]).length === 5 &&
      hasList(answers.keep3, 3) &&
      (answers.keep3 as string[]).length === 3 &&
      hasText(answers.keep1) &&
      (answers.keep3 as string[]).includes(answers.keep1 as string)
    );
  if (module === 7)
    return [0, 1, 2, 3, 4, 5].every((index) =>
      hasText(answers[`scenario${index}`]),
    );
  if (module === 8)
    return (
      hasList(answers.chooseMe, 3) &&
      (answers.chooseMe as string[]).length === 3
    );
  return true;
}

function AboutYouScreen({
  index,
  answers,
  setAnswer,
}: {
  index: number;
  answers: Answers;
  setAnswer: (key: string, value: AnswerValue) => void;
}) {
  const screens = [
    <Question key="age" title="What is your age?">
      <NumberInput
        type="number"
        min="20"
        max="100"
        inputMode="numeric"
        value={(answers.age as string) || ''}
        onChange={(event) => setAnswer('age', event.target.value)}
      />
    </Question>,
    <Question key="height" title="What is your height?">
      <HeightFields prefix="height" answers={answers} setAnswer={setAnswer} />
    </Question>,
    <div key="gender" className="ff-stack">
      <Question title="What is your gender identity?">
        <Choices
          options={[
            'Woman',
            'Man',
            'Non-binary',
            'Prefer to Self-describe',
            'Prefer not to say',
          ]}
          value={answers.gender}
          onChange={(value) => setAnswer('gender', value)}
        />
      </Question>
      {answers.gender === 'Prefer to Self-describe' && (
        <div className="ff-follow-up">
          <Question title="Please specify">
            <Input
              value={(answers.genderOther as string) || ''}
              onChange={(event) => setAnswer('genderOther', event.target.value)}
            />
          </Question>
        </div>
      )}
    </div>,
    <Question
      key="align"
      title="Does your current gender identity align with your assigned sex at birth?"
    >
      <Choices
        options={['Yes', 'No', 'Prefer not to say']}
        value={answers.genderAlign}
        onChange={(value) => setAnswer('genderAlign', value)}
      />
    </Question>,
    <Question
      key="race"
      title="What is your race and or ethnicity?"
      hint="Select all that apply."
    >
      <Choices
        options={raceOptions}
        value={answers.race}
        onChange={(value) => setAnswer('race', value)}
        multi
        singleColumn
      />
    </Question>,
    <Question
      key="education"
      title="What is the highest level of education you have completed?"
    >
      <Choices
        options={educationOptions}
        value={answers.education}
        onChange={(value) => setAnswer('education', value)}
        singleColumn
      />
    </Question>,
    <div key="religion" className="ff-stack ff-religion-question">
      <Question title="How would you describe your religion, spiritual practice, and or worldview?">
        <Choices
          options={religionOptions}
          value={answers.religion}
          onChange={(value) => setAnswer('religion', value)}
          twoColumn
        />
      </Question>
      {answers.religion === 'Other' && (
        <div className="ff-follow-up">
          <Question title="Please specify.">
            <Input
              value={(answers.religionOther as string) || ''}
              onChange={(event) =>
                setAnswer('religionOther', event.target.value)
              }
            />
          </Question>
        </div>
      )}
    </div>,
    <Question
      key="politics"
      title="Which statement best reflects your overall political outlook?"
      description="Select the option that most closely aligns with your views."
    >
      <Choices
        options={politicalOptions}
        value={answers.politics}
        onChange={(value) => setAnswer('politics', value)}
        singleColumn
      />
    </Question>,
    <Question key="alcohol" title="How do you currently use alcohol?">
      <Choices
        options={[
          'Do not drink',
          'Occasionally drink',
          'Social drinker',
          'Frequent drinker',
        ]}
        value={answers.alcohol}
        onChange={(value) => setAnswer('alcohol', value)}
      />
    </Question>,
    <div key="nicotine" className="ff-stack">
      <Question title="Do you currently use nicotine products?">
        <Choices
          options={frequencyOptions}
          value={answers.nicotine}
          onChange={(value) => setAnswer('nicotine', value)}
        />
      </Question>
      {answers.nicotine && answers.nicotine !== 'No' && (
        <div className="ff-follow-up">
          <Question
            title="Which nicotine products do you use?"
            hint="Select all that apply."
          >
            <Choices
              options={[
                'Cigarettes',
                'Cigars',
                'Vapes/E-cigarettes',
                'Hookah',
                'Other',
              ]}
              value={answers.nicotineTypes}
              onChange={(value) => setAnswer('nicotineTypes', value)}
              multi
              singleColumn
            />
          </Question>
        </div>
      )}
    </div>,
    <div key="cannabis" className="ff-stack">
      <Question title="Do you use cannabis?">
        <Choices
          options={frequencyOptions}
          value={answers.cannabis}
          onChange={(value) => setAnswer('cannabis', value)}
        />
      </Question>
      {answers.cannabis && answers.cannabis !== 'No' && (
        <div className="ff-follow-up">
          <Question
            title="Which cannabis products do you use?"
            hint="Select all that apply."
          >
            <Choices
              options={['Smoking', 'Vaping', 'Edibles', 'Other']}
              value={answers.cannabisTypes}
              onChange={(value) => setAnswer('cannabisTypes', value)}
              multi
            />
          </Question>
        </div>
      )}
    </div>,
    <Question
      key="exercise"
      title="How would you describe your current exercise habits?"
    >
      <Choices
        options={[
          'Rarely or never exercise',
          'Exercise 1–2 times per week',
          'Exercise 3–4 times per week',
          'Exercise 5+ times per week',
          'Competitive athlete',
        ]}
        value={answers.exercise}
        onChange={(value) => setAnswer('exercise', value)}
        singleColumn
      />
    </Question>,
    <Question
      key="life-values"
      title="Below is a list of common life values."
      description="Select the five values that are most important to you and that most strongly influence how you live your life."
      hint={`${((answers.lifeValues as string[]) || []).length} of 5 selected`}
    >
      <Choices
        options={lifeValues}
        value={answers.lifeValues}
        onChange={(value) => setAnswer('lifeValues', value)}
        multi
        max={5}
        twoColumn
      />
    </Question>,
    <Question key="children" title="Do you have children?">
      <Choices
        options={['Yes', 'No']}
        value={answers.children}
        onChange={(value) => setAnswer('children', value)}
      />
    </Question>,
    <Question
      key="future-children"
      title="Would you want children in the future?"
    >
      <Choices
        options={['Yes', 'No', 'Depends']}
        value={answers.futureChildren}
        onChange={(value) => setAnswer('futureChildren', value)}
      />
    </Question>,
    <div key="pets" className="ff-stack">
      <Question title="Do you currently have pets?">
        <Choices
          options={['Yes', 'No']}
          value={answers.pets}
          onChange={(value) => setAnswer('pets', value)}
        />
      </Question>
      {answers.pets === 'Yes' && (
        <div className="ff-follow-up">
          <Question
            title="What pets do you have?"
            hint="Select all that apply."
          >
            <Choices
              options={[
                'Dog(s)',
                'Cat(s)',
                'Bird(s)',
                'Fish',
                'Reptile(s)',
                'Small mammals',
                'Other',
              ]}
              value={answers.petTypes}
              onChange={(value) => setAnswer('petTypes', value)}
              multi
              singleColumn
            />
          </Question>
          {((answers.petTypes as string[]) || []).includes('Other') && (
            <Question title="Please specify">
              <Input
                value={(answers.petOther as string) || ''}
                onChange={(event) => setAnswer('petOther', event.target.value)}
              />
            </Question>
          )}
        </div>
      )}
    </div>,
  ];
  return screens[index];
}

function ConsiderationScreen({
  index,
  answers,
  setAnswer,
}: {
  index: number;
  answers: Answers;
  setAnswer: (key: string, value: AnswerValue) => void;
}) {
  const screens = [
    <Question key="age-range" title="What age range would you consider dating?">
      <div className="ff-inline-fields">
        <label htmlFor="consideration-min-age">
          <span>Minimum age</span>
          <NumberInput
            id="consideration-min-age"
            type="number"
            min="20"
            max="100"
            value={(answers.minAge as string) || ''}
            onChange={(event) => setAnswer('minAge', event.target.value)}
          />
        </label>
        <label htmlFor="consideration-max-age">
          <span>Maximum age</span>
          <NumberInput
            id="consideration-max-age"
            type="number"
            min="20"
            max="100"
            value={(answers.maxAge as string) || ''}
            onChange={(event) => setAnswer('maxAge', event.target.value)}
          />
        </label>
      </div>
    </Question>,
    <div key="height-range" className="ff-stack">
      <Question title="Do you have a height range preference?">
        <Choices
          options={['Yes', 'No']}
          value={answers.heightPreference}
          onChange={(value) => setAnswer('heightPreference', value)}
        />
      </Question>
      {answers.heightPreference === 'Yes' && (
        <div className="ff-follow-up">
          <Question title="What height range would you consider dating?">
            <div className="ff-range-pair ff-height-range">
              <div>
                <strong>Minimum height</strong>
                <HeightFields
                  prefix="minHeight"
                  answers={answers}
                  setAnswer={setAnswer}
                  startAtZero
                />
              </div>
              <div>
                <strong>Maximum height</strong>
                <HeightFields
                  prefix="maxHeight"
                  answers={answers}
                  setAnswer={setAnswer}
                  startAtZero
                />
              </div>
            </div>
          </Question>
        </div>
      )}
    </div>,
    <div key="date-gender" className="ff-stack">
      <Question
        title="What genders would you consider dating?"
        hint="Select all that apply."
      >
        <Choices
          options={[
            'Women',
            'Men',
            'Non-binary people',
            'Self-described gender identities',
            'People of any gender identity',
            'Other',
          ]}
          value={answers.dateGender}
          onChange={(value) => setAnswer('dateGender', value)}
          multi
          exclusive="People of any gender identity"
          singleColumn
        />
      </Question>
      {((answers.dateGender as string[]) || []).includes('Other') && (
        <div className="ff-follow-up">
          <Question title="Please specify">
            <Input
              value={(answers.dateGenderOther as string) || ''}
              onChange={(event) =>
                setAnswer('dateGenderOther', event.target.value)
              }
            />
          </Question>
        </div>
      )}
    </div>,
    <Question
      key="date-race"
      title="Which racial/ethnic groups would you consider dating people from?"
      hint="Select all that apply."
    >
      <Choices
        options={considerationRaceOptions}
        value={answers.dateRace}
        onChange={(value) => setAnswer('dateRace', value)}
        multi
        exclusive="People of any racial/ethnic group"
        singleColumn
      />
    </Question>,
    <Question
      key="date-religion"
      title="Which religious, spiritual, and or worldview identities would you consider in a dating partner?"
      hint="Select all that apply."
    >
      <Choices
        options={considerationReligionOptions}
        value={answers.dateReligion}
        onChange={(value) => setAnswer('dateReligion', value)}
        multi
        exclusive="Any religion, spirituality, or worldview"
        twoColumn
      />
    </Question>,
    <div key="date-politics" className="ff-stack">
      <Question
        title="Which political outlooks would you consider in a partner?"
        hint="Select all that apply."
      >
        <Choices
          options={considerationPoliticalOptions}
          value={answers.datePolitics}
          onChange={(value) => setAnswer('datePolitics', value)}
          multi
          exclusive="My partner's political outlook is not important to me"
          singleColumn
        />
      </Question>
      {((answers.datePolitics as string[]) || []).includes('Other') && (
        <div className="ff-follow-up">
          <Question title="Please specify.">
            <Input
              value={(answers.datePoliticsOther as string) || ''}
              onChange={(event) =>
                setAnswer('datePoliticsOther', event.target.value)
              }
            />
          </Question>
        </div>
      )}
    </div>,
    <Question
      key="date-education"
      title="What education levels would you consider in a potential partner?"
      hint="Select all that apply."
    >
      <Choices
        options={[...educationOptions, 'Any education level']}
        value={answers.dateEducation}
        onChange={(value) => setAnswer('dateEducation', value)}
        multi
        exclusive="Any education level"
        singleColumn
      />
    </Question>,
    <Question key="date-children" title="Would you date someone with children?">
      <Choices
        options={['Yes', 'No', 'Depends']}
        value={answers.dateChildren}
        onChange={(value) => setAnswer('dateChildren', value)}
      />
    </Question>,
    <Question
      key="partner-children"
      title="Are you looking for someone who wants children in the future?"
    >
      <Choices
        options={['Yes', 'No', 'No preference']}
        value={answers.partnerChildren}
        onChange={(value) => setAnswer('partnerChildren', value)}
      />
    </Question>,
    <Question
      key="date-alcohol"
      title="Which alcohol use habits would you consider in a partner?"
      hint="Select all that apply."
    >
      <Choices
        options={[
          'Does not drink alcohol',
          'Occasionally drinks',
          'Social drinker',
          'Frequent drinker',
          'Any alcohol-use habit',
        ]}
        value={answers.dateAlcohol}
        onChange={(value) => setAnswer('dateAlcohol', value)}
        multi
        exclusive="Any alcohol-use habit"
        singleColumn
      />
    </Question>,
    <Question
      key="date-nicotine"
      title="Which nicotine use habits would you consider in a partner?"
      hint="Select all that apply."
    >
      <Choices
        options={[
          'Does not use nicotine',
          'Occasionally uses nicotine',
          'Regularly uses nicotine',
          'Vapes nicotine',
          'Cigarette smoker',
          'Cigar smoker',
          'Any nicotine-use habit',
        ]}
        value={answers.dateNicotine}
        onChange={(value) => setAnswer('dateNicotine', value)}
        multi
        exclusive="Any nicotine-use habit"
        singleColumn
      />
    </Question>,
    <Question
      key="date-cannabis"
      title="Which cannabis use habits would you consider in a partner?"
      hint="Select all that apply."
    >
      <Choices
        options={[
          'Does not use cannabis',
          'Occasionally uses cannabis',
          'Regularly uses cannabis',
          'Uses edibles',
          'Smokes cannabis',
          'Vapes cannabis',
          'Any cannabis-use habit',
        ]}
        value={answers.dateCannabis}
        onChange={(value) => setAnswer('dateCannabis', value)}
        multi
        exclusive="Any cannabis-use habit"
        singleColumn
      />
    </Question>,
    <Question
      key="date-exercise"
      title="What exercise habits would you consider in a partner?"
      hint="Select all that apply."
    >
      <Choices
        options={[
          'Rarely or never exercises',
          'Exercises 1–2 times per week',
          'Exercises 3–4 times per week',
          'Exercises 5+ times per week',
          'Competitive athlete',
          'Any exercise habit',
        ]}
        value={answers.dateExercise}
        onChange={(value) => setAnswer('dateExercise', value)}
        multi
        exclusive="Any exercise habit"
        singleColumn
      />
    </Question>,
    <Question
      key="date-pets"
      title="Which pet ownership situations would you consider in a partner?"
      hint="Select all that apply."
    >
      <Choices
        options={[
          'No pets',
          'Dog owner',
          'Cat owner',
          'Bird owner',
          'Reptile owner',
          'Other pets',
          'Any pet ownership situation',
        ]}
        value={answers.datePets}
        onChange={(value) => setAnswer('datePets', value)}
        multi
        exclusive="Any pet ownership situation"
        singleColumn
      />
    </Question>,
  ];
  return screens[index];
}

function StrengthsScreen({
  index,
  answers,
  setAnswer,
}: {
  index: number;
  answers: Answers;
  setAnswer: (key: string, value: AnswerValue) => void;
}) {
  if (index === 0)
    return (
      <section className="ff-strengths-frame ff-self-intro">
        <p>
          Each pair describes two valid ways of approaching life. Think about
          who you are today—not who you aspire to become. There are no ideal
          answers.
        </p>
      </section>
    );
  if (index === 1)
    return (
      <section className="ff-strengths-frame ff-strength-rating-screen">
        <h3>
          For each pair, choose the point that feels closer to how you usually
          behave.
        </h3>
        <div className="ff-strength-self-cards">
          {identityDimensions.map((dimension) => {
            const answerKey = identityAnswerKey(dimension);
            const options = identityScaleOptions(dimension);
            return (
              <fieldset className="ff-strength-self-card" key={dimension.key}>
                <legend>
                  {dimension.first} or {dimension.second}?
                </legend>
                <div className="ff-identity-poles">
                  <p>
                    <strong>{dimension.first}</strong>
                    <span>{dimension.firstDescription}</span>
                  </p>
                  <p>
                    <strong>{dimension.second}</strong>
                    <span>{dimension.secondDescription}</span>
                  </p>
                </div>
                <RadioGroup
                  aria-label={`Which is more like you: ${dimension.first} or ${dimension.second}?`}
                  value={(answers[answerKey] as string) || ''}
                  onValueChange={(value) => setAnswer(answerKey, value)}
                  className="ff-strength-self-options"
                >
                  {options.map((option, scaleIndex) => {
                    const id = `${answerKey}-${scaleIndex + 1}`;
                    const selected = answers[answerKey] === option;
                    return (
                      <label
                        htmlFor={id}
                        className={selected ? 'is-selected' : ''}
                        key={option}
                      >
                        <RadioGroupItem id={id} value={option} />
                        <span aria-hidden="true">
                          {identityScaleDisplayLabels[scaleIndex]}
                        </span>
                        <span className="ff-visually-hidden">{option}</span>
                      </label>
                    );
                  })}
                </RadioGroup>
              </fieldset>
            );
          })}
        </div>
      </section>
    );
  const identityDescriptions = identityDimensions.map((dimension) =>
    identityDescriptor(dimension, answers[identityAnswerKey(dimension)]),
  );
  return (
    <Question
      title="Which three descriptions feel most central to how you understand yourself?"
      description="These descriptions were generated from your previous answers. Choose exactly three."
      hint={`${((answers.definingQualities as string[]) || []).length} of 3 selected`}
    >
      <div className="ff-defining-quality-options">
        <Choices
          options={identityDescriptions}
          value={answers.definingQualities}
          onChange={(value) => setAnswer('definingQualities', value)}
          multi
          max={3}
          twoColumn
          cards
        />
      </div>
    </Question>
  );
}

function FlexibilityChoices({
  options,
  value,
  onChange,
}: {
  options: ReturnType<typeof flexibilityDetails>;
  value?: AnswerValue;
  onChange: (value: string[]) => void;
}) {
  const selected = Array.isArray(value) ? value : [];
  const choices = [...options.map((item) => item.category), 'None of these'];
  const context = new Map<string, string>(
    options.map((item) => [item.category, item.response]),
  );
  return (
    <div className="ff-choice-grid ff-single-column ff-selection-cards ff-flexibility-choices">
      {choices.map((option) => {
        const active = selected.includes(option);
        const noneSelected = selected.includes('None of these');
        const disabled = noneSelected && option !== 'None of these';
        return (
          <label
            className={`ff-choice ${active ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`}
            key={option}
          >
            <Checkbox
              checked={active}
              disabled={disabled}
              onCheckedChange={() => {
                if (active)
                  return onChange(selected.filter((item) => item !== option));
                if (option === 'None of these') return onChange([option]);
                onChange([
                  ...selected.filter((item) => item !== 'None of these'),
                  option,
                ]);
              }}
            />
            <span className="ff-flexibility-option-copy">
              <strong>{option}</strong>
              {context.has(option) && <small>{context.get(option)}</small>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

function FlexibilitySummary({ answers }: { answers: Answers }) {
  const summary = flexibilitySummary(answers);
  return (
    <div className="ff-flexibility-summary">
      {(['Firm', 'Strong', 'Flexible'] as const).map((classification) => (
        <section key={classification}>
          <h3>{classification}</h3>
          <p className="ff-flex-definition">
            {classification === 'Firm'
              ? 'I am unlikely or unwilling to compromise on these.'
              : classification === 'Strong'
                ? 'These matter to me, but exceptions are possible.'
                : 'I would be willing to overlook these if someone strongly matched what I wanted elsewhere.'}
          </p>
          <div className="ff-flexibility-summary-list">
            {summary
              .filter((item) => item.classification === classification)
              .map((item) => (
                <article key={item.category}>
                  <strong>{item.category}</strong>
                  <span>{item.response}</span>
                  {item.isUnrestricted && <small>No preference selected</small>}
                </article>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function FriendsFirst() {
  const [showHome, setShowHome] = useState(true);
  const [step, setStep] = useState(0);
  const [substep, setSubstep] = useState(0);
  const [aboutOverview, setAboutOverview] = useState(true);
  const [considerationIntro, setConsiderationIntro] = useState(true);
  const [considerationOverview, setConsiderationOverview] = useState(false);
  const [tradeoffsIntro, setTradeoffsIntro] = useState(true);
  const [answers, setAnswers] = useState<Answers>(blankAnswers);
  const [loaded, setLoaded] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [showArchetype, setShowArchetype] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [showPreviewNavigation, setShowPreviewNavigation] = useState(false);
  const continueForwardRef = useRef<() => void>(() => {});
  const autoAdvanceTimer = useRef<number | undefined>(undefined);
  const shouldPersistResponses = useRef(false);
  const archetypeResult = useMemo(
    () => calculateArchetypeResult(answers),
    [answers],
  );

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          shouldPersistResponses.current = true;
          setAnswers({
            ...blankAnswers,
            ...migrateSavedAnswers(JSON.parse(saved) as Answers),
          });
        }
      } catch {
        /* Ignore unreadable local data. */
      }
      setLoaded(true);
      setShowPreviewNavigation(
        window.location.hostname === 'localhost' ||
          window.location.hostname === '127.0.0.1',
      );
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!loaded) return;
    if (shouldPersistResponses.current)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    else localStorage.removeItem(STORAGE_KEY);
  }, [answers, loaded]);
  useEffect(() => () => window.clearTimeout(autoAdvanceTimer.current), []);

  const setAnswer = (key: string, value: AnswerValue) => {
    shouldPersistResponses.current = true;
    setShowValidation(false);
    setAnswers((previous) => {
      const next = { ...previous, [key]: value };
      const clear = (...keys: string[]) =>
        keys.forEach((item) => delete next[item]);
      if (key === 'gender' && value !== 'Prefer to Self-describe')
        clear('genderOther');
      if (key === 'religion' && value !== 'Other') clear('religionOther');
      if (key === 'nicotine' && value === 'No') clear('nicotineTypes');
      if (key === 'cannabis' && value === 'No') clear('cannabisTypes');
      if (key === 'pets' && value === 'No') clear('petTypes', 'petOther');
      if (key === 'petTypes' && !(value as string[]).includes('Other'))
        clear('petOther');
      if (key === 'dateGender' && !(value as string[]).includes('Other'))
        clear('dateGenderOther');
      if (key === 'datePolitics' && !(value as string[]).includes('Other'))
        clear('datePoliticsOther');
      const datingPoolKeys = new Set([
        'heightPreference',
        'minHeightFeet',
        'minHeightInches',
        'maxHeightFeet',
        'maxHeightInches',
        'dateRace',
        'dateReligion',
        'datePolitics',
        'dateEducation',
        'dateAlcohol',
        'dateNicotine',
        'dateCannabis',
        'dateExercise',
        'datePets',
      ]);
      if (key === 'heightPreference' && value === 'No') {
        next.heightNoPreference = 'No preference';
        clear(
          'minHeightFeet',
          'minHeightInches',
          'maxHeightFeet',
          'maxHeightInches',
        );
      }
      if (key === 'heightPreference' && value === 'Yes')
        clear('heightNoPreference');
      if (key.startsWith('identity-')) clear('definingQualities');
      if (datingPoolKeys.has(key)) clear('flexFirm', 'flexStrong');
      if (key === 'flexFirm') {
        const firm = (value as string[]).filter(
          (item) => item !== 'None of these',
        );
        const strong = ((next.flexStrong as string[]) || []).filter(
          (item) => item === 'None of these' || !firm.includes(item),
        );
        if (strong.length > 0) next.flexStrong = strong;
        else clear('flexStrong');
      }
      if (key === 'keep5') {
        const keep3 = ((next.keep3 as string[]) || []).filter((item) =>
          (value as string[]).includes(item),
        );
        next.keep3 = keep3;
        if (!keep3.includes(next.keep1 as string)) clear('keep1');
      }
      if (
        key === 'keep3' &&
        !(value as string[]).includes(next.keep1 as string)
      )
        clear('keep1');
      return next;
    });
  };

  const canContinue = useMemo(() => {
    if (step === 0) return true;
    if (step === 1)
      return aboutOverview
        ? moduleComplete(1, answers)
        : aboutScreenComplete(substep, answers);
    if (step === 2) return strengthScreenComplete(substep, answers);
    if (step === 3) {
      if (considerationIntro) return true;
      return considerationOverview
        ? moduleComplete(3, answers)
        : considerationScreenComplete(substep, answers);
    }
    if (step === 4) {
      const constrained = flexibilityDetails(answers).filter(
        (item) => !item.isUnrestricted,
      );
      if (substep === 1)
        return constrained.length === 0 || hasList(answers.flexFirm);
      if (substep === 2)
        return constrained.length === 0 || hasList(answers.flexStrong);
      return true;
    }
    if (step === 5) return moduleComplete(5, answers);
    if (step === 6) {
      if (substep === 0)
        return (
          hasList(answers.keep5, 5) && (answers.keep5 as string[]).length === 5
        );
      if (substep === 1)
        return (
          hasList(answers.keep3, 3) && (answers.keep3 as string[]).length === 3
        );
      return (
        hasText(answers.keep1) &&
        ((answers.keep3 as string[]) || []).includes(answers.keep1 as string)
      );
    }
    if (step === 7)
      return tradeoffsIntro || hasText(answers[`scenario${substep}`]);
    if (step === 8) return moduleComplete(step, answers);
    return true;
  }, [
    aboutOverview,
    answers,
    considerationIntro,
    considerationOverview,
    step,
    substep,
    tradeoffsIntro,
  ]);

  const focusCurrentQuestion = () =>
    requestAnimationFrame(() => {
      const question = document.querySelector('.ff-active-screen .ff-question');
      question?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const control = question?.querySelector<HTMLElement>(
        'input, button, [tabindex="0"]',
      );
      control?.focus({ preventScroll: true });
    });
  const continueForward = () => {
    window.clearTimeout(autoAdvanceTimer.current);
    autoAdvanceTimer.current = undefined;
    if (!canContinue) {
      setShowValidation(true);
      if (
        !(step === 1 && aboutOverview) &&
        !(step === 3 && considerationOverview)
      )
        focusCurrentQuestion();
      return;
    }
    setShowValidation(false);
    if (step === 1 && aboutOverview) {
      setStep(2);
      setSubstep(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 1 && substep < aboutScreens.length - 1) {
      const nextSubstep = substep + 1;
      if (aboutScreens[nextSubstep] !== aboutScreens[substep]) {
        setAboutOverview(true);
      } else {
        setSubstep(nextSubstep);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 1) {
      setAboutOverview(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 2 && substep < 2) {
      setSubstep((value) => value + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 2) {
      setStep(3);
      setSubstep(0);
      setConsiderationIntro(true);
      setConsiderationOverview(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 3 && considerationIntro) {
      setConsiderationIntro(false);
      setConsiderationOverview(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 3 && considerationOverview) {
      setStep(4);
      setSubstep(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 3) {
      const sectionScreens = considerationScreens
        .map((section, index) =>
          section === considerationScreens[substep] ? index : -1,
        )
        .filter((index) => index >= 0);
      const questionPosition = sectionScreens.indexOf(substep);
      if (questionPosition < sectionScreens.length - 1) {
        setSubstep(sectionScreens[questionPosition + 1]);
      } else {
        setConsiderationOverview(true);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 4 && substep < 3) {
      setSubstep((value) => value + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 6 && substep < 2) {
      setSubstep((value) => value + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 5) {
      setStep(6);
      setSubstep(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 6) {
      setStep(7);
      setSubstep(0);
      setTradeoffsIntro(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 7 && tradeoffsIntro) {
      setTradeoffsIntro(false);
      setSubstep(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 7 && substep < scenarios.length - 1) {
      setSubstep((value) => value + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const next = Math.min(modules.length - 1, step + 1);
    setStep(next);
    setSubstep(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  useEffect(() => {
    continueForwardRef.current = continueForward;
  });

  const handleSingleChoiceSelection = (value: string) => {
    if (step === 3 && substep === 1 && value === 'Yes') return;
    const revealsFollowUp =
      step === 1 &&
      ((substep === 2 && value === 'Prefer to Self-describe') ||
        (substep === 6 && value === 'Other') ||
        (substep === 9 && value !== 'No') ||
        (substep === 10 && value !== 'No') ||
        (substep === 15 && value === 'Yes'));
    if (revealsFollowUp) return;

    window.clearTimeout(autoAdvanceTimer.current);
    autoAdvanceTimer.current = window.setTimeout(
      () => continueForwardRef.current(),
      250,
    );
  };
  const handleTradeoffSelection = (value: string) => {
    setAnswer(`scenario${substep}`, value);
  };
  const goBack = () => {
    setShowValidation(false);
    if (step === 0) {
      setShowHome(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 1 && !aboutOverview) {
      const sectionStart = aboutScreens.findIndex(
        (section) => section === aboutScreens[substep],
      );
      if (substep > sectionStart) {
        setSubstep((value) => value - 1);
      } else {
        setAboutOverview(true);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 2) {
      if (substep > 0) setSubstep((value) => value - 1);
      else {
        setStep(1);
        setAboutOverview(true);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 3 && !considerationIntro && !considerationOverview) {
      const sectionScreens = considerationScreens
        .map((section, index) =>
          section === considerationScreens[substep] ? index : -1,
        )
        .filter((index) => index >= 0);
      const questionPosition = sectionScreens.indexOf(substep);
      if (questionPosition > 0) {
        setSubstep(sectionScreens[questionPosition - 1]);
      } else {
        setConsiderationOverview(true);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (step === 3 && considerationOverview) {
      setConsiderationIntro(true);
      setConsiderationOverview(false);
    } else if (step === 3) {
      setStep(2);
      setSubstep(2);
    } else if (step === 4) {
      if (substep > 0) setSubstep((value) => value - 1);
      else {
        setStep(3);
        setConsiderationIntro(false);
        setConsiderationOverview(true);
      }
    } else if (step === 5) {
      setStep(4);
      setSubstep(3);
    } else if (step === 6) {
      if (substep > 0) setSubstep((value) => value - 1);
      else {
        setStep(5);
        setSubstep(0);
      }
    } else if (step === 7) {
      if (tradeoffsIntro) {
        setStep(6);
        setSubstep(0);
      } else if (substep > 0) {
        setSubstep((value) => value - 1);
      } else {
        setTradeoffsIntro(true);
      }
    } else if (step === 8) {
      setStep(7);
      setSubstep(scenarios.length - 1);
      setTradeoffsIntro(false);
    } else {
      setStep((value) => Math.max(0, value - 1));
      setSubstep(0);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const completeSurvey = () => {
    const incompleteModule = [1, 2, 3, 4, 5, 6, 7, 8].find(
      (module) => !moduleComplete(module, answers),
    );
    if (incompleteModule) {
      const missingScreen =
        incompleteModule === 1
          ? aboutScreens.findIndex(
              (_, index) => !aboutScreenComplete(index, answers),
            )
          : incompleteModule === 2
            ? strengthScreenComplete(1, answers)
              ? 2
              : 1
            : incompleteModule === 3
              ? considerationScreens.findIndex(
                  (_, index) => !considerationScreenComplete(index, answers),
                )
              : incompleteModule === 4
                ? !hasList(answers.flexFirm)
                  ? 1
                  : 2
                : incompleteModule === 6
                  ? !hasList(answers.keep5, 5)
                    ? 0
                    : !hasList(answers.keep3, 3)
                      ? 1
                      : 2
                  : incompleteModule === 7
                    ? scenarios.findIndex(
                        (_, index) => !hasText(answers[`scenario${index}`]),
                      )
                    : 0;
      setStep(incompleteModule);
      setSubstep(Math.max(0, missingScreen));
      if (incompleteModule === 1) setAboutOverview(false);
      if (incompleteModule === 3) {
        setConsiderationIntro(false);
        setConsiderationOverview(false);
      }
      if (incompleteModule === 7) setTradeoffsIntro(false);
      setShowValidation(true);
      focusCurrentQuestion();
      return;
    }
    setShowArchetype(false);
    setCompleted(true);
  };
  const clearResponses = () => {
    if (
      !window.confirm(
        'Clear every saved response from this device? This cannot be undone.',
      )
    )
      return;
    localStorage.removeItem(STORAGE_KEY);
    shouldPersistResponses.current = false;
    setAnswers(blankAnswers);
    setStep(0);
    setSubstep(0);
    setAboutOverview(true);
    setConsiderationIntro(true);
    setConsiderationOverview(false);
    setTradeoffsIntro(true);
    setShowValidation(false);
    setCompleted(false);
    setShowArchetype(false);
    setShowHome(true);
  };
  const downloadPdf = () => {
    const bytes = buildFriendsFirstPdf(pdfSections(answers));
    const blob = new Blob([bytes.buffer as ArrayBuffer], {
      type: 'application/pdf',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'friends-first-responses.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const jumpToPreviewTarget = (target: string) => {
    setCompleted(false);
    setShowArchetype(false);
    setShowValidation(false);
    setShowHome(target === 'home');
    if (target === 'home') return;

    if (target === 'archetype') {
      setShowHome(false);
      setCompleted(true);
      setShowArchetype(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setAboutOverview(false);
    setConsiderationIntro(false);
    setConsiderationOverview(false);
    setTradeoffsIntro(false);

    if (target === 'privacy') {
      setStep(0);
      setSubstep(0);
    } else if (target === 'about-overview') {
      setStep(1);
      setSubstep(0);
      setAboutOverview(true);
    } else if (target.startsWith('about-')) {
      const section = target.replace('about-', '');
      setStep(1);
      setSubstep(
        Math.max(
          0,
          aboutScreens.findIndex(
            (item) => item.toLowerCase().replaceAll(' & ', '-') === section,
          ),
        ),
      );
    } else if (target === 'self-intro') {
      setStep(2);
      setSubstep(0);
    } else if (target === 'strengths-section-1') {
      setStep(2);
      setSubstep(1);
    } else if (target === 'strengths-section-2') {
      setStep(2);
      setSubstep(2);
    } else if (target === 'pool-intro') {
      setStep(3);
      setSubstep(0);
      setConsiderationIntro(true);
    } else if (target === 'pool-overview') {
      setStep(3);
      setSubstep(0);
      setConsiderationOverview(true);
    } else if (target.startsWith('pool-')) {
      const section = target.replace('pool-', '');
      setStep(3);
      setSubstep(
        Math.max(
          0,
          considerationScreens.findIndex(
            (item) => item.toLowerCase().replaceAll(' & ', '-') === section,
          ),
        ),
      );
    } else if (target === 'tradeoffs-intro') {
      setStep(7);
      setSubstep(0);
      setTradeoffsIntro(true);
    } else if (target.startsWith('challenge-')) {
      setStep(7);
      setSubstep(Number(target.replace('challenge-', '')));
    } else if (target.startsWith('essentials-')) {
      setStep(6);
      setSubstep(Number(target.replace('essentials-', '')));
    } else if (target.startsWith('flexibility-')) {
      setStep(4);
      setSubstep(Number(target.replace('flexibility-', '')));
    } else {
      setStep(Number(target.replace('module-', '')));
      setSubstep(0);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const previewNavigation = showPreviewNavigation ? (
    <label className="ff-preview-navigation">
      <span>Preview navigation</span>
      <select
        defaultValue=""
        onChange={(event) => {
          if (event.currentTarget.value)
            jumpToPreviewTarget(event.currentTarget.value);
          event.currentTarget.value = '';
        }}
      >
        <option value="" disabled>
          Jump to…
        </option>
        <option value="home">Homepage</option>
        <option value="privacy">Privacy Notice</option>
        <option value="about-overview">
          Let&apos;s Start with You: Sections
        </option>
        <option value="about-basics">Let&apos;s Start with You: Basics</option>
        <option value="about-identity">
          Let&apos;s Start with You: Identity
        </option>
        <option value="about-lifestyle">
          Let&apos;s Start with You: Lifestyle
        </option>
        <option value="about-family-pets">
          Let&apos;s Start with You: Family &amp; Pets
        </option>
        <option value="self-intro">How You See Yourself: Introduction</option>
        <option value="strengths-section-1">
          How You See Yourself: Section 1
        </option>
        <option value="strengths-section-2">
          How You See Yourself: Section 2
        </option>
        <option value="pool-intro">Your Dating Pool: Introduction</option>
        <option value="pool-overview">Your Dating Pool: Sections</option>
        <option value="pool-basics">Your Dating Pool: Basics</option>
        <option value="pool-identity">Your Dating Pool: Identity</option>
        <option value="pool-lifestyle">Your Dating Pool: Lifestyle</option>
        <option value="pool-family-pets">
          Your Dating Pool: Family &amp; Pets
        </option>
        <option value="flexibility-0">Flexibility: Introduction</option>
        <option value="flexibility-1">Flexibility: Firm</option>
        <option value="flexibility-2">Flexibility: Strong</option>
        <option value="flexibility-3">Flexibility: Summary</option>
        <option value="module-5">What Matters Most</option>
        <option value="essentials-0">If You Could Keep…: Round 1</option>
        <option value="essentials-1">If You Could Keep…: Round 2</option>
        <option value="essentials-2">If You Could Keep…: Round 3</option>
        <option value="tradeoffs-intro">Who Would You Choose: Intro</option>
        {scenarios.map((_, index) => (
          <option key={index} value={`challenge-${index}`}>
            Who Would You Choose: Challenge {index + 1}
          </option>
        ))}
        <option value="module-8">What Draws People to You?</option>
        <option value="module-9">Review &amp; Complete</option>
        <option value="archetype">Archetype Results</option>
      </select>
    </label>
  ) : null;

  const screenSections =
    step === 1 ? aboutScreens : step === 3 ? considerationScreens : null;
  const currentSection = screenSections?.[substep];
  const currentSectionScreens = currentSection
    ? screenSections
        ?.map((section, index) => (section === currentSection ? index : -1))
        .filter((index) => index >= 0) || []
    : [];
  const currentSectionQuestion = currentSectionScreens.indexOf(substep) + 1;
  const aboutSectionProgress = aboutSections.map((section) => {
    const screens = aboutScreens
      .map((screen, index) => (screen === section ? index : -1))
      .filter((index) => index >= 0);
    const completedScreens = screens.filter((index) =>
      aboutScreenComplete(index, answers),
    );
    return {
      section,
      screens,
      completed: completedScreens.length,
      status:
        completedScreens.length === screens.length
          ? 'Complete'
          : completedScreens.length > 0
            ? 'In progress'
            : 'Not started',
    };
  });
  const considerationSectionProgress = considerationSections.map((section) => {
    const screens = considerationScreens
      .map((screen, index) => (screen === section ? index : -1))
      .filter((index) => index >= 0);
    const completedScreens = screens.filter((index) =>
      considerationScreenComplete(index, answers),
    );
    return {
      section,
      screens,
      completed: completedScreens.length,
      status:
        completedScreens.length === screens.length
          ? 'Complete'
          : completedScreens.length > 0
            ? 'In progress'
            : 'Not started',
    };
  });
  const flexibilityItems = flexibilityDetails(answers);
  const constrainedFlexibility = flexibilityItems.filter(
    (item) => !item.isUnrestricted,
  );
  const firmFlexibility = ((answers.flexFirm as string[]) || []).filter(
    (item) => item !== 'None of these',
  );
  const strongFlexibilityOptions = constrainedFlexibility.filter(
    (item) => !firmFlexibility.includes(item.category),
  );
  const screenProgress =
    step === 1
      ? Math.round(
          (aboutSectionProgress.reduce(
            (total, section) => total + section.completed,
            0,
          ) /
            aboutScreens.length) *
            100,
        )
      : step === 2
        ? Math.round(
            ((identityDimensions.filter((dimension) =>
              hasText(answers[identityAnswerKey(dimension)]),
            ).length +
              (strengthScreenComplete(2, answers) ? 1 : 0)) /
              (identityDimensions.length + 1)) *
              100,
          )
        : step === 3
          ? Math.round(
              (considerationScreens.filter((_, index) =>
                considerationScreenComplete(index, answers),
              ).length /
                considerationScreens.length) *
                100,
            )
          : step === 4
            ? Math.round(
                (((hasList(answers.flexFirm) ? 1 : 0) +
                  (hasList(answers.flexStrong) ? 1 : 0)) /
                  2) *
                  100,
              )
            : step === 5
              ? Math.min(100, pointsTotal(answers.partnerPoints))
              : step === 6
                ? Math.round(
                    ((((answers.keep5 as string[]) || []).length / 5 +
                      ((answers.keep3 as string[]) || []).length / 3 +
                      (hasText(answers.keep1) ? 1 : 0)) /
                      3) *
                      100,
                  )
                : step === 7
                  ? Math.round(
                      (scenarios.filter((_, index) =>
                        hasText(answers[`scenario${index}`]),
                      ).length /
                        scenarios.length) *
                        100,
                    )
                  : step === 8
                    ? Math.round(
                        (((answers.chooseMe as string[]) || []).length / 3) *
                          100,
                      )
                    : Math.round((step / 9) * 100);

  if (showHome)
    return (
      <>
        {previewNavigation}
        <main className="ff-home">
          <FriendsFirstLogo variant="hero" className="ff-home-brand" heading />
          <p className="ff-home-tagline">
            <span>Know what you want...</span>
            <span>Find it here</span>
          </p>
          <Button
            size="lg"
            variant="outline"
            onClick={() => setShowHome(false)}
          >
            Welcome
          </Button>
        </main>
      </>
    );

  if (completed && showArchetype)
    return (
      <main className="ff-shell ff-about-theme ff-strengths-theme ff-archetype-theme">
        {previewNavigation}
        <ArchetypeResults
          result={archetypeResult}
          onBack={() => setShowArchetype(false)}
          onReview={() => {
            setShowArchetype(false);
            setCompleted(false);
            setStep(9);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onDownload={downloadPdf}
        />
      </main>
    );

  if (completed)
    return (
      <main className="ff-success">
        {previewNavigation}
        <ReviewSummary answers={answers} printable />
        <div className="ff-success-card">
          <div className="ff-success-mark">
            <HeartHandshake />
          </div>
          <FriendsFirstLogo variant="card" className="ff-success-logo" />
          <h1>Your reflection is complete.</h1>
          <p>
            Your responses remain on this device. Nothing was sent to or stored
            on a server.
          </p>
          <div className="ff-success-actions">
            <Button size="lg" onClick={downloadPdf}>
              <FileDown /> Download responses as PDF
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setShowArchetype(true)}
            >
              Take me to my archetype
            </Button>
          </div>
          <button
            className="ff-clear-link"
            type="button"
            onClick={clearResponses}
          >
            <Trash2 /> Clear saved responses
          </button>
        </div>
      </main>
    );

  return (
    <main
      className={`ff-shell ${step === 0 ? 'ff-privacy-theme' : step >= 1 && step <= 9 ? 'ff-about-theme' : ''} ${step === 3 ? 'ff-consideration-theme' : ''} ${step >= 2 && step <= 9 ? 'ff-strengths-theme' : ''} ${step === 9 ? 'ff-review-theme' : ''}`}
    >
      {previewNavigation}
      <ReviewSummary answers={answers} printable />
      <section className="ff-main" id="friends-first-top">
        <div className="ff-progress">
          <div className="ff-progress-meta">
            <FriendsFirstLogo variant="compact" />
            <span className="ff-progress-section">
              {step === 0
                ? 'Privacy Notice'
                : step === 1
                  ? "Let's Start with You"
                  : step === 2
                    ? 'How You See Yourself'
                    : step === 3
                      ? 'Your Dating Pool'
                      : step === 4
                        ? 'What Are You Flexible About?'
                        : step === 5
                          ? 'What Matters Most'
                          : step === 6
                            ? 'If You Could Keep…'
                            : step === 7
                              ? 'Who Would You Choose'
                              : step === 8
                                ? 'What Draws People to You?'
                                : 'Review & Complete'}
            </span>
            <span className="ff-progress-percent">
              {screenProgress}% complete
            </span>
          </div>
          <Progress value={screenProgress} />
        </div>
        <div className="ff-form">
          {step !== 0 &&
            !(step === 1 && aboutOverview) &&
            !(step === 3 && considerationIntro) &&
            !(step === 3 && considerationOverview) && (
              <header className="ff-heading">
                <h2>
                  {step === 1 && aboutOverview
                    ? "Let's Start with You"
                    : currentSection || modules[step][0]}
                </h2>
                {step === 2 && (
                  <p className="ff-section-subheading">
                    This section explores how you understand yourself.
                  </p>
                )}
                {step === 6 && (
                  <p className="ff-section-subheading">
                    Which qualities are essential to you in a long-term partner?
                  </p>
                )}
                {step === 9 && (
                  <p className="ff-section-subheading">
                    Review your responses before completing the survey.
                  </p>
                )}
              </header>
            )}

          {step === 0 && (
            <section className="ff-privacy-frame">
              <header className="ff-privacy-heading">
                <h2>Privacy Notice</h2>
              </header>
              <div className="ff-welcome">
                <h3>Your answers stay with you.</h3>
                <p>
                  Responses are saved only in this browser on this device. They
                  are never sent to or stored on a server.
                </p>
              </div>
            </section>
          )}

          {step === 1 && aboutOverview && (
            <section
              className="ff-selection-screen"
              aria-label="Let's Start with You sections"
            >
              <header className="ff-about-heading">
                <h2>
                  Let&apos;s Start with You <UserRound aria-hidden="true" />
                </h2>
                <p className="ff-section-subheading">
                  Choose a section. You can complete them in any order.
                </p>
              </header>
              <div className="ff-about-frame ff-selection-box">
                <div className="ff-about-overview">
                  <div className="ff-about-section-grid">
                    {aboutSectionProgress.map(
                      ({ section, screens, status }) => (
                        <button
                          className={`ff-about-section is-${status.toLowerCase().replaceAll(' ', '-')}`}
                          type="button"
                          key={section}
                          onClick={() => {
                            const firstIncomplete = screens.find(
                              (index) => !aboutScreenComplete(index, answers),
                            );
                            setSubstep(firstIncomplete ?? screens[0]);
                            setAboutOverview(false);
                            setShowValidation(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          <span className="ff-about-section-title">
                            {section}
                          </span>
                          <span className="ff-about-section-status">
                            {showValidation && status !== 'Complete'
                              ? 'Needs attention'
                              : status}
                          </span>
                        </button>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {step === 1 && !aboutOverview && (
            <div
              className={`ff-active-screen ${showValidation ? 'has-error' : ''}`}
            >
              <AutoAdvanceContext.Provider value={handleSingleChoiceSelection}>
                <AboutYouScreen
                  index={substep}
                  answers={answers}
                  setAnswer={setAnswer}
                />
              </AutoAdvanceContext.Provider>
            </div>
          )}

          {step === 2 && (
            <div
              className={`ff-active-screen ${showValidation ? 'has-error' : ''}`}
            >
              <AutoAdvanceContext.Provider value={handleSingleChoiceSelection}>
                <StrengthsScreen
                  index={substep}
                  answers={answers}
                  setAnswer={setAnswer}
                />
              </AutoAdvanceContext.Provider>
            </div>
          )}

          {step === 3 && considerationIntro && (
            <section className="ff-about-frame ff-consideration-intro ff-pool-frame">
              <header className="ff-about-heading ff-consideration-heading">
                <h2>Your Dating Pool</h2>
                <p>
                  The following questions ask about the types of people you
                  would realistically consider dating.
                </p>
                <p>
                  Some categories ask you to select every option you would
                  consider. Choose the responses that best reflect your
                  realistic dating pool.
                </p>
              </header>
              <Waves className="ff-pool-mark" aria-hidden="true" />
            </section>
          )}

          {step === 3 && considerationOverview && (
            <section
              className="ff-selection-screen"
              aria-label="Your Dating Pool sections"
            >
              <header className="ff-about-heading ff-consideration-heading">
                <h2>Your Dating Pool</h2>
                <p className="ff-section-subheading">
                  A preference is not the same as a dealbreaker. Choose a
                  section. You can complete them in any order.
                </p>
              </header>
              <div className="ff-about-frame ff-consideration-frame ff-pool-frame ff-selection-box">
                <div className="ff-about-overview">
                  <div className="ff-about-section-grid">
                    {considerationSectionProgress.map(
                      ({ section, screens, status }) => (
                        <button
                          className={`ff-about-section is-${status.toLowerCase().replaceAll(' ', '-')}`}
                          type="button"
                          key={section}
                          onClick={() => {
                            const firstIncomplete = screens.find(
                              (index) =>
                                !considerationScreenComplete(index, answers),
                            );
                            setSubstep(firstIncomplete ?? screens[0]);
                            setConsiderationOverview(false);
                            setShowValidation(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          <span className="ff-about-section-title">
                            {section}
                          </span>
                          <span className="ff-about-section-status">
                            {showValidation && status !== 'Complete'
                              ? 'Needs attention'
                              : status}
                          </span>
                        </button>
                      ),
                    )}
                  </div>
                </div>
                <Waves className="ff-pool-mark" aria-hidden="true" />
              </div>
            </section>
          )}

          {step === 3 && !considerationIntro && !considerationOverview && (
            <div
              className={`ff-active-screen ${showValidation ? 'has-error' : ''}`}
            >
              <AutoAdvanceContext.Provider value={handleSingleChoiceSelection}>
                <ConsiderationScreen
                  index={substep}
                  answers={answers}
                  setAnswer={setAnswer}
                />
              </AutoAdvanceContext.Provider>
            </div>
          )}

          {step === -1 && (
            <div className="ff-stack">
              <div className="ff-two-col">
                <Question title="What is your age?">
                  <NumberInput
                    type="number"
                    min="20"
                    max="100"
                    inputMode="numeric"
                    value={(answers.age as string) || ''}
                    onChange={(event) => setAnswer('age', event.target.value)}
                  />
                </Question>
                <Question title="What is your height?">
                  <HeightFields
                    prefix="height"
                    answers={answers}
                    setAnswer={setAnswer}
                  />
                </Question>
              </div>
              <Question title="What is your gender identity?">
                <Choices
                  options={[
                    'Woman',
                    'Man',
                    'Non-binary',
                    'Prefer to Self-describe',
                    'Prefer not to say',
                  ]}
                  value={answers.gender}
                  onChange={(value) => setAnswer('gender', value)}
                />
              </Question>
              {answers.gender === 'Prefer to Self-describe' && (
                <div className="ff-follow-up">
                  <Question title="Please specify">
                    <Input
                      value={(answers.genderOther as string) || ''}
                      onChange={(event) =>
                        setAnswer('genderOther', event.target.value)
                      }
                    />
                  </Question>
                </div>
              )}
              <Question title="Does your current gender identity align with your assigned sex at birth?">
                <Choices
                  options={['Yes', 'No', 'Prefer not to say']}
                  value={answers.genderAlign}
                  onChange={(value) => setAnswer('genderAlign', value)}
                />
              </Question>
              <Question
                title="What is your race and or ethnicity?"
                hint="Select all that apply."
              >
                <Choices
                  options={raceOptions}
                  value={answers.race}
                  onChange={(value) => setAnswer('race', value)}
                  multi
                />
              </Question>
              <Question title="What is the highest level of education you have completed?">
                <Choices
                  options={educationOptions}
                  value={answers.education}
                  onChange={(value) => setAnswer('education', value)}
                />
              </Question>
              <Question title="How would you describe your religion, spiritual practice, and or worldview?">
                <Choices
                  options={religionOptions}
                  value={answers.religion}
                  onChange={(value) => setAnswer('religion', value)}
                />
              </Question>
              <Question
                title="Which statement best reflects your overall political outlook?"
                description="Select the option that most closely aligns with your views."
              >
                <Choices
                  options={politicalOptions}
                  value={answers.politics}
                  onChange={(value) => setAnswer('politics', value)}
                />
              </Question>
              <div className="ff-two-col">
                <Question title="Do you have children?">
                  <Choices
                    options={['Yes', 'No']}
                    value={answers.children}
                    onChange={(value) => setAnswer('children', value)}
                  />
                </Question>
                <Question title="Would you want children in the future?">
                  <Choices
                    options={['Yes', 'No', 'Depends']}
                    value={answers.futureChildren}
                    onChange={(value) => setAnswer('futureChildren', value)}
                  />
                </Question>
              </div>
              <Question title="How do you currently use alcohol?">
                <Choices
                  options={[
                    'Do not drink',
                    'Occasionally drink',
                    'Social drinker',
                    'Frequent drinker',
                  ]}
                  value={answers.alcohol}
                  onChange={(value) => setAnswer('alcohol', value)}
                />
              </Question>
              <Question title="Do you currently use nicotine products?">
                <Choices
                  options={frequencyOptions}
                  value={answers.nicotine}
                  onChange={(value) => setAnswer('nicotine', value)}
                />
              </Question>
              {answers.nicotine && answers.nicotine !== 'No' && (
                <div className="ff-follow-up">
                  <Question
                    title="Which nicotine products do you use?"
                    hint="Select all that apply."
                  >
                    <Choices
                      options={[
                        'Cigarettes',
                        'Cigars',
                        'Vapes/E-cigarettes',
                        'Hookah',
                        'Other',
                      ]}
                      value={answers.nicotineTypes}
                      onChange={(value) => setAnswer('nicotineTypes', value)}
                      multi
                    />
                  </Question>
                </div>
              )}
              <Question title="Do you use cannabis?">
                <Choices
                  options={frequencyOptions}
                  value={answers.cannabis}
                  onChange={(value) => setAnswer('cannabis', value)}
                />
              </Question>
              {answers.cannabis && answers.cannabis !== 'No' && (
                <div className="ff-follow-up">
                  <Question
                    title="Which cannabis products do you use?"
                    hint="Select all that apply."
                  >
                    <Choices
                      options={['Smoking', 'Vaping', 'Edibles', 'Other']}
                      value={answers.cannabisTypes}
                      onChange={(value) => setAnswer('cannabisTypes', value)}
                      multi
                    />
                  </Question>
                </div>
              )}
              <Question title="How would you describe your current exercise habits?">
                <Choices
                  options={[
                    'Rarely or never exercise',
                    'Exercise 1–2 times per week',
                    'Exercise 3–4 times per week',
                    'Exercise 5+ times per week',
                    'Competitive athlete',
                  ]}
                  value={answers.exercise}
                  onChange={(value) => setAnswer('exercise', value)}
                />
              </Question>
              <Question title="Do you currently have pets?">
                <Choices
                  options={['Yes', 'No']}
                  value={answers.pets}
                  onChange={(value) => setAnswer('pets', value)}
                />
              </Question>
              {answers.pets === 'Yes' && (
                <div className="ff-follow-up">
                  <Question
                    title="What pets do you have?"
                    hint="Select all that apply."
                  >
                    <Choices
                      options={[
                        'Dog(s)',
                        'Cat(s)',
                        'Bird(s)',
                        'Fish',
                        'Reptile(s)',
                        'Small mammals',
                        'Other',
                      ]}
                      value={answers.petTypes}
                      onChange={(value) => setAnswer('petTypes', value)}
                      multi
                    />
                  </Question>
                  {((answers.petTypes as string[]) || []).includes('Other') && (
                    <Question title="Please specify">
                      <Input
                        value={(answers.petOther as string) || ''}
                        onChange={(event) =>
                          setAnswer('petOther', event.target.value)
                        }
                      />
                    </Question>
                  )}
                </div>
              )}
            </div>
          )}

          {step === -2 && (
            <div className="ff-stack">
              <Question title="What age range would you consider dating?">
                <div className="ff-inline-fields">
                  <label htmlFor="legacy-min-age">
                    <span>Minimum age</span>
                    <NumberInput
                      id="legacy-min-age"
                      type="number"
                      min="20"
                      max="100"
                      value={(answers.minAge as string) || ''}
                      onChange={(event) =>
                        setAnswer('minAge', event.target.value)
                      }
                    />
                  </label>
                  <label htmlFor="legacy-max-age">
                    <span>Maximum age</span>
                    <NumberInput
                      id="legacy-max-age"
                      type="number"
                      min="20"
                      max="100"
                      value={(answers.maxAge as string) || ''}
                      onChange={(event) =>
                        setAnswer('maxAge', event.target.value)
                      }
                    />
                  </label>
                </div>
              </Question>
              <div className="ff-two-col">
                <Question title="Minimum height">
                  <HeightFields
                    prefix="minHeight"
                    answers={answers}
                    setAnswer={setAnswer}
                    startAtZero
                  />
                </Question>
                <Question title="Maximum height">
                  <HeightFields
                    prefix="maxHeight"
                    answers={answers}
                    setAnswer={setAnswer}
                    startAtZero
                  />
                </Question>
              </div>
              <Question
                title="What genders would you consider dating?"
                hint="Select all that apply."
              >
                <Choices
                  options={[
                    'Women',
                    'Men',
                    'Non-binary people',
                    'Self-described gender identities',
                    'People of any gender identity',
                    'Other',
                  ]}
                  value={answers.dateGender}
                  onChange={(value) => setAnswer('dateGender', value)}
                  multi
                  exclusive="People of any gender identity"
                />
              </Question>
              {((answers.dateGender as string[]) || []).includes('Other') && (
                <div className="ff-follow-up">
                  <Question title="Please specify">
                    <Input
                      value={(answers.dateGenderOther as string) || ''}
                      onChange={(event) =>
                        setAnswer('dateGenderOther', event.target.value)
                      }
                    />
                  </Question>
                </div>
              )}
              <Question
                title="Which racial/ethnic groups would you consider dating people from?"
                hint="Select all that apply."
              >
                <Choices
                  options={considerationRaceOptions}
                  value={answers.dateRace}
                  onChange={(value) => setAnswer('dateRace', value)}
                  multi
                  exclusive="People of any racial/ethnic group"
                />
              </Question>
              <Question title="How important is racial/ethnic background to you when choosing a partner?">
                <Choices
                  options={importanceOptions}
                  value={answers.raceImportance}
                  onChange={(value) => setAnswer('raceImportance', value)}
                />
              </Question>
              <Question
                title="Which religious, spiritual, and or worldview identities would you consider in a dating partner?"
                hint="Select all that apply."
              >
                <Choices
                  options={considerationReligionOptions}
                  value={answers.dateReligion}
                  onChange={(value) => setAnswer('dateReligion', value)}
                  multi
                  exclusive="Any religion, spirituality, or worldview"
                />
              </Question>
              <Question title="How important is a potential partner’s religion, spirituality, or worldview when deciding whether to date them?">
                <Choices
                  options={importanceOptions}
                  value={answers.religionImportance}
                  onChange={(value) => setAnswer('religionImportance', value)}
                />
              </Question>
              <Question
                title="Which political outlooks would you consider in a partner?"
                hint="Select all that apply."
              >
                <Choices
                  options={considerationPoliticalOptions}
                  value={answers.datePolitics}
                  onChange={(value) => setAnswer('datePolitics', value)}
                  multi
                  exclusive="My partner's political outlook is not important to me"
                />
              </Question>
              <Question title="How important is political alignment?">
                <Choices
                  options={importanceOptions}
                  value={answers.politicsImportance}
                  onChange={(value) => setAnswer('politicsImportance', value)}
                />
              </Question>
              <div className="ff-two-col">
                <Question title="Minimum education level">
                  <Choices
                    options={educationOptions}
                    value={answers.minEducation}
                    onChange={(value) => setAnswer('minEducation', value)}
                  />
                </Question>
                <Question title="Ideal education level">
                  <Choices
                    options={educationOptions}
                    value={answers.idealEducation}
                    onChange={(value) => setAnswer('idealEducation', value)}
                  />
                </Question>
              </div>
              <Question title="Would you date someone with children?">
                <Choices
                  options={['Yes', 'No', 'Depends']}
                  value={answers.dateChildren}
                  onChange={(value) => setAnswer('dateChildren', value)}
                />
              </Question>
              <Question title="Are you looking for someone who wants children?">
                <Choices
                  options={['Yes', 'No', 'No preference']}
                  value={answers.partnerChildren}
                  onChange={(value) => setAnswer('partnerChildren', value)}
                />
              </Question>
              <Question
                title="Which alcohol-use habits would you consider?"
                hint="Select all that apply."
              >
                <Choices
                  options={[
                    'Does not drink alcohol',
                    'Occasionally drinks',
                    'Social drinker',
                    'Frequent drinker',
                    'Any alcohol-use habit',
                  ]}
                  value={answers.dateAlcohol}
                  onChange={(value) => setAnswer('dateAlcohol', value)}
                  multi
                  exclusive="Any alcohol-use habit"
                />
              </Question>
              <Question title="How important is a potential partner’s alcohol use?">
                <Choices
                  options={importanceOptions}
                  value={answers.alcoholImportance}
                  onChange={(value) => setAnswer('alcoholImportance', value)}
                />
              </Question>
              <Question
                title="Which nicotine-use habits would you consider?"
                hint="Select all that apply."
              >
                <Choices
                  options={[
                    'Does not use nicotine',
                    'Occasionally uses nicotine',
                    'Regularly uses nicotine',
                    'Vapes nicotine',
                    'Cigarette smoker',
                    'Cigar smoker',
                    'Any nicotine-use habit',
                  ]}
                  value={answers.dateNicotine}
                  onChange={(value) => setAnswer('dateNicotine', value)}
                  multi
                  exclusive="Any nicotine-use habit"
                />
              </Question>
              <Question title="How important is a potential partner’s nicotine use?">
                <Choices
                  options={importanceOptions}
                  value={answers.nicotineImportance}
                  onChange={(value) => setAnswer('nicotineImportance', value)}
                />
              </Question>
              <Question
                title="Which cannabis-use habits would you consider?"
                hint="Select all that apply."
              >
                <Choices
                  options={[
                    'Does not use cannabis',
                    'Occasionally uses cannabis',
                    'Regularly uses cannabis',
                    'Uses edibles',
                    'Smokes cannabis',
                    'Vapes cannabis',
                    'Any cannabis-use habit',
                  ]}
                  value={answers.dateCannabis}
                  onChange={(value) => setAnswer('dateCannabis', value)}
                  multi
                  exclusive="Any cannabis-use habit"
                />
              </Question>
              <Question title="How important is a potential partner’s cannabis use?">
                <Choices
                  options={importanceOptions}
                  value={answers.cannabisImportance}
                  onChange={(value) => setAnswer('cannabisImportance', value)}
                />
              </Question>
              <Question
                title="What exercise habits would you consider?"
                hint="Select all that apply."
              >
                <Choices
                  options={[
                    'Rarely or never exercises',
                    'Exercises 1–2 times per week',
                    'Exercises 3–4 times per week',
                    'Exercises 5+ times per week',
                    'Competitive athlete',
                    'Any activity level',
                  ]}
                  value={answers.dateExercise}
                  onChange={(value) => setAnswer('dateExercise', value)}
                  multi
                  exclusive="Any activity level"
                />
              </Question>
              <Question title="How important are a potential partner’s exercise habits?">
                <Choices
                  options={importanceOptions}
                  value={answers.exerciseImportance}
                  onChange={(value) => setAnswer('exerciseImportance', value)}
                />
              </Question>
              <Question
                title="Which pet ownership situations would you consider?"
                hint="Select all that apply."
              >
                <Choices
                  options={[
                    'No pets',
                    'Dog owner',
                    'Cat owner',
                    'Bird owner',
                    'Reptile owner',
                    'Other pets',
                    'Any pet ownership situation',
                  ]}
                  value={answers.datePets}
                  onChange={(value) => setAnswer('datePets', value)}
                  multi
                  exclusive="Any pet ownership situation"
                />
              </Question>
              <Question title="How important is a potential partner’s pet ownership situation?">
                <Choices
                  options={importanceOptions}
                  value={answers.petsImportance}
                  onChange={(value) => setAnswer('petsImportance', value)}
                />
              </Question>
            </div>
          )}

          {step === 4 && (
            <section className="ff-strengths-frame ff-flexibility-frame">
              {substep === 0 && (
                <div className="ff-flexibility-intro">
                  <p>
                    Your Dating Pool answers help identify where your
                    preferences are firm, strong, or flexible.
                  </p>
                  <dl>
                    <div>
                      <dt>Firm</dt>
                      <dd>
                        I am unlikely or unwilling to compromise on these.
                      </dd>
                    </div>
                    <div>
                      <dt>Strong</dt>
                      <dd>These matter to me, but exceptions are possible.</dd>
                    </div>
                    <div>
                      <dt>Flexible</dt>
                      <dd>
                        I would be willing to overlook these if someone strongly
                        matched what I wanted elsewhere.
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
              {substep === 1 && (
                <Question
                  title="Select any categories that are firm boundaries."
                  description="Your Dating Pool answer appears beneath each category."
                >
                  <FlexibilityChoices
                    options={constrainedFlexibility}
                    value={answers.flexFirm}
                    onChange={(value) => setAnswer('flexFirm', value)}
                  />
                </Question>
              )}
              {substep === 2 && (
                <Question
                  title="Select categories that are strong preferences."
                  description="Anything left will be classified as Flexible."
                >
                  <FlexibilityChoices
                    options={strongFlexibilityOptions}
                    value={answers.flexStrong}
                    onChange={(value) => setAnswer('flexStrong', value)}
                  />
                </Question>
              )}
              {substep === 3 && <FlexibilitySummary answers={answers} />}
            </section>
          )}
          {step === 5 && (
            <section className="ff-strengths-frame">
              <div className="ff-instruction">
                Imagine you are evaluating your ideal long-term partner.
                Distribute exactly 100 points based on importance.
              </div>
              <Allocator
                items={partnerTraits}
                value={answers.partnerPoints as Points}
                onChange={(value) => setAnswer('partnerPoints', value)}
                compact
              />
            </section>
          )}
          {step === 7 && tradeoffsIntro && (
            <section className="ff-strengths-frame ff-tradeoffs-intro">
              <div className="ff-tradeoffs-copy">
                <p>
                  You will be presented with two hypothetical partners. Each
                  partner possesses desirable qualities, but no partner is
                  perfect. These scenarios are designed to understand how you
                  make relationship decisions when important qualities compete
                  with one another.
                </p>
                <p>For each scenario:</p>
                <ul>
                  <li>Read both profiles carefully.</li>
                  <li>Assume both people are equally interested in you.</li>
                  <li>
                    Assume there are no hidden dealbreakers or additional
                    information.
                  </li>
                  <li>Base your answer only on the information provided.</li>
                  <li>
                    Choose the response that most closely reflects what you
                    would actually do, not what you believe is the
                    &quot;best&quot; answer.
                  </li>
                </ul>
              </div>
            </section>
          )}
          {step === 7 && !tradeoffsIntro && (
            <section
              className={`ff-strengths-frame ff-tradeoffs-frame ff-active-screen ${showValidation ? 'has-error' : ''}`}
            >
              <p className="ff-scenario-introduction">
                {scenarios[substep].introduction}
              </p>
              <div className="ff-profiles">
                <article>
                  <span>Partner A</span>
                  <ul>
                    {scenarios[substep].partnerA.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
                <article>
                  <span>Partner B</span>
                  <ul>
                    {scenarios[substep].partnerB.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              </div>
              <p className="ff-scenario-question">
                {scenarios[substep].question}
              </p>
              <TradeoffScale
                value={answers[`scenario${substep}`]}
                onChange={handleTradeoffSelection}
              />
            </section>
          )}
          {step === 6 && (
            <section
              className={`ff-strengths-frame ff-priority-frame ff-priority-round-${substep + 1} ff-active-screen`}
            >
              {substep === 0 && (
                <Question
                  title="Round 1: Keep Five"
                  description={
                    <div className="ff-round-instruction">
                      <p>
                        Imagine you can guarantee only <strong>five</strong> of
                        the following qualities in a future partner.
                      </p>
                      <p>
                        Select the <strong>five</strong> qualities you would
                        keep.
                      </p>
                    </div>
                  }
                  hint={`${((answers.keep5 as string[]) || []).length} of 5 selected`}
                >
                  <Choices
                    options={essentialTraits}
                    value={answers.keep5}
                    onChange={(value) => setAnswer('keep5', value)}
                    multi
                    max={5}
                    twoColumn
                    cards
                  />
                </Question>
              )}
              {substep === 1 && (
                <Question
                  title="Round 2: Keep Three"
                  description={
                    <p className="ff-round-instruction">
                      Now imagine you can guarantee only <strong>three</strong>{' '}
                      of the qualities you selected in the previous round.
                      Choose the <strong>three</strong> qualities that would be
                      hardest to give up.
                    </p>
                  }
                  hint={`${((answers.keep3 as string[]) || []).length} of 3 selected`}
                >
                  <Choices
                    options={essentialTraits.filter((trait) =>
                      ((answers.keep5 as string[]) || []).includes(trait),
                    )}
                    value={answers.keep3}
                    onChange={(value) => setAnswer('keep3', value)}
                    multi
                    max={3}
                    singleColumn
                    cards
                  />
                </Question>
              )}
              {substep === 2 && (
                <Question
                  title="Round 3: Keep One"
                  description={
                    <div className="ff-round-instruction">
                      <p>One final decision.</p>
                      <p>
                        Imagine you can guarantee only <strong>one</strong>{' '}
                        quality in a future partner. Select the single quality
                        you would keep if all others were uncertain.
                      </p>
                    </div>
                  }
                  hint={`${hasText(answers.keep1) ? 1 : 0} of 1 selected`}
                >
                  <Choices
                    options={essentialTraits.filter((trait) =>
                      ((answers.keep3 as string[]) || []).includes(trait),
                    )}
                    value={answers.keep1}
                    onChange={(value) => setAnswer('keep1', value)}
                    cards
                  />
                </Question>
              )}
            </section>
          )}
          {step === 8 && (
            <section className="ff-strengths-frame ff-reciprocal-frame ff-draws-frame">
              <fieldset
                className={`ff-question ${showValidation ? 'has-error' : ''}`}
              >
                <legend className="ff-visually-hidden">
                  Imagine someone is getting to know you. Which three qualities
                  do you believe are most likely to draw them toward you?
                </legend>
                <p className="ff-reciprocal-instruction">
                  Imagine someone is getting to know you. Which three qualities
                  do you believe are most likely to draw them toward you?
                </p>
                <p className="ff-hint">
                  {((answers.chooseMe as string[]) || []).length} of 3 selected
                </p>
                <Choices
                  options={drawTraits}
                  value={answers.chooseMe}
                  onChange={(value) => setAnswer('chooseMe', value)}
                  multi
                  max={3}
                  twoColumn
                />
              </fieldset>
            </section>
          )}
          {step === 9 && (
            <section className="ff-strengths-frame ff-review-wrap">
              <div className="ff-review-toolbar">
                <p>
                  Nothing is sent to a server. The PDF is generated on this
                  device.
                </p>
                <Button variant="outline" onClick={downloadPdf}>
                  <FileDown /> Download responses as PDF
                </Button>
              </div>
              <ReviewSummary answers={answers} />
            </section>
          )}

          <footer className="ff-footer">
            <Button
              className="ff-back-button"
              variant="outline"
              size="lg"
              onClick={goBack}
            >
              {(step === 1 && !aboutOverview && currentSectionQuestion === 1) ||
              (step === 3 &&
                !considerationIntro &&
                !considerationOverview &&
                currentSectionQuestion === 1)
                ? 'Back to sections'
                : 'Back'}
            </Button>
            <div>
              <span className="ff-save-note">
                <Check />{' '}
                {loaded ? 'Saved on this device' : 'Loading responses'}
              </span>
              {step < 9 && canContinue ? (
                <Button
                  className="ff-continue-button"
                  size="lg"
                  onClick={continueForward}
                >
                  Continue
                </Button>
              ) : step === 9 ? (
                <Button size="lg" onClick={completeSurvey}>
                  Complete survey
                </Button>
              ) : null}
            </div>
            {showValidation && !canContinue && step > 0 && (
              <p className="ff-validation">
                {(step === 1 && aboutOverview) ||
                (step === 3 && considerationOverview)
                  ? `Complete each ${step === 1 ? "Let's Start with You" : 'Your Dating Pool'} section before continuing. Choose a section marked Needs attention.`
                  : 'Complete this question before continuing. We moved focus to the response that needs attention.'}
              </p>
            )}
          </footer>
        </div>
      </section>
    </main>
  );
}
