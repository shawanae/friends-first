import test from 'node:test';
import assert from 'node:assert/strict';
import {
  defaultConfig,
  generateTrials,
  validateConfig,
  validAnswer,
  summarize,
} from './engine.mjs';
const config = () => ({
  ...defaultConfig(),
  priorities: ['Communication', 'Reliability'],
});
test('six full profiles, four main comparisons and two boundary checks', () => {
  const c = config(),
    ts = generateTrials(c);
  assert.equal(ts.length, 6);
  assert.equal(ts.filter((t) => t.plan.focus).length, 4);
  for (const t of ts)
    for (const s of ['A', 'B']) {
      assert.equal(Object.keys(t[s].fields).length, 4);
      assert.equal(t[s].behaviors.length, 2);
      assert.equal(
        t[s].fields[t.plan.category].inside,
        s !== t.plan.outsideSide,
      );
    }
});
test('height balance survives shuffling across 200 seeds', () => {
  for (let i = 0; i < 200; i++) {
    const ts = generateTrials({ ...config(), seed: `seed-${i}` }).filter(
      (t) => t.plan.focus,
    );
    for (const condition of [true, false]) {
      const items = ts.filter((t) => t.plan.outsideStronger === condition);
      assert.equal(items.length, 2);
      assert.deepEqual(
        items.map((t) => t[t.plan.outsideSide].fields.Height.direction).sort(),
        ['above', 'below'],
      );
    }
    for (const side of ['A', 'B'])
      assert.deepEqual(
        ts
          .filter((t) => t.plan.outsideSide === side)
          .map((t) => t[side].fields.Height.direction)
          .sort(),
        ['above', 'below'],
      );
  }
});
test('only the planned category falls outside preference', () => {
  for (const target of ['Height', 'Age', 'Education', 'Race/Ethnicity']) {
    for (const t of generateTrials({ ...config(), target }))
      for (const side of ['A', 'B'])
        for (const [key, f] of Object.entries(t[side].fields))
          assert.equal(
            f.inside,
            !(key === t.plan.category && side === t.plan.outsideSide),
          );
  }
});
test('seed fixes order and different seeds vary it', () => {
  assert.deepEqual(generateTrials(config()), generateTrials(config()));
  assert.notDeepEqual(
    generateTrials(config()),
    generateTrials({ ...config(), seed: 'different' }),
  );
});
test('requires two actual quality priorities and valid ranges', () => {
  assert.ok(validateConfig(defaultConfig()).length);
  assert.ok(
    validateConfig({ ...config(), priorities: ['Reliability', 'Reliability'] })
      .length,
  );
  const c = config();
  c.pool.Height.min = NaN;
  assert.ok(validateConfig(c).length);
});
test('reasons required, max two, distinct, and other needs explanation', () => {
  const c = config();
  assert.equal(validAnswer({ choice: 'A', reasons: [] }, c), false);
  assert.equal(
    validAnswer({ choice: 'A', reasons: ['Height', 'Age', 'Education'] }, c),
    false,
  );
  assert.equal(
    validAnswer({ choice: 'A', reasons: ['Height', 'Height'] }, c),
    false,
  );
  assert.equal(
    validAnswer({ choice: 'A', reasons: ['Something else'], note: '' }, c),
    false,
  );
  assert.ok(
    validAnswer({ choice: 'Both', reasons: ['Overall combination'] }, c),
  );
});
test('repeated pattern needs repeated selections AND attributed reasons', () => {
  const c = config(),
    ts = generateTrials(c),
    answers = Object.fromEntries(
      ts.map((t) => [
        t.id,
        { choice: t.plan.outsideSide === 'A' ? 'B' : 'A', reasons: ['Height'] },
      ]),
    );
  assert.equal(
    summarize(c, ts, answers).find((r) => r.category === 'Height').pattern,
    'worth-revisiting',
  );
  for (const a of Object.values(answers)) a.reasons = ['Overall combination'];
  assert.equal(
    summarize(c, ts, answers).find((r) => r.category === 'Height').pattern,
    'descriptive-only',
  );
});
test('both and neither never imply directional preference; missing answers excluded', () => {
  const c = config(),
    ts = generateTrials(c);
  const answers = Object.fromEntries(
    ts.map((t) => [t.id, { choice: 'Both', reasons: ['Overall combination'] }]),
  );
  const r = summarize(c, ts, answers)[0];
  assert.equal(r.both, 4);
  assert.equal(r.onlyInside, 0);
  assert.equal(r.pattern, 'descriptive-only');
  assert.equal(summarize(c, ts, {})[0].opportunities, 0);
});
test('numeric hard bounds produce valid profiles', () => {
  for (const key of ['Height', 'Age'])
    for (const ends of key === 'Height'
      ? [
          [36, 40],
          [100, 107],
        ]
      : [
          [20, 25],
          [95, 100],
        ]) {
      const c = config();
      c.target = key;
      c.pool[key].min = ends[0];
      c.pool[key].max = ends[1];
      for (const t of generateTrials(c))
        for (const side of ['A', 'B']) {
          const n = t[side].fields[key].raw;
          assert.ok(
            n >= (key === 'Height' ? 36 : 20) &&
              n <= (key === 'Height' ? 107 : 100),
          );
        }
    }
});

