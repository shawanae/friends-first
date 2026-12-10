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
const feedback = await import(await load('lib/friends-first-feedback.ts'));
const reflection = await import(await load('lib/friends-first-reflection.ts'));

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

assert.equal(pilot.comparisons.length, 8);

assert.ok(
  pilot.selected.some((x) => ['Age', 'Education'].includes(x.category)),
);

assert.ok(pilot.selected.some((x) => x.category === 'Nicotine'));

assert.equal(flow.moduleComplete(6, answers), false);

let location = { kind: 'tradeoffs-intro' };

location = flow.nextSurveyLocation(location, answers);

for (let i = 0; i < 8; i++) {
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

assert.equal(location.kind, 'appeal');

assert.equal(flow.moduleComplete(6, answers), true);

assert.equal(flow.previousSurveyLocation(location, answers).challenge, 7);

assert.notEqual(
  flow.previousSurveyLocation(location, answers).stage,
  'reflection',
);

assert.equal(flow.nextSurveyLocation(location, answers).kind, 'review');

const reloaded = storage.migrateSavedAnswers(
  JSON.parse(JSON.stringify(answers)),
);

assert.equal(flow.moduleComplete(6, reloaded), true);

const oldSixteen = storage.migrateSavedAnswers({
  ...answers,
  speedDatingVersion: 'integrated-16-three-boundaries-v1',
  'speedDating15-consider': ['A'],
});

assert.equal(oldSixteen['speedDating0-consider'], undefined);

assert.equal(oldSixteen['speedDating15-consider'], undefined);

assert.equal(oldSixteen.minAge, answers.minAge);

const newFocus = speed.reconcileSpeedAnswers(
  answers,
  { ...answers, keep1: 'Attraction' },
  'keep1',
);

assert.equal(newFocus['speedDating0-consider'], undefined);

assert.equal(newFocus.keep1, 'Attraction');

assert.equal(
  review
    .prepareSummaryAnswers(reloaded)
    .speedDatingSummary7.includes('Partner B'),
  true,
);

assert.equal(
  review.pdfSections(reloaded).find((s) => s.title === 'Speed Dating').rows
    .length,
  8,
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

const staleHeight = {
  ...fixture,
  heightPreference: 'Yes',
  minHeightFeet: '5',
  minHeightInches: '0',
  maxHeightFeet: '6',
  maxHeightInches: '0',
  flexFirm: ['Height'],
};

assert.equal(
  speed.speedPreferences(staleHeight).find((item) => item.category === 'Height')
    .exception,
  undefined,
);

assert.equal(storage.migrateSavedAnswers(staleHeight).flexFirm, undefined);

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

// Feedback requires a response without altering survey interpretation.
assert.deepEqual(flow.previewLocation('feedback'), { kind: 'feedback' });

assert.deepEqual(flow.previousSurveyLocation({ kind: 'feedback' }), {
  kind: 'review',
});

assert.deepEqual(flow.nextSurveyLocation({ kind: 'feedback' }), {
  kind: 'feedback',
});

assert.equal(feedback.feedbackComplete({}), false);

for (const response of ['Yes', 'No', 'Not sure'])
  assert.equal(feedback.feedbackComplete({ feedbackExpected: response }), true);

assert.equal(
  review.pdfSections(answers).some((s) => s.title === 'Survey Feedback'),
  false,
);

const feedbackAnswers = {
  ...answers,
  feedbackExpected: 'Yes',
  feedbackQuestion: 'identity-consistency-adaptability',
  feedbackAnswer: 'Almost always',
  feedbackReason: 'Adjusting sounded like the approved response.',
  feedbackNotes: 'The comparisons felt repetitive.',
};

assert.deepEqual(
  flow.nextSurveyLocation({ kind: 'feedback' }, feedbackAnswers),
  { kind: 'alignment' },
);

assert.deepEqual(
  flow.previousSurveyLocation({ kind: 'alignment' }, feedbackAnswers),
  { kind: 'feedback' },
);

const reloadedFeedback = storage.migrateSavedAnswers(
  JSON.parse(JSON.stringify(feedbackAnswers)),
);

assert.equal(
  feedback.feedbackExamples(reloadedFeedback)[0].reason,
  feedbackAnswers.feedbackReason,
);

assert.equal(reloadedFeedback.feedbackReason, undefined);

const secondId = 'second-example';

const withSecond = feedback.reconcileFeedbackAnswers(
  reloadedFeedback,
  { ...reloadedFeedback, feedbackEntries: ['legacy', secondId] },
  'feedbackEntries',
);

withSecond[feedback.feedbackExampleKey(secondId, 'question')] = 'partnerPoints';

withSecond[feedback.feedbackExampleKey(secondId, 'questionDetail')] =
  'The point allocation question';

withSecond[feedback.feedbackExampleKey(secondId, 'answer')] = 'Kindness';

withSecond[feedback.feedbackExampleKey(secondId, 'reason')] =
  'It sounded more socially approved.';

const restoredExamples = storage.migrateSavedAnswers(
  JSON.parse(JSON.stringify(withSecond)),
);

assert.equal(feedback.feedbackExamples(restoredExamples).length, 2);

assert.equal(
  feedback.feedbackExamples(restoredExamples)[1].questionDetail,
  'The point allocation question',
);

const multiplePdf = review
  .pdfSections(restoredExamples)
  .find((s) => s.title === 'Survey Feedback');

assert.ok(
  multiplePdf.rows.some(
    (r) => r.label.startsWith('Example 2:') && r.value === 'Kindness',
  ),
);

assert.ok(
  multiplePdf.rows.some(
    (r) =>
      r.label === 'Example 2: specific question' &&
      r.value === 'The point allocation question',
  ),
);

const edited = feedback.reconcileFeedbackAnswers(
  restoredExamples,
  {
    ...restoredExamples,
    [feedback.feedbackExampleKey(secondId, 'question')]: 'chooseMe',
  },
  feedback.feedbackExampleKey(secondId, 'question'),
);

assert.equal(
  edited[feedback.feedbackExampleKey(secondId, 'answer')],
  undefined,
);

assert.equal(
  edited[feedback.feedbackExampleKey(secondId, 'questionDetail')],
  undefined,
);

assert.equal(
  feedback.feedbackExamples(edited)[0].reason,
  feedbackAnswers.feedbackReason,
);

const removed = feedback.reconcileFeedbackAnswers(
  restoredExamples,
  { ...restoredExamples, feedbackEntries: [secondId] },
  'feedbackEntries',
);

assert.equal(
  removed[feedback.feedbackExampleKey('legacy', 'reason')],
  undefined,
);

assert.equal(feedback.feedbackExamples(removed).length, 1);

const noneLeft = feedback.reconcileFeedbackAnswers(
  removed,
  { ...removed, feedbackEntries: [] },
  'feedbackEntries',
);

assert.equal(
  feedback.feedbackExamples(storage.migrateSavedAnswers(noneLeft)).length,
  0,
);

const noExamples = feedback.reconcileFeedbackAnswers(
  restoredExamples,
  { ...restoredExamples, feedbackExpected: 'No' },
  'feedbackExpected',
);

assert.equal(
  Object.keys(noExamples).some((key) => key.startsWith('feedbackExample:')),
  false,
);

assert.equal(noExamples.feedbackNotes, feedbackAnswers.feedbackNotes);

const feedbackSection = review
  .pdfSections(reloadedFeedback)
  .find((s) => s.title === 'Survey Feedback');

assert.ok(feedbackSection.rows.some((r) => r.value.includes('past month')));

assert.ok(
  feedbackSection.rows.some((r) => r.value === feedbackAnswers.feedbackReason),
);

const hiddenFeedback = review
  .pdfSections({ ...feedbackAnswers, feedbackExpected: 'No' })
  .find((s) => s.title === 'Survey Feedback');

assert.equal(
  hiddenFeedback.rows.some((r) => r.value === 'Almost always'),
  false,
);

const adaptabilityKey = 'identity-consistency-adaptability';

const oldIdentity = storage.migrateSavedAnswers({
  ...storage.blankAnswers,
  adaptabilityQuestionVersion: 'old',
  [adaptabilityKey]: 'Often',
  'identity-reflection-action': 'Mostly Reflective',
});

assert.equal(oldIdentity[adaptabilityKey], undefined);

assert.equal(oldIdentity['identity-reflection-action'], 'Mostly Reflective');

console.log(
  'PASS: required feedback response, save/reload, conditional PDF rows, and selective adaptability migration.',
);

await fs.writeFile(
  '/private/tmp/ff-integrated-test-answers.json',
  JSON.stringify(answers),
);

console.log(
  'PASS: full focused-eight journey, A/B, explicit meeting No, all rejection reasons, reflection handoff, save/reload, Review/PDF, dependent clearing, legacy answers.',
);

const reflectionAnswers = {
  ...answers,
  alignmentQuestionVersion: 'partner-priorities-essentials-v1',
  partnerPoints: {
    Kindness: 30,
    Reliability: 30,
    Communication: 20,
    Growth: 20,
  },
  keep5: ['Kindness', 'Reliability', 'Communication', 'Growth', 'Ambition'],
  keep3: ['Kindness', 'Communication', 'Growth'],
  keep1: 'Kindness',
};

const combined = reflection.participantReflection(reflectionAnswers);

assert.equal(
  combined.priorities[0].text,
  'Kindness: 30 points · Reliability: 30 points',
);

assert.match(
  combined.priorities.find((row) => row.title === 'Across Both Exercises').text,
  /Kindness/,
);

assert.match(
  combined.priorities.find((row) => row.title === 'What Changed').text,
  /Reliability/,
);

assert.match(
  combined.priorities.find((row) => row.title === 'What Stayed Important').text,
  /Kindness/,
);

assert.equal(combined.choices.answered, 8);

assert.equal(reflection.participantReflection({}).priorities.length, 1);

const combinedPdf = review
  .pdfSections(reflectionAnswers)
  .find((section) => section.title === 'Your Reflection');

assert.deepEqual(
  combinedPdf.rows.map((row) => row.label),
  ['What You Prioritized', 'How You Chose'],
);

assert.equal(JSON.stringify(combinedPdf).includes('%'), false);

assert.equal(JSON.stringify(combinedPdf).includes('feedback'), false);

assert.deepEqual(flow.previewLocation('speed-reflection'), {
  kind: 'alignment',
});

console.log(
  'PASS: combined reflection preserves tied priorities, separates changed choices, excludes pilot feedback and percentages, and exports both sections.',
);
