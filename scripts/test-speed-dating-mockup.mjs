import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  buildPilot,
  comparisons,
  qualityDescriptions,
} from '../public/mockups/speed-dating/profiles.mjs';
import { examples } from '../public/mockups/speed-dating/examples.mjs';
import {
  selectBoundaries,
  preferenceStatus,
} from '../public/mockups/speed-dating/boundaries.mjs';
import { buildReflection } from '../public/mockups/speed-dating/reflection.mjs';

const source = readFileSync(
  new URL('../lib/friends-first-options.ts', import.meta.url),
  'utf8',
);

const names = [
  ...source
    .match(/export const partnerTraits = \[([\s\S]*?)\];/)[1]
    .matchAll(/'([^']+)'/g),
].map((m) => m[1]);

const both = (preference) => ({ considered: ['A', 'B'], preference });

test('16 comparisons include three clean appearances per quality with distinct wording and opponents', () => {
  assert.deepEqual(
    Object.keys(qualityDescriptions).sort((a, b) => a.localeCompare(b)),
    names.sort((a, b) => a.localeCompare(b)),
  );
  assert.equal(comparisons.length, 16);
  assert.equal(new Set(comparisons.map((t) => t.id)).size, 16);
  assert.equal(comparisons.slice(0, 12).filter((t) => t.category).length, 0);

  for (const q of names) {
    const cases = comparisons
      .slice(0, 12)
      .filter((t) => t.qualityPair.includes(q));
    assert.equal(cases.length, 3, q);
    assert.equal(
      new Set(cases.map((t) => t.qualityPair.find((x) => x !== q))).size,
      3,
      q,
    );
    assert.equal(
      new Set(cases.map((t) => t.A.behaviors.find((b) => b.quality === q).text))
        .size,
      3,
      q,
    );

    const strongA = cases.filter(
      (t) => t.A.behaviors.find((b) => b.quality === q).strength === 'strong',
    ).length;

    assert.ok(strongA >= 1 && strongA <= 2, q);
  }
});

test('neither Partner dominates both qualities', () => {
  for (const t of comparisons)
    for (const side of ['A', 'B']) {
      assert.equal(new Set(t[side].qualities).size, 2);
      assert.equal(
        t[side].behaviors.filter((b) => b.strength === 'strong').length,
        1,
      );
      assert.equal(
        t[side].behaviors.filter((b) => b.strength === 'moderate').length,
        1,
      );
    }
});

test('all example sets generate valid controls and only one outside field on one Partner in boundary tasks', () => {
  for (const e of Object.values(examples)) {
    const p = buildPilot(e.preferences);
    assert.equal(p.comparisons.length, 16);

    for (const t of p.comparisons) {
      const outs = t.partners.flatMap((s) =>
        t[s].fields.filter((f) => !f.inside).map((f) => ({ s, f })),
      );

      assert.equal(outs.length, t.category ? 1 : 0);

      if (t.category) {
        assert.equal(outs[0].s, t.outside);
        assert.equal(outs[0].f.category, t.category);
      }

      for (const side of t.partners) {
        for (const f of t[side].fields.filter((f) => f.category !== t.category))
          assert.deepEqual(
            f,
            t[t.partners[0]].fields.find((x) => x.category === f.category),
          );
      }
    }
  }
});

test('boundary selection uses explicit No plus Maybe/Yes; no missing classification or any option is invented', () => {
  const p = buildPilot(examples.heightNicotine.preferences);
  assert.deepEqual(
    p.selected.map((x) => x.exception),
    ['No', 'Maybe'],
  );
  assert.ok(
    p.coverage.some(
      (r) =>
        r.category === 'Age' &&
        !r.tested &&
        r.reason === 'Exception answer not supplied',
    ),
  );
  assert.equal(
    buildPilot(examples.noBoundaries.preferences).selected.length,
    0,
  );
  assert.equal(
    buildPilot(examples.noBoundaries.preferences).comparisons.filter(
      (t) => t.category,
    ).length,
    0,
  );
  assert.equal(
    preferenceStatus({
      category: 'Education',
      inside: ['degree'],
      outside: ['other'],
      exception: 'Firm',
    }),
    'Exception answer not supplied',
  );
  assert.equal(
    preferenceStatus({
      category: 'Height',
      range: { min: 36, max: 107 },
      exception: 'No',
    }),
    'No valid outside-range example',
  );
  assert.match(
    preferenceStatus({
      category: 'Education',
      inside: ['degree'],
      outside: ['DEGREE'],
      exception: 'No',
    }),
    /distinct/,
  );
});

