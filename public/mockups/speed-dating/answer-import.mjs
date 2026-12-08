import { buildPilot, qualityDescriptions } from './profiles.mjs?v=6';

/* oxlint-disable anti-slop/no-runtime-typeof -- Validate untrusted JSON and file text at the import boundary. */
// User-selected files are read into tab memory only. This module never fetches or saves answers.
export function parseAnswerFile(text) {
  if (typeof text !== 'string' || text.length > 100000)
    throw Error('Use an answer file smaller than 100 KB.');
  const value = JSON.parse(text);

  if (
    value?.format !== 'friends-first-speed-dating-answers-v1' ||
    !Array.isArray(value.preferences) ||
    value.preferences.length < 1 ||
    value.preferences.length > 13
  )
    throw Error('This is not a supported Speed Dating answer file.');
  const str = (v) => typeof v === 'string' && v.length <= 2000;

  if (!str(value.label) || !value.label.trim())
    throw Error('The answer file needs a source label.');

  for (const p of value.preferences) {
    if (!p || !str(p.category) || typeof p.unrestricted !== 'boolean')
      throw Error('A preference record is incomplete.');

    for (const key of ['inside', 'outside'])
      if (
        p[key] !== undefined &&
        (!Array.isArray(p[key]) ||
          p[key].length > 50 ||
          p[key].some((v) => !str(v) || !v.trim()))
      )
        throw Error('Selected answers and test examples must be text lists.');

    if (
      p.exception !== undefined &&
      !['', 'No', 'Maybe', 'Yes'].includes(p.exception)
    )
      throw Error(
        'Exception answers must retain their original No, Maybe, or Yes value.',
      );
  }

  if (
    value.notes !== undefined &&
    (!Array.isArray(value.notes) ||
      value.notes.length > 20 ||
      value.notes.some((v) => !str(v)))
  )
    throw Error('Source notes must be a text list.');

  if (value.earlierAnswers) {
    const input = value.earlierAnswers,
      names = Object.keys(qualityDescriptions);

    if (
      !input.points ||
      names.some(
        (q) =>
          !Number.isInteger(input.points[q]) ||
          input.points[q] < 0 ||
          input.points[q] > 100,
      ) ||
      names.reduce((sum, q) => sum + input.points[q], 0) !== 100
    )
      throw Error(
        'Earlier point allocations must total 100 across the eight qualities.',
      );

    for (const [key, count, previous] of [
      ['keep5', 5, null],
      ['keep3', 3, 'keep5'],
      ['keep1', 1, 'keep3'],
    ]) {
      const list = input[key];

      if (
        !Array.isArray(list) ||
        list.length !== count ||
        new Set(list).size !== count ||
        list.some(
          (q) =>
            !names.includes(q) || (previous && !input[previous].includes(q)),
        )
      )
        throw Error(
          'Earlier retained qualities must preserve the original five, three, and one selections.',
        );
    }
  }

  // Build before changing any UI state so malformed files leave the current walkthrough intact.
  const pilot = buildPilot(value.preferences, value.seed ?? 'pilot');

  return {
    label: value.label,
    preferences: value.preferences,
    notes: value.notes ?? [],
    earlierAnswers: value.earlierAnswers ?? null,
    seed: value.seed ?? 'pilot',
    private: true,
    pilot,
  };
}
