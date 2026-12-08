import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ts from 'typescript';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
const cache = new Map();
async function load(file) {
  if (cache.has(file)) return cache.get(file);
  let code = ts.transpileModule(await fs.readFile(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  for (const match of code.matchAll(/from ['"](@\/lib\/[^'"]+)['"]/g))
    code = code.replaceAll(
      match[1],
      await load(match[1].replace('@/', '') + '.ts'),
    );
  code = code.replace(
    /from ['"](\.\.\/public\/[^'"]+\.mjs)['"]/g,
    (_, target) =>
      `from '${pathToFileURL(resolve(dirname(file), target)).href}'`,
  );
  const url =
    'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
  cache.set(file, url);
  return url;
}
const speed = await import(await load('lib/friends-first-speed-dating.ts'));
const flow = await import(await load('lib/friends-first-flow.ts'));
const storage = await import(await load('lib/friends-first-storage.ts'));
const review = await import(await load('lib/friends-first-review.ts'));
const fixture = {
  ...storage.blankAnswers,
  minAge: '22',
  maxAge: '24',
  boundaryAge: 'No',
  heightPreference: 'No',
  dateEducation: ["Bachelor's Degree", 'Master’s Degree'],
  boundaryEducation: 'No',
  dateNicotine: ['Does not use nicotine'],
  boundaryNicotine: 'Maybe',
  dateRace: ['People of any racial/ethnic group'],
};
let answers = { ...fixture };
const put = (key, value) => {
  answers = speed.reconcileSpeedAnswers(
    answers,
    { ...answers, [key]: value },
    key,
  );
};
const pilot = speed.speedPilot(answers);
assert.equal(pilot.comparisons.length, 16);
assert.ok(
  pilot.selected.some((x) => ['Age', 'Education'].includes(x.category)),
);
assert.ok(pilot.selected.some((x) => x.category === 'Nicotine'));
assert.equal(flow.moduleComplete(6, answers), false);
let location = { kind: 'tradeoffs-intro' };
location = flow.nextSurveyLocation(location, answers);
for (let i = 0; i < 16; i++) {
  assert.equal(location.challenge, i);
  assert.equal(speed.speedStageComplete(answers, i, 'consider'), false);
  const trial = pilot.comparisons[i];
  const side = trial.partners[trial.partners.length - 1];
  put(speed.speedKey(i, 'consider'), [side]);
  assert.equal(speed.speedStageComplete(answers, i, 'consider'), true);
  location = flow.nextSurveyLocation(location, answers);
  assert.equal(location.stage, 'meet');
  assert.equal(speed.speedStageComplete(answers, i, 'meet'), false);
  put(speed.speedKey(i, 'meet'), i % 2 ? [side] : []);
  location = flow.nextSurveyLocation(location, answers);
  assert.equal(location.stage, 'reasons');
  const rejected = speed.speedReasons(answers, i);
  for (const rejectedSide of rejected)
    put(speed.speedKey(i, `reason${rejectedSide}`), ['Overall Combination']);
  assert.equal(speed.speedTrialComplete(answers, i), true);
  location = flow.nextSurveyLocation(location, answers);
}
assert.equal(location.stage, 'reflection');
assert.equal(flow.moduleComplete(6, answers), true);
assert.equal(flow.nextSurveyLocation(location, answers).kind, 'appeal');
const reloaded = storage.migrateSavedAnswers(
  JSON.parse(JSON.stringify(answers)),
);
assert.equal(flow.moduleComplete(6, reloaded), true);
assert.equal(
  review
    .prepareSummaryAnswers(reloaded)
    .speedDatingSummary15.includes('Partner C'),
  true,
);
assert.equal(
  review.pdfSections(reloaded).find((s) => s.title === 'Speed Dating').rows
    .length,
  17,
);
assert.ok(
  !review.pdfSections(reloaded).some((s) => s.title === 'Who Would You Choose'),
);
const changed = speed.reconcileSpeedAnswers(
  answers,
  { ...answers, minAge: '25', maxAge: '29' },
  'minAge',
);
assert.equal(speed.speedConsidered(changed, 0), null);
assert.equal(changed.dateEducation[0], "Bachelor's Degree");
const edit = speed.reconcileSpeedAnswers(
  answers,
  { ...answers, [speed.speedKey(0, 'consider')]: ['B'] },
  speed.speedKey(0, 'consider'),
);
assert.equal(speed.speedMeeting(edit, 0), null);
assert.equal(edit[speed.speedKey(0, 'reasonB')], undefined);
assert.equal(speed.speedStageComplete(edit, 0, 'meet'), false);
const legacy = storage.migrateSavedAnswers({
  ...fixture,
  scenario0: 'Definitely Partner A',
});
assert.equal(flow.moduleComplete(6, legacy), false);
assert.equal(legacy.minAge, '22');
assert.equal(legacy.scenario0, 'Definitely Partner A');
const none = {
  ...fixture,
  speedDatingContext: speed.speedContext(fixture),
  [speed.speedKey(0, 'consider')]: [],
};
assert.deepEqual(speed.speedStages(none, 0), ['consider', 'reasons']);
const both = {
  ...fixture,
  speedDatingContext: speed.speedContext(fixture),
  [speed.speedKey(0, 'consider')]: ['A', 'B'],
};
assert.deepEqual(speed.speedStages(both, 0), ['consider', 'meet']);
await fs.writeFile(
  '/private/tmp/ff-integrated-test-answers.json',
  JSON.stringify(answers),
);
console.log(
  'PASS: full 16-comparison journey, A/B/C, explicit meeting No, all rejection reasons, reflection handoff, save/reload, Review/PDF, dependent clearing, legacy answers.',
);