test('eligible boundaries rotate reproducibly across session identifiers instead of always testing basics', () => {
  const pool = ['Education', 'Nicotine', 'Pets', 'Religion/Worldview'].map(
    (category) => ({
      category,
      inside: ['inside'],
      outside: ['outside'],
      exception: 'No',
    }),
  );

  assert.deepEqual(selectBoundaries(pool, 'a'), selectBoundaries(pool, 'a'));
  const selected = new Set();

  for (let n = 0; n < 50; n++)
    selectBoundaries(pool, String(n)).selected.forEach((p) =>
      selected.add(p.category),
    );
  assert.equal(selected.size, 4);
  assert.throws(() => selectBoundaries([pool[0], pool[0]]));
});

test('numeric outside examples distinguish lower and upper limits, including hard-limit fallback', () => {
  for (const key of ['heightNicotine', 'agePets']) {
    const ts = buildPilot(examples[key].preferences).comparisons.filter((t) =>
      ['Height', 'Age'].includes(t.category),
    );

    assert.deepEqual(
      ts.map((t) => t.direction),
      ['below', 'above'],
    );

    for (const t of ts) {
      const f = t[t.outside].fields.find((f) => f.category === t.category);
      assert.ok(
        t.direction === 'below'
          ? f.raw < t.preference.range.min
          : f.raw > t.preference.range.max,
      );
    }
  }

  const p = buildPilot([
    { category: 'Age', range: { min: 20, max: 25 }, exception: 'No' },
  ]);

  assert.equal(p.comparisons.filter((t) => t.category).length, 4);
  assert.ok(
    p.comparisons
      .filter((t) => t.category)
      .every((t) => t.direction === 'above'),
  );

  const flexible = {
    category: 'Age',
    range: { min: 27, max: 31 },
    wideMin: 25,
    wideMax: 35,
    exception: 'Maybe',
  };

  assert.equal(preferenceStatus(flexible), 'Ready');
  assert.ok(
    buildPilot([flexible])
      .comparisons.filter((t) => t.category)
      .every((t) => t.band === 'within-widest'),
  );
  assert.equal(
    preferenceStatus({ ...flexible, wideMin: null }),
    'Widest acceptable age range not supplied',
  );
});

test('reflection requires three usable one-person meeting choices, not appearances or Both/Neither', () => {
  const cases = comparisons
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t.qualityPair.includes('Kindness'));

  const answers = {};

  for (const { t, i } of cases.slice(0, 2))
    answers[i] = both(
      t.A.behaviors.find((b) => b.quality === 'Kindness').strength === 'strong'
        ? 'A'
        : 'B',
    );
  assert.equal(buildReflection(answers).highlights.length, 0);
  const { t, i } = cases[2];
  answers[i] = both(
    t.A.behaviors.find((b) => b.quality === 'Kindness').strength === 'strong'
      ? 'A'
      : 'B',
  );
  assert.ok(
    buildReflection(answers).highlights.some((r) =>
      r.title.startsWith('Kindness'),
    ),
  );

  for (const v of ['Both', 'Neither', null]) {
    answers[i] = both(v);
    assert.equal(buildReflection(answers).highlights.length, 0);
  }
});

test('declining all profiles never implies a held boundary or a quality preference', () => {
  const a = Object.fromEntries(
    comparisons.map((_, i) => [i, { considered: [], preference: null }]),
  );

  const r = buildReflection(a);
  assert.equal(r.answered, 16);
  assert.equal(r.highlights.length, 0);
  assert.ok(
    r.boundaries.every((x) => x.title === 'You passed on everyone shown.'),
  );
});

test('one lower or upper example is not labeled a repeated held range boundary', () => {
  const a = Object.fromEntries(
    comparisons.map((t, i) => [
      i,
      {
        considered: t.outside ? [t.outside === 'A' ? 'B' : 'A'] : ['A'],
        preference: null,
      },
    ]),
  );

  const r = buildReflection(a);
  assert.ok(
    r.boundaries
      .filter((x) => x.category === 'Height')
      .every((x) => x.seen === 1 && !x.title.includes('held')),
  );
  assert.ok(
    r.boundaries.some(
      (x) =>
        x.category === 'Nicotine' && x.seen === 2 && x.title.includes('held'),
    ),
  );
  const other = buildPilot(examples.educationReligion.preferences);

  const result = buildReflection(
    Object.fromEntries(other.comparisons.map((_, i) => [i, both('A')])),
    other,
  );

  assert.deepEqual(
    result.boundaries.map((x) => x.category),
    ['Education', 'Religion/Worldview'],
  );
  assert.ok(!JSON.stringify(result.boundaries).includes('nicotine'));
});

