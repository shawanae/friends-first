// Conservative authoring defaults, not eligibility rules or population probabilities.
// A young person can hold an advanced degree; uncommon combinations are retained and flagged.
export function educationStage(value) {
  const s = String(value).toLowerCase();

  if (/professional|doctor|ph\.?d/.test(s)) return 4;

  if (/master/.test(s)) return 3;

  if (/bachelor/.test(s)) return 2;

  if (/associate/.test(s)) return 1;

  if (/high school|secondary|ged/.test(s)) return 0;

  return null;
}

export function chooseEducation(options, age, index = 0) {
  if (!options.length) return { value: null, review: false };

  if (!Number.isFinite(age) || age >= 25)
    return { value: options[index % options.length], review: false };

  const earlier = options.filter(
    (x) => educationStage(x) !== null && educationStage(x) <= 2,
  );

  if (earlier.length)
    return { value: earlier[index % earlier.length], review: false };
  const masters = options.filter((x) => educationStage(x) === 3);
  const eligible = masters.length ? masters : options;

  return { value: eligible[index % eligible.length], review: true };
}

export function reconcileAgeEducation(allBySide, preferences, index, focal) {
  const warnings = [];

  const ages = Object.values(allBySide)
    .map((fields) => fields.find((f) => f.category === 'Age')?.raw)
    .filter(Number.isFinite);

  const youngest = ages.length ? Math.min(...ages) : null;

  const education = preferences.find(
    (p) => p.category === 'Education' && !p.unrestricted && p.inside?.length,
  );

  if (!education || youngest === null) return warnings;
  const sides = ['A', 'B'];

  if (focal !== 'Education') {
    const chosen = chooseEducation(education.inside, youngest, index);

    for (const side of sides) {
      const f = allBySide[side].find((x) => x.category === 'Education');

      if (f) {
        f.raw = chosen.value;
        f.text = chosen.value;
      }
    }

    if (chosen.review)
      warnings.push(
        `Review age/education combination: the younger profile is ${youngest}, and the selected education answers only allow ${chosen.value}. This is retained as a possible but uncommon pathway, not silently replaced with an unselected qualification.`,
      );
  } else {
    for (const side of sides) {
      const fields = allBySide[side],
        f = fields.find((x) => x.category === 'Education');

      if (!f) continue;
      const age = fields.find((x) => x.category === 'Age')?.raw;

      const chosen = chooseEducation(
        f.inside ? education.inside : education.outside,
        age,
        index,
      );

      f.raw = chosen.value;
      f.text = chosen.value;

      if (chosen.review)
        warnings.push(
          `Review Partner ${side}: age ${age} with ${chosen.value}. The supplied education and age answers leave only an uncommon combination for this example.`,
        );
    }
  }

  return warnings;
}
