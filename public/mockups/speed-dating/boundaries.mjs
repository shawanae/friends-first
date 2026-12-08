const supported = new Set([
  'Age',
  'Height',
  'Education',
  'Race/Ethnicity',
  'Religion/Worldview',
  'Politics',
  'Alcohol',
  'Nicotine',
  'Cannabis',
  'Exercise',
  'Pets',
  'Existing children',
  'Wanting children',
]);

const rank = (seed, key) => {
  let n = 2166136261;

  for (const c of `${seed}:${key}`)
    n = Math.imul(n ^ c.charCodeAt(0), 16777619);

  return n >>> 0;
};

export const heightText = (n) => `${Math.floor(n / 12)}′${n % 12}″`;

export function preferenceStatus(p) {
  if (!supported.has(p.category)) return 'Unsupported category';

  if (p.unrestricted) return 'No preference / any answer';

  if (p.range) {
    const { min, max } = p.range,
      lo = p.category === 'Age' ? 20 : 36,
      hi = p.category === 'Age' ? 100 : 107;

    if (
      !['Age', 'Height'].includes(p.category) ||
      !Number.isInteger(min) ||
      !Number.isInteger(max) ||
      min < lo ||
      max > hi ||
      min > max
    )
      return 'Incomplete or invalid range';

    if (min === lo && max === hi) return 'No valid outside-range example';
  } else if (
    !p.inside?.length ||
    p.inside.some((x) => {
      // oxlint-disable-next-line anti-slop/no-runtime-typeof -- Imported answer records may contain invalid values.
      return typeof x !== 'string' || !x.trim();
    })
  )
    return 'Missing selected answers';

  if (!['No', 'Maybe', 'Yes'].includes(p.exception))
    return 'Exception answer not supplied';

  if (
    !p.range &&
    (!p.outside?.length ||
      p.outside.some(
        (x) =>
          // oxlint-disable-next-line anti-slop/no-runtime-typeof -- Imported answer records may contain invalid values.
          typeof x !== 'string' ||
          !x.trim() ||
          p.inside.some((y) => y.toLowerCase() === x.toLowerCase()),
      ))
  )
    return 'Needs distinct outside-preference examples';

  if (p.category === 'Age' && ['Maybe', 'Yes'].includes(p.exception)) {
    if (
      !Number.isInteger(p.wideMin) ||
      !Number.isInteger(p.wideMax) ||
      p.wideMin < 20 ||
      p.wideMax > 100 ||
      p.wideMin > p.range.min ||
      p.wideMax < p.range.max
    )
      return 'Widest acceptable age range not supplied';
  }

  return 'Ready';
}

export function selectBoundaries(preferences, seed = 'pilot') {
  const categories = preferences.map((p) => p.category);

  if (new Set(categories).size !== categories.length)
    throw Error('Supply only one answer record per category.');

  const rows = preferences.map((p) => ({
    preference: p,
    status: preferenceStatus(p),
  }));

  const ready = rows
    .filter((r) => r.status === 'Ready')
    .map((r) => r.preference)
    .sort(
      (a, b) =>
        rank(seed, a.category) - rank(seed, b.category) ||
        a.category.localeCompare(b.category),
    );

  const selected = [];

  const firm = ready.find((p) => p.exception === 'No'),
    open = ready.find((p) => ['Maybe', 'Yes'].includes(p.exception));

  if (firm) selected.push(firm);

  if (open) selected.push(open);

  for (const p of ready)
    if (selected.length < 2 && !selected.includes(p)) selected.push(p);

  return {
    selected,
    coverage: rows.map(({ preference: p, status }) => ({
      category: p.category,
      exception: p.exception ?? null,
      selection: preferenceText(p),
      tested: selected.includes(p),
      reason: selected.includes(p)
        ? 'Selected for this session'
        : status === 'Ready'
          ? 'Not selected in this short session'
          : status,
    })),
  };
}

export function preferenceText(p) {
  if (p.unrestricted) return 'No preference';

  if (p.range && Number.isInteger(p.range.min) && Number.isInteger(p.range.max))
    return p.category === 'Height'
      ? `${heightText(p.range.min)}–${heightText(p.range.max)}`
      : `${p.range.min}–${p.range.max} years`;

  return p.inside?.join(', ') || 'Not supplied';
}

export function exampleField(p, index, outside = false) {
  let raw, direction;

  if (p.range) {
    const { min, max } = p.range,
      lo = p.category === 'Age' ? 20 : 36,
      hi = p.category === 'Age' ? 100 : 107;

    if (outside) {
      const preferredDirection = index % 2 === 0 ? 'below' : 'above';
      direction =
        preferredDirection === 'below' && min > lo
          ? 'below'
          : preferredDirection === 'above' && max < hi
            ? 'above'
            : min > lo
              ? 'below'
              : 'above';
      raw =
        direction === 'below'
          ? Math.max(lo, min - (index < 2 ? 1 : 2))
          : Math.min(hi, max + (index < 2 ? 1 : 2));
    } else raw = Math.round((min + max) / 2);
  } else
    raw = (outside ? p.outside : p.inside)[
      index % (outside ? p.outside : p.inside).length
    ];

  const text =
    p.category === 'Height'
      ? heightText(raw)
      : p.category === 'Age'
        ? `${raw} years old`
        : raw;

  const band =
    p.category === 'Age' && outside && ['Maybe', 'Yes'].includes(p.exception)
      ? raw >= p.wideMin && raw <= p.wideMax
        ? 'within-widest'
        : 'beyond-widest'
      : outside
        ? 'outside'
        : 'preferred';

  const result = {
    category: p.category,
    raw,
    text,
    inside: !outside,
    band,
  };

  if (direction) result.direction = direction;

  return result;
}