test('empty/invalid responses generate no observations; attraction stays pre-meeting', () => {
  const r = buildReflection({
    0: { considered: null },
    1: { considered: ['Z'] },
    2: { considered: ['A', 'A'] },
  });

  assert.equal(r.answered, 0);
  assert.equal(r.question, null);
  assert.equal(r.boundaries.length, 0);

  for (const x of [
    ...qualityDescriptions.Attraction.strong,
    ...qualityDescriptions.Attraction.moderate,
  ]) {
    assert.match(x, /profile photos/);
    assert.doesNotMatch(x, /chemistry|romantic spark/);
  }
});

const { parseAnswerFile } =
  await import('../public/mockups/speed-dating/answer-import.mjs');

const testImport = () => ({
  format: 'friends-first-speed-dating-answers-v1',
  label: 'Test answers',
  preferences: examples.heightNicotine.preferences.map((p) => ({
    ...p,
    unrestricted: Boolean(p.unrestricted),
  })),
});

test('local answer import preserves explicit preferences and builds a fresh 16-comparison pilot', () => {
  const input = testImport(),
    loaded = parseAnswerFile(JSON.stringify(input));

  assert.deepEqual(loaded.preferences, input.preferences);
  assert.equal(loaded.private, true);
  assert.equal(loaded.pilot.comparisons.length, 16);
  assert.equal(loaded.earlierAnswers, null);
});

test('malformed imports, legacy classifications, and incorrect priority totals are rejected', () => {
  assert.throws(() => parseAnswerFile('not json'));
  assert.throws(() => parseAnswerFile(JSON.stringify({ preferences: [] })));
  const legacy = testImport();
  legacy.preferences[1].exception = 'Firm';
  assert.throws(() => parseAnswerFile(JSON.stringify(legacy)), /original/);
  const incomplete = testImport();
  incomplete.earlierAnswers = { points: { Kindness: 99 } };
  assert.throws(() => parseAnswerFile(JSON.stringify(incomplete)), /100/);
});

const { chooseEducation } =
  await import('../public/mockups/speed-dating/plausibility.mjs');

const { answerStages, singleMeetingAnswer } =
  await import('../public/mockups/speed-dating/flow.mjs');

test('young profiles favor selected earlier qualifications while older profiles retain varied qualifications', () => {
  const options = [
    'Bachelor’s Degree',
    'Master’s Degree',
    'Professional or Doctorate Degree',
  ];

  for (let i = 0; i < 12; i++)
    assert.equal(chooseEducation(options, 22, i).value, 'Bachelor’s Degree');
  assert.equal(
    new Set(
      Array.from(
        { length: 6 },
        (_, i) => chooseEducation(options, 29, i).value,
      ),
    ).size,
    3,
  );

  const p = buildPilot([
    { category: 'Age', range: { min: 20, max: 24 }, exception: 'No' },
    { category: 'Education', inside: options, exception: '' },
  ]);

  for (const t of p.comparisons) {
    assert.deepEqual(
      t.A.fields.find((f) => f.category === 'Education'),
      t.B.fields.find((f) => f.category === 'Education'),
    );
    assert.equal(
      t.A.fields.find((f) => f.category === 'Education').text,
      'Bachelor’s Degree',
    );
  }
});

test('advanced-only education selections remain explicit and are flagged, not replaced or made impossible', () => {
  const p = buildPilot([
    { category: 'Age', range: { min: 20, max: 24 }, exception: 'No' },
    { category: 'Education', inside: ['Professional or Doctorate Degree'] },
  ]);

  assert.ok(p.reviewNotes.length > 0);

  for (const t of p.comparisons)
    for (const side of ['A', 'B'])
      assert.equal(
        t[side].fields.find((f) => f.category === 'Education').text,
        'Professional or Doctorate Degree',
      );
  assert.equal(
    chooseEducation(['Master’s Degree', 'Professional or Doctorate Degree'], 23)
      .value,
    'Master’s Degree',
  );
});

test('one selected Partner requires meeting confirmation; neither skips meeting and both retain preference', () => {
  assert.deepEqual(answerStages({ considered: ['A'] }), [
    'consider',
    'prefer',
    'reasons',
  ]);
  assert.deepEqual(answerStages({ considered: ['B'] }), [
    'consider',
    'prefer',
    'reasons',
  ]);
  assert.deepEqual(answerStages({ considered: [] }), ['consider', 'reasons']);
  assert.deepEqual(answerStages({ considered: ['A', 'B'] }), [
    'consider',
    'prefer',
  ]);
  assert.equal(singleMeetingAnswer(['A'], 'Yes'), 'A');
  assert.equal(singleMeetingAnswer(['B'], 'Yes'), 'B');
  assert.equal(singleMeetingAnswer(['A'], 'No'), 'Neither');
  assert.throws(() => singleMeetingAnswer(['A', 'B'], 'Yes'));
  assert.throws(() => singleMeetingAnswer(['A'], 'Maybe'));
});

