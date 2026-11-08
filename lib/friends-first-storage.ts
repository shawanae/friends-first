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
  legacyTradeoffResponses,
  partnerTraits,
  politicalOptions,
  selfQualities,
} from '@/lib/friends-first-options';
import {
  AMERICAN_INDIAN_DESCRIPTION,
  AMERICAN_INDIAN_LABEL,
  scenarios,
} from '@/lib/friends-first-survey';

const STORAGE_PREFIX = 'friends-first-responses-v';
const STORAGE_VERSION = 2;
export const STORAGE_KEY = `${STORAGE_PREFIX}${STORAGE_VERSION}`;

const SCENARIO_SET_VERSION = 'closeness-autonomy-v1';
const IDENTITY_MODULE_VERSION = 'paired-comparisons-v2';
const LEGACY_AMERICAN_INDIAN_VALUE = `${AMERICAN_INDIAN_LABEL} (${AMERICAN_INDIAN_DESCRIPTION.slice(0, -1)})`;

export const blankAnswers = {
  partnerPoints: {},
  scenarioSetVersion: SCENARIO_SET_VERSION,
  identityModuleVersion: IDENTITY_MODULE_VERSION,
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
  const migrated = { ...saved };
  delete migrated.selfPoints;

  if (
    migrated['identity-ease-drive'] === 'Driven' &&
    !hasText(migrated['identity-content-drive'])
  )
    migrated['identity-content-drive'] = 'Driven';

  if (migrated.identityModuleVersion === 'paired-comparisons-v1') {
    migrated.definingQualities = Array.isArray(migrated.definingQualities)
      ? migrated.definingQualities.filter((quality) =>
          selfQualities.includes(quality),
        )
      : [];
    migrated.identityModuleVersion = IDENTITY_MODULE_VERSION;
  } else if (migrated.identityModuleVersion !== IDENTITY_MODULE_VERSION) {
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

  return migrated;
}
