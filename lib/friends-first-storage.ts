import {
  SPEED_DATING_VERSION,
  clearSpeedChoices,
  speedContext,
} from '@/lib/friends-first-speed-dating';
import {
  answerList,
  answerPoints,
  answerText,
  isText,
  type Answers,
  type AnswerValue,
} from '@/lib/friends-first-answers';
import {
  ANY_POLITICAL_OUTLOOK,
  considerationPoliticalOptions,
  considerationReligionOptions,
  drawTraits,
  essentialTraits,
  lifeValues,
  legacyTradeoffResponses,
  partnerTraits,
  politicalOptions,
  selfQualities,
} from '@/lib/friends-first-options';
import {
  AMERICAN_INDIAN_DESCRIPTION,
  AMERICAN_INDIAN_LABEL,
  identityAnswerKey,
  identityDimensions,
  identityFrequencyPrompt,
  scenarios,
} from '@/lib/friends-first-survey';
import { ALIGNMENT_QUESTION_VERSION } from '@/lib/friends-first-alignment';
import {
  boundaryQuestions,
  boundaryRelevant,
} from '@/lib/friends-first-boundaries';
import { migrateFeedbackAnswers } from '@/lib/friends-first-feedback';

const STORAGE_PREFIX = 'friends-first-responses-v';
const STORAGE_VERSION = 2;
export const STORAGE_KEY = `${STORAGE_PREFIX}${STORAGE_VERSION}`;

const SCENARIO_SET_VERSION = 'comfort-growth-v3';
const ADAPTABILITY_QUESTION_VERSION = 'past-month-plans-v1';
const IDENTITY_MODULE_VERSION = 'contextual-tendencies-v3';
const FLEXIBILITY_VERSION = 'separate-children-and-age-v2';
const BOUNDARY_VERSION = 'dating-pool-follow-ups-v1';
const LEGACY_AMERICAN_INDIAN_VALUE = `${AMERICAN_INDIAN_LABEL} (${AMERICAN_INDIAN_DESCRIPTION.slice(0, -1)})`;

export const blankAnswers = {
  alignmentQuestionVersion: ALIGNMENT_QUESTION_VERSION,
  alignmentVersionSource: 'recorded-with-version',
  partnerPoints: {},
  scenarioSetVersion: SCENARIO_SET_VERSION,
  identityModuleVersion: IDENTITY_MODULE_VERSION,
  adaptabilityQuestionVersion: ADAPTABILITY_QUESTION_VERSION,
  flexibilityVersion: FLEXIBILITY_VERSION,
  boundaryVersion: BOUNDARY_VERSION,
  speedDatingVersion: SPEED_DATING_VERSION,
} satisfies Answers;

const hasText = (value: AnswerValue | undefined) =>
  isText(value) && value.trim().length > 0;

export function removeSavedResponseVersions(includeCurrent = false) {
  for (let index = localStorage.length - 1; index >= 0; index -= 1) {
    const key = localStorage.key(index);

    if (!key?.startsWith(STORAGE_PREFIX)) continue;
    const version = Number(key.slice(STORAGE_PREFIX.length));

    if (!Number.isInteger(version) || version < 1) continue;

    if (includeCurrent || version < STORAGE_VERSION)
      localStorage.removeItem(key);
  }
}