test('single-person meeting confirmations never count as comparative quality evidence', () => {
  const a = Object.fromEntries(
    comparisons.map((_, i) => [i, { considered: ['A'], preference: 'A' }]),
  );

  assert.equal(buildReflection(a).highlights.length, 0);
  assert.ok(buildReflection(a).qualities.every((q) => q.decisions === 0));
});

test('boundary choices cannot create or erase a quality observation', () => {
  for (const e of [examples.heightNicotine, examples.noBoundaries]) {
    const pilot = buildPilot(e.preferences);
    const answers = {};
    const cases = pilot.comparisons.map((t, i) => ({ t, i }));
    const chooseKindness = (t) =>
      t.A.behaviors.find((b) => b.quality === 'Kindness').strength === 'strong'
        ? 'A'
        : 'B';
    const clean = cases.filter(
      ({ t }) => t.phase === 'quality' && t.qualityPair.includes('Kindness'),
    );
    assert.equal(clean.length, 3);
    for (const { t, i } of clean.slice(0, 2))
      answers[i] = both(chooseKindness(t));
    for (const { t, i } of cases.filter(
      ({ t }) => t.phase === 'boundary' && t.qualityPair.includes('Kindness'),
    ))
      answers[i] = both(chooseKindness(t));
    assert.equal(buildReflection(answers, pilot).highlights.length, 0);
    const { t, i } = clean[2];
    answers[i] = both(chooseKindness(t));
    const expected = buildReflection(answers, pilot).highlights;
    assert.ok(expected.some((r) => r.title.startsWith('Kindness')));
    for (const { t, i } of cases.filter(({ t }) => t.phase === 'boundary'))
      answers[i] = both('B');
    assert.deepEqual(buildReflection(answers, pilot).highlights, expected);
    for (const trial of pilot.comparisons)
      for (const side of ['A', 'B'])
        assert.ok(
          trial[side].traits.every(
            (text) => typeof text === 'string' && text.length > 0,
          ),
        );
  }
});

test('only actual boundary tasks show three Partners with a matched quality control', () => {
  const positions = new Set();
  for (const e of Object.values(examples)) {
    const pilot = buildPilot(e.preferences);
    for (const t of pilot.comparisons) {
      assert.equal(t.partners.length, t.category ? 3 : 2);
      for (const side of t.partners)
        assert.ok(
          t[side].traits.every(
            (text) => typeof text === 'string' && text.length,
          ),
        );
      if (!t.category) continue;
      positions.add(t.outside);
      assert.deepEqual(t[t.control].behaviors, t[t.outside].behaviors);
      assert.ok(t[t.control].fields.every((f) => f.inside));
      assert.equal(t[t.outside].fields.filter((f) => !f.inside).length, 1);
    }
  }
  assert.deepEqual([...positions].sort(), ['A', 'B', 'C']);
});

test('three-Partner stages request reasons for every unconsidered Partner and retain C meeting decisions', async () => {
  const { meetingSummary, meetingPeople } =
    await import('../public/mockups/speed-dating/flow.mjs');
  const ids = ['A', 'B', 'C'];
  for (let mask = 0; mask < 8; mask++) {
    const considered = ids.filter((_, i) => mask & (1 << i));
    const stages = answerStages({ considered }, ids);
    assert.equal(stages.includes('prefer'), considered.length > 0);
    assert.equal(stages.includes('reasons'), considered.length < 3);
  }
  assert.equal(singleMeetingAnswer(['C'], 'Yes'), 'C');
  assert.equal(singleMeetingAnswer(['C'], 'No'), 'Neither');
  assert.deepEqual(meetingPeople({ preference: ['A', 'C'] }), ['A', 'C']);
  assert.equal(
    meetingSummary({ considered: ids, preference: ['A', 'C'] }),
    'Partner A, Partner C',
  );
});

test('boundary reflection includes consideration and meeting of C without implying a quality finding', () => {
  const pilot = buildPilot(examples.heightNicotine.preferences);
  const i = pilot.comparisons.findIndex((t) => t.outside === 'C');
  assert.ok(i >= 0);
  const r = buildReflection(
    { [i]: { considered: ['C'], preference: 'C' } },
    pilot,
  );
  assert.equal(r.highlights.length, 0);
  assert.equal(r.boundaries[0].exceptions, 1);
  assert.equal(r.boundaries[0].meetings, 1);
  const no = buildReflection(
    { [i]: { considered: ['C'], preference: 'Neither' } },
    pilot,
  );
  assert.equal(no.boundaries[0].meetings, 0);
});
