import { buildPilot, qualityDescriptions } from './profiles.mjs?v=6';
import { meetingPeople } from './flow.mjs?v=3';
import { examples } from './examples.mjs';

const defaultPilot = buildPilot(examples.heightNicotine.preferences);

export function buildReflection(answers, pilot = defaultPilot) {
  const comparisons = pilot.comparisons;

  const choices = comparisons.flatMap((t, i) => {
    const a = answers[i];

    return a &&
      Array.isArray(a.considered) &&
      new Set(a.considered).size === a.considered.length &&
      a.considered.every((s) => t.partners.includes(s))
      ? [{ t, a, index: i }]
      : [];
  });

  const qualities = Object.keys(qualityDescriptions).map((quality) => {
    const shown = choices.filter(
      ({ t }) => t.phase === 'quality' && t.qualityPair.includes(quality),
    );

    const decisions = shown.filter(
      ({ a }) => a.considered.length === 2 && ['A', 'B'].includes(a.preference),
    );

    return {
      quality,
      shown: shown.length,
      decisions: decisions.length,
      stronger: decisions.filter(
        ({ t, a }) =>
          t[a.preference].behaviors.find((b) => b.quality === quality)
            .strength === 'strong',
      ).length,
    };
  });

  // A literal description of three usable choices, not a validated consistency classification.
  const highlights = qualities
    .filter((r) => r.decisions === 3 && r.stronger === 3)
    .slice(0, 2)
    .map((r) => ({
      title: `${r.quality} stood out in your choices.`,
      text: `Across three comparisons where both Partners met your preferences, you preferred meeting the Partner described as showing more ${r.quality.toLowerCase()}.`,
    }));

  const groups = new Map();

  for (const t of comparisons.filter((t) => t.category)) {
    const key = [t.category, t.direction ?? '', t.band ?? ''].join(':');

    if (!groups.has(key))
      groups.set(key, {
        category: t.category,
        direction: t.direction,
        band: t.band,
        preference: t.preference,
        selection: t.selection,
        trials: [],
      });
    groups.get(key).trials.push(t);
  }

  const boundaries = [...groups.values()].flatMap((g) => {
    const ids = new Set(g.trials.map((t) => t.id));
    const seen = choices.filter(({ t }) => ids.has(t.id));

    if (!seen.length) return [];

    const exceptions = seen.filter(({ t, a }) =>
      a.considered.includes(t.outside),
    ).length;

    const matching = seen.filter(({ t, a }) =>
      t.partners.some((s) => s !== t.outside && a.considered.includes(s)),
    ).length;

    const declinedBoth = seen.filter(
      ({ a }) => a.considered.length === 0,
    ).length;

    const context =
      g.category === 'Height' || g.category === 'Age'
        ? `${g.direction === 'below' ? 'below' : 'above'} your preferred ${g.category.toLowerCase()} range`
        : `outside your selected ${g.category.toLowerCase()} preferences`;

    const occasions =
      seen.length === 1
        ? 'this example'
        : seen.length === 2
          ? 'both examples'
          : `all ${seen.length} examples`;

    let title, text;

    if (exceptions) {
      title = `You considered someone ${context}.`;
      text =
        exceptions === seen.length
          ? `You were open to getting to know that person in ${occasions}.`
          : `You were open to that person in ${exceptions} of ${seen.length} examples. Your choices varied.`;
    } else if (declinedBoth === seen.length) {
      title = 'You passed on everyone shown.';
      text = `None of the Partners appealed to you in ${occasions} involving someone ${context}. That does not tell us which detail ruled them out.`;
    } else {
      title =
        seen.length >= 2 && matching === seen.length
          ? `Your ${g.category.toLowerCase()} preference held in these examples.`
          : `You did not consider the person ${context}.`;
      text = `You left that person out in ${occasions}.${declinedBoth ? ' You also passed on the other Partners in some examples.' : ''}`;
    }

    if (seen.length === 1)
      text += ' This was one example, not a repeated pattern.';

    if (g.category === 'Age' && g.band === 'within-widest')
      text +=
        ' This age was outside your preferred range but within the wider range you supplied.';

    if (g.category === 'Age' && g.band === 'beyond-widest')
      text += ' This age was beyond the wider range you supplied.';

    const meetings = seen.filter(
      ({ t, a }) =>
        a.considered.includes(t.outside) &&
        meetingPeople(a)?.includes(t.outside),
    ).length;
    const answeredMeetings = seen.filter(
      ({ t, a }) =>
        a.considered.includes(t.outside) && meetingPeople(a) !== null,
    ).length;
    if (answeredMeetings)
      text += ` You wanted to meet the person outside your preference in ${meetings} of ${answeredMeetings} examples where you considered them and answered the meeting question.`;
    return [
      {
        ...g,
        trials: undefined,
        seen: seen.length,
        exceptions,
        meetings,
        answeredMeetings,
        matching,
        declinedBoth,
        title,
        text,
      },
    ];
  });

  const exception =
    boundaries.find((r) => r.exceptions && r.preference.exception === 'No') ??
    boundaries.find((r) => r.exceptions);

  const held = boundaries.find(
    (r) => r.seen >= 2 && !r.exceptions && r.matching === r.seen,
  );

  const question = exception
    ? `Would you keep your ${exception.category.toLowerCase()} preference as ${exception.preference.exception === 'No' ? 'a firm boundary' : 'it is'}, or describe it differently after these examples?`
    : held
      ? `What made your ${held.category.toLowerCase()} preference important in these choices?`
      : highlights.length
        ? `What would help you recognize ${qualities.find((r) => highlights[0].title.startsWith(r.quality)).quality.toLowerCase()} as you get to know someone?`
        : choices.length
          ? 'Which choice felt easiest—and what made the difference for you?'
          : null;

  return {
    answered: choices.length,
    total: comparisons.length,
    highlights,
    boundaries,
    question,
    qualities,
    coverage: pilot.coverage,
  };
}