export function migrateSavedAnswers(saved: Answers) {
  const migrated = migrateFeedbackAnswers(saved);

  if (!migrated.alignmentQuestionVersion) {
    migrated.alignmentQuestionVersion = ALIGNMENT_QUESTION_VERSION;
    migrated.alignmentVersionSource = 'inferred-from-compatible-answers';
  }

  delete migrated.selfPoints;

  // Newly added categories need an explicit classification on existing surveys.
  if (migrated.flexibilityVersion !== FLEXIBILITY_VERSION) {
    delete migrated.flexFirm;
    delete migrated.flexStrong;
    delete migrated.flexMinAge;
    delete migrated.flexMaxAge;
    migrated.flexibilityVersion = FLEXIBILITY_VERSION;
  }

  if (migrated.dateChildren === 'Depends') {
    for (const key of ['flexFirm', 'flexStrong']) {
      if (!Array.isArray(migrated[key])) continue;

      const remaining = answerList(migrated[key]).filter(
        (category) => category !== 'Existing children',
      );

      if (remaining.length > 0) migrated[key] = remaining;
      else delete migrated[key];
    }
  }

  if (migrated.boundaryVersion !== BOUNDARY_VERSION) {
    const legacyCategory = {
      ageRange: 'Age',
      dateRace: 'Race/Ethnicity',
      dateReligion: 'Religion/Worldview',
      datePolitics: 'Politics',
      dateEducation: 'Education',
      dateAlcohol: 'Alcohol',
      dateNicotine: 'Nicotine',
      dateCannabis: 'Cannabis',
      dateExercise: 'Exercise',
      datePets: 'Pets',
    } satisfies Record<string, string>;

    for (const question of boundaryQuestions) {
      if (!boundaryRelevant(question.screenId, migrated)) continue;

      const category = legacyCategory[question.screenId];

      if (answerList(migrated.flexFirm).includes(category))
        migrated[question.key] = 'No';
      else if (answerList(migrated.flexStrong).includes(category))
        migrated[question.key] = 'Maybe';
    }

    migrated.boundaryVersion = BOUNDARY_VERSION;
  }

  // The current survey no longer asks for these classifications. Retain them
  // only long enough to migrate older boundary answers above.
  delete migrated.flexFirm;
  delete migrated.flexStrong;

  if (Array.isArray(migrated.chooseMe))
    migrated.chooseMe = migrated.chooseMe.filter((trait) =>
      drawTraits.includes(trait),
    );

  if (Array.isArray(migrated.keep5))
    migrated.keep5 = migrated.keep5.filter((trait) =>
      essentialTraits.includes(trait),
    );

  if (Array.isArray(migrated.keep3))
    migrated.keep3 = migrated.keep3.filter((trait) =>
      answerList(migrated.keep5).includes(trait),
    );

  if (
    hasText(migrated.keep1) &&
    !answerList(migrated.keep3).includes(answerText(migrated.keep1))
  )
    delete migrated.keep1;

  if (
    migrated['identity-ease-drive'] === 'Driven' &&
    !hasText(migrated['identity-content-drive'])
  )
    migrated['identity-content-drive'] = 'Driven';

  if (Array.isArray(migrated.lifeValues))
    migrated.lifeValues = [
      ...new Set(
        migrated.lifeValues.map((value) =>
          value === 'Security' ? 'Stability' : value,
        ),
      ),
    ].filter((value) => lifeValues.includes(value));

  if (migrated.identityModuleVersion !== IDENTITY_MODULE_VERSION) {
    migrated.definingQualities = Array.isArray(migrated.definingQualities)
      ? migrated.definingQualities.filter((quality) =>
          selfQualities.includes(quality),
        )
      : [];

    for (const key of Object.keys(migrated)) {
      if (key.startsWith('strength-') || key.startsWith('identity-'))
        delete migrated[key];
    }

    migrated.identityModuleVersion = IDENTITY_MODULE_VERSION;
  }

  if (migrated.adaptabilityQuestionVersion !== ADAPTABILITY_QUESTION_VERSION) {
    delete migrated['identity-consistency-adaptability'];
    migrated.adaptabilityQuestionVersion = ADAPTABILITY_QUESTION_VERSION;
  }

  for (const dimension of identityDimensions) {
    const key = identityAnswerKey(dimension);

    if (
      !identityFrequencyPrompt(dimension) &&
      migrated[key] === 'It depends on the situation'
    )
      delete migrated[key];
  }

  if (!hasText(migrated.heightPreference)) {
    if (migrated.heightNoPreference === 'No preference')
      migrated.heightPreference = 'No';
    else if (hasText(migrated.minHeightFeet) || hasText(migrated.maxHeightFeet))
      migrated.heightPreference = 'Yes';
  }

  if (Array.isArray(migrated.dateEducation)) {
    migrated.dateEducation = answerList(migrated.dateEducation).map((value) =>
      value === 'No preference' ? 'Any education level' : value,
    );
  }

  if (Array.isArray(migrated.dateExercise)) {
    migrated.dateExercise = answerList(migrated.dateExercise).map((value) =>
      value === 'Any activity level' ? 'Any exercise habit' : value,
    );
  }

  if (migrated.scenarioSetVersion !== SCENARIO_SET_VERSION) {
    const isPreviousSet =
      migrated.scenarioSetVersion === 'closeness-autonomy-v1';

    for (let index = 0; index < scenarios.length; index += 1) {
      // Only Scenario 4 changes from v2. Earlier v1 retains Scenario 3 only.
      if (
        migrated.scenarioSetVersion === 'relationship-tradeoffs-v2' &&
        index !== 3
      )
        continue;

      if (isPreviousSet && index === 2) continue;
      delete migrated[`scenario${index}`];
    }

    migrated.scenarioSetVersion = SCENARIO_SET_VERSION;
  }

  if (migrated.partnerPoints && !Array.isArray(migrated.partnerPoints)) {
    const points = answerPoints(migrated.partnerPoints);

    migrated.partnerPoints = Object.fromEntries(
      partnerTraits.flatMap((trait) =>
        Object.hasOwn(points, trait) ? [[trait, points[trait]]] : [],
      ),
    );
  }

  for (let index = 0; index < scenarios.length; index += 1) {
    const key = `scenario${index}`;
    const response = migrated[key];

    if (isText(response)) {
      const updated = legacyTradeoffResponses.get(response);

      if (updated) migrated[key] = updated;
    }
  }

  for (const key of ['race', 'dateRace']) {
    if (Array.isArray(migrated[key])) {
      migrated[key] = answerList(migrated[key]).map((value) =>
        value === LEGACY_AMERICAN_INDIAN_VALUE ? AMERICAN_INDIAN_LABEL : value,
      );
    }
  }

  if (Array.isArray(migrated.petTypes)) {
    migrated.petTypes = answerList(migrated.petTypes).map((value) =>
      value === 'Reptiles' ? 'Reptile(s)' : value,
    );
  }

  if (migrated.religion === 'Spiritual but not Religious')
    migrated.religion = 'Spiritual but not religious';

  if (Array.isArray(migrated.dateReligion)) {
    migrated.dateReligion = answerList(migrated.dateReligion)
      .map((value) =>
        value === 'Spiritual but not Religious'
          ? 'Spiritual but not religious'
          : value,
      )
      .filter((value) => considerationReligionOptions.includes(value));
  }

  if (!politicalOptions.includes(answerText(migrated.politics)))
    delete migrated.politics;

  if (Array.isArray(migrated.datePolitics)) {
    migrated.datePolitics = answerList(migrated.datePolitics)
      .map((value) =>
        value === "My partner's political outlook is not important to me"
          ? ANY_POLITICAL_OUTLOOK
          : value,
      )
      .filter((value) => considerationPoliticalOptions.includes(value));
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

  if (
    migrated.speedDatingVersion !== SPEED_DATING_VERSION ||
    (migrated.speedDatingContext &&
      migrated.speedDatingContext !== speedContext(migrated))
  ) {
    const cleaned = clearSpeedChoices(migrated);
    cleaned.speedDatingVersion = SPEED_DATING_VERSION;

    return cleaned;
  }

  return migrated;
}