test('neither requires independent reasons for each partner and allows more than two', () => {
  const c = config(),
    a = {
      choice: 'Neither',
      partners: {
        A: { reasons: ['Height', 'Age', 'Communication'], note: '' },
        B: { reasons: ['Education'], note: '' },
      },
    };
  assert.ok(validAnswer(a, c));
  assert.equal(
    validAnswer({ ...a, partners: { ...a.partners, B: { reasons: [] } } }, c),
    false,
  );
  assert.equal(
    validAnswer({ choice: 'Neither', reasons: ['Height', 'Education'] }, c),
    false,
  );
  const ts = generateTrials(c),
    answers = Object.fromEntries(ts.map((t) => [t.id, a]));
  const row = summarize(c, ts, answers).find((r) => r.category === 'Height');
  assert.equal(row.neither, 4);
  assert.equal(row.reasonMentions, 4);
  assert.equal(row.pattern, 'descriptive-only');
  a.partners.B.reasons = ['Something else'];
  assert.equal(validAnswer(a, c), false);
  a.partners.B.note = 'Different priorities';
  assert.ok(validAnswer(a, c));
});

const { selectQualityPlan, qualities } = await import('./engine.mjs');
function earlier(overrides = {}) {
  return {
    points: {
      Kindness: 20,
      Reliability: 20,
      Communication: 20,
      'Emotional Maturity': 10,
      'Shared Values': 10,
      Attraction: 10,
      Ambition: 5,
      Growth: 5,
    },
    keep5: ['Kindness', 'Reliability', 'Communication', 'Ambition', 'Growth'],
    keep3: ['Kindness', 'Reliability', 'Ambition'],
    keep1: ['Kindness'],
    ...overrides,
  };
}
test('selection preserves allocation ties, overlap and differences, and includes final shared choice', () => {
  const p = selectQualityPlan(earlier(), 'x');
  assert.deepEqual(p.errors, []);
  assert.deepEqual(p.allocationTop, [
    'Kindness',
    'Reliability',
    'Communication',
  ]);
  assert.deepEqual(p.shared, ['Kindness', 'Reliability']);
  assert.deepEqual(p.focusPair, ['Kindness', 'Reliability']);
  assert.deepEqual(
    new Set(p.boundaryPair),
    new Set(['Communication', 'Ambition']),
  );
  assert.equal(p.finalChoice, 'Kindness');
});
test('no overlap and one overlap are explicit, not silently resolved', () => {
  const no = selectQualityPlan(
    earlier({
      keep5: ['Ambition', 'Growth', 'Attraction', 'Kindness', 'Reliability'],
      keep3: ['Ambition', 'Growth', 'Attraction'],
      keep1: ['Growth'],
    }),
    'x',
  );
  assert.equal(no.shared.length, 0);
  assert.ok(no.notes.some((n) => n.includes('did not share')));
  assert.ok(no.allocationTop.includes(no.focusPair[0]));
  assert.ok(no.input.keep3.includes(no.focusPair[1]));
  const one = selectQualityPlan(
    earlier({ keep3: ['Kindness', 'Ambition', 'Growth'] }),
    'x',
  );
  assert.equal(one.shared.length, 1);
  assert.ok(one.notes.some((n) => n.includes('Only one')));
});
test('rejects missing, invalid total, unknown labels and non-nested retained answers', () => {
  assert.ok(selectQualityPlan({}, 'x').errors.length);
  const data = earlier();
  data.points.Kindness = 19;
  assert.ok(selectQualityPlan(data, 'x').errors.length);
  assert.ok(
    selectQualityPlan(earlier({ keep1: ['Attraction'] }), 'x').errors.length,
  );
  assert.ok(
    selectQualityPlan(
      earlier({ keep3: ['Kindness', 'Reliability', 'Charisma'] }),
      'x',
    ).errors.length,
  );
});
test('automatic sessions use overlap four times and differences twice; plan reproducible and stale plan rejected', () => {
  const c = config();
  c.selectionMode = 'answers';
  c.earlierAnswers = earlier();
  c.qualityPlan = selectQualityPlan(c.earlierAnswers, c.seed);
  c.priorities = [
    ...new Set([...c.qualityPlan.focusPair, ...c.qualityPlan.boundaryPair]),
  ];
  assert.deepEqual(c.qualityPlan, selectQualityPlan(c.earlierAnswers, c.seed));
  const ts = generateTrials(c);
  for (const t of ts)
    assert.deepEqual(
      t.A.behaviors.map((b) => b.quality),
      t.plan.focus ? c.qualityPlan.focusPair : c.qualityPlan.boundaryPair,
    );
  c.earlierAnswers.points.Kindness = 21;
  c.earlierAnswers.points.Reliability = 19;
  assert.throws(() => generateTrials(c), /Recalculate/);
});
test('tied shared qualities remain available across seeds without changing the tie set', () => {
  const input = earlier({
    keep3: ['Kindness', 'Reliability', 'Communication'],
  });
  const seen = new Set();
  for (let i = 0; i < 50; i++) {
    const p = selectQualityPlan(input, String(i));
    assert.equal(p.shared.length, 3);
    assert.ok(p.focusPair.includes('Kindness'));
    p.focusPair.forEach((q) => seen.add(q));
  }
  assert.equal(seen.size, 3);
});

