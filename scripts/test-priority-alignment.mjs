import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import ts from 'typescript';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';

// Load the project's TypeScript modules without a browser or another dependency.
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

try {
  const { calculatePriorityAlignment: calculate, ALIGNMENT_QUESTION_VERSION } =
    await import(await moduleUrl('lib/friends-first-alignment.ts'));

  const { partnerTraits, essentialTraits, qualityDefinitions } = await import(
    await moduleUrl('lib/friends-first-options.ts')
  );

  const { questionDefinition } = await import(
    await moduleUrl('lib/friends-first-survey.ts')
  );

  const { migrateSavedAnswers, blankAnswers } = await import(
    await moduleUrl('lib/friends-first-storage.ts')
  );

  const { pdfSections } = await import(
    await moduleUrl('lib/friends-first-review.ts')
  );

  // A revised comparison must not reuse a choice made against the older profiles.
  const previousScenarios = {
    scenarioSetVersion: 'relationship-tradeoffs-v2',
    ...Object.fromEntries(
      Array.from({ length: 6 }, (_, i) => [
        `scenario${i}`,
        'Definitely Partner A',
      ]),
    ),
  };

  const revisedScenarios = migrateSavedAnswers(previousScenarios);
  assert.equal(revisedScenarios.scenario3, undefined);

  for (const i of [0, 1, 2, 4, 5])
    assert.equal(revisedScenarios[`scenario${i}`], 'Definitely Partner A');
  assert.equal(
    migrateSavedAnswers({ ...blankAnswers, scenario3: 'Definitely Partner B' })
      .scenario3,
    'Definitely Partner B',
  );
  assert.match(
    questionDefinition('scenario3').prompt,
    /Makes you feel accepted as you are/,
  );
  assert.match(
    questionDefinition('scenario3').prompt,
    /sometimes pushes you outside your comfort zone/,
  );

  const { createSurveyNavigation } = await import(
    await moduleUrl('lib/friends-first-navigation.ts')
  );

  const { identityDimensions, identityAnswerKey, identityResponseOptions } =
    await import(await moduleUrl('lib/friends-first-survey.ts'));

  const paired = identityDimensions.find(
    (dimension) => dimension.key === 'independence-collaboration',
  );

  assert.ok(paired);
  assert.equal(
    identityResponseOptions(paired).includes('It depends on the situation'),
    false,
  );

  const migratedIdentity = migrateSavedAnswers({
    ...blankAnswers,
    [identityAnswerKey(paired)]: 'It depends on the situation',
    [identityAnswerKey(identityDimensions[1])]: identityResponseOptions(
      identityDimensions[1],
    )[0],
  });

  assert.equal(migratedIdentity[identityAnswerKey(paired)], undefined);
  assert.equal(
    migratedIdentity[identityAnswerKey(identityDimensions[1])],
    identityResponseOptions(identityDimensions[1])[0],
  );

  const { strengthScreenComplete, hasList, hasText } = await import(
    await moduleUrl('lib/friends-first-flow.ts')
  );

  const selfNavigation = createSurveyNavigation({
    aboutScreenDefinitions: [],
    considerationScreenDefinitions: [],
    scenariosLength: 6,
    strengthQuestionCount: identityDimensions.length,
    surveyModuleSteps: [2],
    moduleComplete: () => false,
    strengthScreenComplete,
    hasList,
    hasText,
  });

  let selfLocation = { kind: 'self', screen: 'comparisons' };
  const selfAnswers = {};

  for (let question = 0; question < identityDimensions.length; question++) {
    assert.equal(
      selfNavigation.surveyLocationView(selfLocation).selfQuestion,
      question,
    );
    assert.equal(strengthScreenComplete(1, selfAnswers, question), false);
    assert.equal(
      selfNavigation.firstIncompleteLocation(selfAnswers).question,
      question,
    );
    const dimension = identityDimensions[question];
    selfAnswers[identityAnswerKey(dimension)] =
      identityResponseOptions(dimension)[0];
    assert.equal(strengthScreenComplete(1, selfAnswers, question), true);
    const following = selfNavigation.nextSurveyLocation(selfLocation);
    assert.equal(
      selfNavigation.surveyLocationView(
        selfNavigation.previousSurveyLocation(following),
      ).selfQuestion,
      question,
    );
    selfLocation = following;
  }

  assert.equal(selfLocation.screen, 'defining');
  assert.equal(
    selfNavigation.firstIncompleteLocation(selfAnswers).screen,
    'defining',
  );
  assert.equal(
    selfNavigation.nextSurveyLocation(selfLocation).kind,
    'dating-intro',
  );
  assert.equal(
    strengthScreenComplete(2, { definingQualities: ['Kindness', 'Curiosity'] }),
    false,
  );
  assert.equal(
    strengthScreenComplete(2, {
      definingQualities: ['Kindness', 'Curiosity', 'Ambition'],
    }),
    true,
  );

  const points = [30, 25, 20, 10, 8, 4, 2, 1];

  const answers = {
    ...blankAnswers,
    partnerPoints: Object.fromEntries(
      partnerTraits.map((trait, index) => [trait, points[index]]),
    ),
    keep5: partnerTraits.slice(0, 5),
    keep3: partnerTraits.slice(0, 3),
    keep1: partnerTraits[0],
  };

  assert.equal(calculate(answers).score, 100);

  const reverse = {
    ...answers,
    keep5: partnerTraits.slice(3),
    keep3: partnerTraits.slice(5),
    keep1: partnerTraits[7],
  };

  assert.ok(calculate(reverse).score < 50);

  const nearTie = {
    ...reverse,
    partnerPoints: Object.fromEntries(
      partnerTraits.map((trait, index) => [
        trait,
        [18, 12, 12, 12, 12, 12, 11, 11][index],
      ]),
    ),
  };

  assert.ok(
    calculate(nearTie).score >= 75,
    'Small reversals beyond the allowance must have a limited penalty.',
  );
  assert.equal(
    calculate({
      ...answers,
      partnerPoints: Object.fromEntries(
        partnerTraits.map((trait, index) => [trait, index < 4 ? 13 : 12]),
      ),
    }).status,
    'similar-priorities',
  );
  const result = calculate(answers);
  assert.equal(
    new Set(
      result.comparisons.map((pair) =>
        [pair.kept, pair.released].sort((a, b) => a.localeCompare(b)).join('|'),
      ),
    ).size,
    result.comparisons.length,
  );
  assert.ok(result.comparisons.every((pair) => pair.gap > 0));
  assert.equal(
    calculate({
      ...answers,
      keep5: [...answers.keep5].reverse(),
      keep3: [...answers.keep3].reverse(),
    }).score,
    result.score,
  );

  for (const change of [
    { keep1: '' },
    { keep3: [partnerTraits[0], partnerTraits[0], partnerTraits[1]] },
    { keep1: partnerTraits[7] },
    { partnerPoints: {} },
    { partnerPoints: { ...answers.partnerPoints, [partnerTraits[0]]: -1 } },
    { partnerPoints: { ...answers.partnerPoints, Unknown: 0 } },
    {
      partnerPoints: {
        ...answers.partnerPoints,
        [partnerTraits[0]]: 30.5,
        [partnerTraits[1]]: 24.5,
      },
    },
  ])
    assert.equal(calculate({ ...answers, ...change }).status, 'incomplete');
  assert.equal(
    calculate({ ...answers, alignmentQuestionVersion: 'future-version' })
      .status,
    'unsupported-version',
  );
  assert.equal(
    calculate({ ...answers, alignmentQuestionVersion: '' }).score,
    null,
  );
  const legacy = { ...answers };
  delete legacy.alignmentQuestionVersion;
  assert.equal(calculate(migrateSavedAnswers(legacy)).inferredVersion, true);
  assert.equal(
    migrateSavedAnswers({
      ...answers,
      alignmentQuestionVersion: 'future-version',
    }).alignmentQuestionVersion,
    'future-version',
  );
  assert.deepEqual(
    migrateSavedAnswers(migrateSavedAnswers(legacy)),
    migrateSavedAnswers(legacy),
  );

  const reflection = pdfSections(answers).find(
    (section) => section.title === 'Your Reflection',
  );

  assert.deepEqual(
    reflection.rows.map((row) => row.label),
    ['What You Prioritized', 'How You Chose'],
  );
  assert.equal(JSON.stringify(reflection).includes('%'), false);
  assert.equal(
    calculate({
      ...answers,
      scenario0: 'Definitely Partner B',
      religion: 'Other',
      flexFirm: ['Age'],
    }).score,
    result.score,
  );
  assert.deepEqual(
    [...partnerTraits].sort((a, b) => a.localeCompare(b)),
    [...essentialTraits].sort((a, b) => a.localeCompare(b)),
  );

  // Wording or definitions affecting this comparison require an explicit version review.
  const frozenQuestions = {
    traits: partnerTraits,
    definitions: [...qualityDefinitions],
    questions: ['partnerPoints', 'keep5', 'keep3', 'keep1'].map((key) =>
      questionDefinition(key),
    ),
  };

  const fingerprint = createHash('sha256')
    .update(JSON.stringify(frozenQuestions))
    .digest('hex');

  assert.equal(ALIGNMENT_QUESTION_VERSION, 'partner-priorities-essentials-v1');
  assert.equal(
    fingerprint,
    '8a846ae9966971a838e62e8e2a78b397abde31db934b56bd3a392a8f5d87f22b',
    'Scored questions changed: review and version the alignment question set.',
  );
  console.log(
    'PASS: alignment direction, ties, incomplete/invalid answers, single-count pairs, answer order, version handling, saved-response migration, scope, PDF mapping, and frozen question wording.',
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
