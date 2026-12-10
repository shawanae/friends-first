import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ts from 'typescript';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';

const modules = new Map();

async function moduleUrl(file) {
  if (modules.has(file)) return modules.get(file);

  let code = ts.transpileModule(await fs.readFile(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;

  for (const match of code.matchAll(/from ['"](@\/lib\/[^'"]+)['"]/g)) {
    code = code.replaceAll(
      match[1],
      await moduleUrl(match[1].replace('@/', '') + '.ts'),
    );
  }

  code = code.replace(
    /from ['"](\.\.\/public\/[^'"]+\.mjs)['"]/g,
    (_, target) =>
      `from '${pathToFileURL(resolve(dirname(file), target)).href}'`,
  );

  const url =
    'data:text/javascript;base64,' + Buffer.from(code).toString('base64');

  modules.set(file, url);

  return url;
}

const { boundaryComplete, boundaryRelevant } = await import(
  await moduleUrl('lib/friends-first-boundaries.ts')
);

const { orderSelectionsAsPresented } = await import(
  await moduleUrl('lib/friends-first-display.ts')
);

const {
  considerationScreenComplete,
  moduleComplete,
  nextSurveyLocation,
  previousSurveyLocation,
} = await import(await moduleUrl('lib/friends-first-flow.ts'));

const { migrateSavedAnswers, blankAnswers } = await import(
  await moduleUrl('lib/friends-first-storage.ts')
);

const { prepareSummaryAnswers, pdfSections } = await import(
  await moduleUrl('lib/friends-first-review.ts')
);

const answers = {
  ...blankAnswers,
  minAge: '27',
  maxAge: '31',
  heightPreference: 'No',
  dateGender: ['Women'],
  dateGenderAlign: 'It depends',
  dateRace: ['People of any racial/ethnic group'],
  dateReligion: ['Any religion, spirituality, or worldview'],
  datePolitics: ['Any political outlook'],
  dateEducation: ['Any education level'],
  dateChildren: 'Depends',
  partnerChildren: 'No preference',
  dateAlcohol: ['Any alcohol-use habit'],
  dateNicotine: ['Any nicotine-use habit'],
  dateCannabis: ['Any cannabis-use habit'],
  dateExercise: ['Any exercise habit'],
  datePets: ['Any pet ownership situation'],
};

assert.deepEqual(
  orderSelectionsAsPresented(
    ['Occasionally uses cannabis', 'Does not use cannabis'],
    ['Does not use cannabis', 'Occasionally uses cannabis'],
  ),
  ['Does not use cannabis', 'Occasionally uses cannabis'],
);

const savedOutOfOrder = {
  ...answers,
  dateCannabis: ['Occasionally uses cannabis', 'Does not use cannabis'],
  datePets: ['Cat owner', 'No pets', 'Reptile owner'],
};

assert.deepEqual(prepareSummaryAnswers(savedOutOfOrder).dateCannabis, [
  'Does not use cannabis',
  'Occasionally uses cannabis',
]);

assert.deepEqual(prepareSummaryAnswers(savedOutOfOrder).datePets, [
  'No pets',
  'Cat owner',
  'Reptile owner',
]);

const orderedPdfRows = pdfSections(savedOutOfOrder)[2].rows;
const partialPdfRows = pdfSections({ ...blankAnswers, age: '30' })[0].rows;

assert.equal(
  partialPdfRows.find((row) => row.label === 'What is your age?')?.value,
  '30',
);

assert.equal(
  orderedPdfRows.find((row) => row.label.includes('gender identity differs'))
    ?.value,
  'It depends',
);

assert.equal(
  orderedPdfRows.find((row) => row.label.includes('cannabis-use habits'))
    ?.value,
  'Does not use cannabis, Occasionally uses cannabis',
);

assert.equal(
  orderedPdfRows.find((row) => row.label.includes('pet ownership situations'))
    ?.value,
  'No pets, Cat owner, Reptile owner',
);

assert.equal(boundaryRelevant('ageRange', answers), true);

assert.equal(boundaryRelevant('dateRace', answers), false);

assert.equal(boundaryRelevant('dateChildren', answers), false);

assert.equal(boundaryComplete('ageRange', answers), false);

assert.equal(considerationScreenComplete(0, answers), false);

assert.equal(
  moduleComplete(3, {
    ...answers,
    boundaryAge: 'No',
    dateGenderAlign: undefined,
  }),
  false,
);

assert.equal(moduleComplete(3, answers), false);

const firmAge = { ...answers, boundaryAge: 'No' };

assert.equal(boundaryComplete('ageRange', firmAge), true);

assert.equal(moduleComplete(3, firmAge), true);

assert.deepEqual(
  nextSurveyLocation(
    { kind: 'dating-question', screenId: 'ageRange' },
    firmAge,
  ),
  { kind: 'dating-follow-up', screenId: 'ageRange' },
);

assert.deepEqual(
  nextSurveyLocation(
    { kind: 'dating-follow-up', screenId: 'ageRange' },
    firmAge,
  ),
  { kind: 'dating-question', screenId: 'heightRange' },
);

assert.deepEqual(
  previousSurveyLocation(
    { kind: 'dating-question', screenId: 'heightRange' },
    firmAge,
  ),
  { kind: 'dating-follow-up', screenId: 'ageRange' },
);

const fullAgeRange = {
  ...firmAge,
  minAge: '20',
  maxAge: '100',
};

assert.equal(boundaryRelevant('ageRange', fullAgeRange), false);

assert.equal(boundaryComplete('ageRange', fullAgeRange), true);

assert.equal(
  moduleComplete(3, { ...fullAgeRange, boundaryAge: undefined }),
  true,
);

assert.deepEqual(
  nextSurveyLocation(
    { kind: 'dating-question', screenId: 'ageRange' },
    fullAgeRange,
  ),
  { kind: 'dating-question', screenId: 'heightRange' },
);

assert.deepEqual(
  previousSurveyLocation(
    { kind: 'dating-question', screenId: 'heightRange' },
    fullAgeRange,
  ),
  { kind: 'dating-question', screenId: 'ageRange' },
);

assert.equal(
  pdfSections({
    ...fullAgeRange,
    boundaryAge: 'Maybe',
    flexMinAge: '20',
    flexMaxAge: '100',
  })[2].rows.some(
    (row) =>
      row.label.includes('outside this age range') ||
      row.label.includes('widest age range'),
  ),
  false,
);

const wideAge = {
  ...answers,
  boundaryAge: 'Maybe',
  flexMinAge: '25',
  flexMaxAge: '35',
};

assert.equal(boundaryComplete('ageRange', wideAge), true);

assert.equal(
  boundaryComplete('ageRange', { ...wideAge, flexMinAge: '28' }),
  false,
);

assert.equal(
  boundaryComplete('ageRange', { ...wideAge, flexMaxAge: '30' }),
  false,
);

assert.equal(
  boundaryComplete('ageRange', { ...wideAge, flexMinAge: '19' }),
  false,
);

assert.equal(
  boundaryComplete('ageRange', { ...wideAge, flexMaxAge: '101' }),
  false,
);

assert.equal(moduleComplete(3, wideAge), true);

const narrowRace = { ...firmAge, dateRace: ['Asian'] };

assert.equal(boundaryRelevant('dateRace', narrowRace), true);

assert.equal(moduleComplete(3, narrowRace), false);

assert.equal(moduleComplete(3, { ...narrowRace, boundaryRace: 'Yes' }), true);

assert.equal(
  prepareSummaryAnswers({ ...narrowRace, boundaryRace: 'Yes' }).boundaryRace,
  'Would consider outside these preferences',
);

const migrated = migrateSavedAnswers({
  ...answers,
  boundaryVersion: 'older',
  flexFirm: ['Age', 'Race/Ethnicity'],
  flexStrong: ['Pets'],
  dateRace: ['Asian'],
  datePets: ['Dog owner'],
});

assert.equal(migrated.boundaryAge, 'No');

assert.equal(migrated.boundaryRace, 'No');

assert.equal(migrated.boundaryPets, 'Maybe');

assert.equal(migrated.boundaryReligion, undefined);

assert.equal(migrated.flexFirm, undefined);

assert.equal(migrated.flexStrong, undefined);

const sections = pdfSections({ ...narrowRace, boundaryRace: 'Yes' });

assert.equal(sections.length, 8);

assert.equal(sections[2].title, 'Your Dating Pool');

assert.equal(
  sections.some((section) => section.title === 'Where Do You Draw the Line'),
  false,
);

assert.equal(
  sections[2].rows.some(
    (row) =>
      row.label.includes('racial or ethnic group') &&
      row.value === 'Would consider outside these preferences',
  ),
  true,
);

console.log(
  'PASS: selective follow-ups, age bounds, navigation, saved-answer migration, module count, and PDF review.',
);