test('ethnicity is shared within non-ethnicity comparisons and balanced across default pairs', () => {
  for (let seed = 0; seed < 100; seed++) {
    const ts = generateTrials({ ...config(), seed: String(seed) }),
      counts = {};
    for (const t of ts) {
      assert.equal(
        t.A.fields['Race/Ethnicity'].raw,
        t.B.fields['Race/Ethnicity'].raw,
      );
      const label = t.A.fields['Race/Ethnicity'].raw;
      counts[label] = (counts[label] ?? 0) + 1;
    }
    assert.deepEqual(counts, { 'Black/African-American': 3, Asian: 3 });
  }
});
test('an explicit ethnicity test retains inside/outside comparisons and matched context elsewhere', () => {
  const c = { ...config(), target: 'Race/Ethnicity' },
    ts = generateTrials(c);
  const focal = ts.filter((t) => t.plan.focus);
  assert.equal(focal.length, 4);
  for (const t of focal) {
    const outside = t[t.plan.outsideSide].fields['Race/Ethnicity'];
    const inside =
      t[t.plan.outsideSide === 'A' ? 'B' : 'A'].fields['Race/Ethnicity'];
    assert.ok(c.pool['Race/Ethnicity'].outside.includes(outside.raw));
    assert.ok(c.pool['Race/Ethnicity'].inside.includes(inside.raw));
  }
  for (const t of ts.filter((t) => !t.plan.focus))
    assert.equal(
      t.A.fields['Race/Ethnicity'].raw,
      t.B.fields['Race/Ethnicity'].raw,
    );
});
