// A fictional, disposable module walkthrough. It does not read the survey or score participants.
import { buildPilot } from './profiles.mjs?v=6';
import {
  answerStages,
  singleMeetingAnswer,
  meetingSummary,
  meetingPeople,
} from './flow.mjs?v=3';
import { examples } from './examples.mjs';
import { parseAnswerFile } from './answer-import.mjs?v=4';

const answerSets = { ...examples };
let exampleKey = 'heightNicotine';
let pilot = buildPilot(answerSets[exampleKey].preferences);
let comparisons = pilot.comparisons;

import { buildReflection } from './reflection.mjs?v=5';

const app = document.querySelector('#app'),
  jump = document.querySelector('#jump');

const state = {
  screen: 'intro',
  index: 0,
  stage: 'consider',
  answers: {},
  reasonTab: 'A',
};

const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );

const answer = () =>
  state.answers[state.index] ??
  (state.answers[state.index] = {
    considered: null,
    preference: null,
    reasons: { A: [], B: [], C: [] },
  });

const heading = (sub) =>
  `<header class="heading"><h1 id="title" tabindex="-1">Speed Dating</h1><p class="subtitle">${sub}</p></header>`;

const nav = (label = 'Continue', ready = true) =>
  `<nav class="nav" aria-label="Module navigation"><button class="back" data-action="back">Back</button>${ready ? `<button class="continue" data-action="continue">${label}</button>` : ''}</nav>`;

function selectedPeople(a, stage) {
  return stage === 'consider' ? a.considered : meetingPeople(a);
}

const partnerIds = () => comparisons[state.index].partners;
const selectionHint = (count) =>
  count === 3
    ? 'Select one, two, all three, or no one.'
    : 'Select one, both, or neither.';

function neitherChoice(a, stage) {
  const selected = selectedPeople(a, stage);

  return `<button class="choice neither-choice" data-choice="Neither" aria-pressed="${selected !== null && selected.length === 0}">${partnerIds().length === 3 ? 'No One' : 'Neither Partner'}</button>`;
}

function introSentence(fields) {
  const age = fields.find((f) => f.category === 'Age'),
    height = fields.find((f) => f.category === 'Height'),
    education = fields.find((f) => f.category === 'Education');

  const basics = [age?.text, height?.text].filter(Boolean);
  let text = basics.length ? `They are ${basics.join(' and ')}.` : '';

  if (education)
    text += ` They have ${/^[aeiou]/i.test(education.text) ? 'an' : 'a'} ${education.text}.`;

  for (const f of fields.filter(
    (f) => !['Age', 'Height', 'Education'].includes(f.category),
  )) {
    if (f.category === 'Nicotine' && f.text === 'Does not use nicotine')
      text += ' They do not use nicotine.';
    else if (
      f.category === 'Nicotine' &&
      f.text === 'Occasionally uses nicotine'
    )
      text += ' They occasionally use nicotine.';
    else if (f.category === 'Pets' && f.text === 'No pets')
      text += ' They have no pets.';
    else if (
      f.category === 'Pets' &&
      ['Cat owner', 'Dog owner'].includes(f.text)
    )
      text += ` They have a ${f.text.startsWith('Cat') ? 'cat' : 'dog'}.`;
    else text += ` Their ${f.category.toLowerCase()} is listed as ${f.text}.`;
  }

  return text.trim() || 'All unlisted Dating Pool preferences are met.';
}

function card(side, p, selectable = false) {
  const chosen =
    selectable && selectedPeople(answer(), state.stage)?.includes(side);

  const label = `${state.stage === 'prefer' ? 'Meet' : 'Consider'} Partner ${side}`;

  return `<article class="profile" aria-label="Partner ${side}"><h3>Partner ${side}</h3><div class="profile-copy"><p class="intro-sentence">${esc(introSentence(p.fields))}</p><ul class="traits">${p.traits.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>${selectable ? `<button class="choice" data-person="${side}" aria-label="${label}" aria-pressed="${Boolean(chosen)}">${chosen ? 'Selected' : label}</button>` : ''}</article>`;
}

function tabs(a) {
  return partnerIds().filter((s) => !a.considered.includes(s));
}

function render(focus = true) {
  jump.innerHTML = `<option value="intro">Instructions</option>${comparisons.map((_, i) => `<option value="${i}">Comparison ${i + 1}</option>`).join('')}<option value="reflection">Reflection</option>`;
  jump.value =
    state.screen === 'intro'
      ? 'intro'
      : state.screen === 'reflection'
        ? 'reflection'
        : String(state.index);

  if (state.screen === 'intro') {
    app.innerHTML =
      heading('Who would you be open to getting to know?') +
      `<section class="frame"><div class="intro"><p>You will meet two or three hypothetical potential partners at a time. Each person has qualities you may value. Some may fall outside the dating preferences you described.</p><details><summary>About the Answers Used Here</summary><p>Answer set: ${esc(answerSets[exampleKey].label)}. ${answerSets[exampleKey].private ? 'These are your supplied answers, loaded into this tab only. No saved main-survey responses are read or changed.' : 'All answers in this example are fictional.'}</p>${(answerSets[exampleKey].notes ?? []).map((note) => `<p>${esc(note)}</p>`).join('')}<ul>${pilot.coverage.map((r) => `<li>${esc(r.category)}: ${esc(r.selection)}${r.exception ? ` · Exceptions: ${esc(r.exception)}` : ''}.</li>`).join('')}</ul><p>Sixteen comparisons explore your choices. The first twelve compare Partners who both meet the supplied preferences, showing each of the eight qualities three times. The final four explore up to two selected boundaries using three Partners: two meet your preferences and one falls outside a preference. If no eligible boundaries are supplied, those four also compare acceptable Partners.</p><p>All other supplied Dating Pool preferences are met. Boundary selection uses an explicit No answer and a Maybe/Yes answer where available. Missing classifications are not invented. Change answer sets using the preview controls below.</p></details></div><nav class="nav" aria-label="Module navigation"><span></span><button class="continue" data-action="begin">Continue</button></nav></section>`;
  } else if (state.screen === 'reflection') {
    renderReflection();
  } else {
    const t = comparisons[state.index],
      a = answer();

    let content;

    if (state.stage === 'consider')
      content = `<div class="prompt"><h2>Which people would you be open to getting to know?</h2><p class="hint">${selectionHint(t.partners.length)}</p></div><div class="profiles">${t.partners.map((s) => card(s, t[s], true)).join('')}</div>${neitherChoice(a, 'consider')}`;
    else if (state.stage === 'prefer' && a.considered.length === 1) {
      const side = a.considered[0];
      content = `<div class="prompt"><h2>Would you want to meet Partner ${side}?</h2></div><div class="profiles">${card(side, t[side])}</div><div class="meeting-confirmation" role="group" aria-label="Meet Partner ${side}">${['Yes', 'No'].map((value) => `<button class="choice" data-meet-single="${value}" aria-pressed="${a.preference === singleMeetingAnswer(a.considered, value)}">${value}</button>`).join('')}</div>`;
    } else if (state.stage === 'prefer')
      content = `<div class="prompt"><h2>Of these people, whom would you most want to meet?</h2><p class="hint">${selectionHint(a.considered.length)}</p></div><div class="profiles">${a.considered.map((s) => card(s, t[s], true)).join('')}</div>${neitherChoice(a, 'prefer')}`;
    else {
      const rejected = tabs(a);

      if (!rejected.includes(state.reasonTab)) state.reasonTab = rejected[0];
      const side = state.reasonTab;

      const reasons = [
        ...t[side].fields.map((f) =>
          f.category === 'Nicotine' ? 'Nicotine Use' : f.category,
        ),
        ...t[side].qualities,
        'Overall Combination',
        'Something Else',
      ];

      content = `<div class="prompt"><h2>What ruled this person out for you?</h2></div>${rejected.length > 1 ? `<div class="tabs" role="group" aria-label="Partner reasons">${rejected.map((s) => `<button data-tab="${s}" aria-pressed="${side === s}">Partner ${s}${a.reasons[s].length ? ' · Answered' : ''}</button>`).join('')}</div>` : ''}<div class="reason-layout">${card(side, t[side])}<section class="reasons" aria-label="Reasons for rejecting Partner ${side}"><p class="hint" id="reason-instruction">Select all that apply.</p><div class="choices" role="group" aria-labelledby="reason-instruction">${reasons.map((r) => `<button class="choice" data-reason="${esc(r)}" aria-pressed="${a.reasons[side].includes(r)}" ${a.reasons[side].includes('Overall Combination') && r !== 'Overall Combination' ? 'disabled' : ''}>${esc(r)}</button>`).join('')}</div></section></div>`;
    }

    const ready =
      state.stage === 'consider'
        ? a.considered !== null
        : state.stage === 'prefer'
          ? a.preference !== null
          : tabs(a).every((s) => a.reasons[s].length);

    app.innerHTML =
      heading(
        state.stage === 'consider'
          ? 'Who would you consider?'
          : state.stage === 'prefer'
            ? a.considered.length === 1
              ? 'Would you take the next step?'
              : 'Whom would you prefer?'
            : 'What influenced your decision?',
      ) +
      `<section class="frame">${content}${nav('Continue', ready)}</section>`;
  }

  document.querySelector('#profile-review').innerHTML = pilot.reviewNotes
    ?.length
    ? `<details><summary>Profile Review: ${pilot.reviewNotes.length} ${pilot.reviewNotes.length === 1 ? 'Combination' : 'Combinations'}</summary><p>These are authoring flags, not claims that an educational pathway is impossible.</p><ul>${pilot.reviewNotes.map((n) => `<li>${esc(n.comparison)}: ${esc(n.text)}</li>`).join('')}</ul></details>`
    : '';

  if (focus) {
    document.querySelector('#title')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function earlierPriorities() {
  const input = answerSets[exampleKey].earlierAnswers;

  if (!input) return '';

  const values = Object.values(input.points).sort((a, b) => b - a),
    cutoff = values[1];

  const leading = Object.entries(input.points)
    .filter(([, n]) => n > 0 && n >= cutoff)
    .map(([q, n]) => `${esc(q)} (${n} points)`)
    .join(', ');

  return `<section class="summary-block"><h2>Your Earlier Priorities</h2><p>Your leading point allocations were ${leading}. Your final retained quality was <strong>${esc(input.keep1[0])}</strong>.</p><p class="hint">These are answers you supplied earlier, separate from the choices you make in this walkthrough.</p></section>`;
}

function renderReflection() {
  const result = buildReflection(state.answers, pilot);

  const done = Object.entries(state.answers).filter(([, a]) =>
    Array.isArray(a.considered),
  );

  const observation = (row) =>
    `<article class="reflection-insight"><h3>${esc(row.title)}</h3><p>${esc(row.text)}</p></article>`;

  const review = done
    .map(
      ([i, a]) =>
        `<section class="review-choice"><h3>Comparison ${Number(i) + 1}</h3><p>Open to getting to know: ${a.considered.length ? a.considered.map((s) => 'Partner ' + s).join(' and ') : 'No one'}.</p><p>Wanted to meet: ${esc(meetingSummary(a))}.</p><button data-edit="${i}">Change this choice</button></section>`,
    )
    .join('');

  app.innerHTML =
    heading('What stood out in your choices?') +
    `<section class="frame reflection-frame"><section class="summary-block"><h2>Your Dating Reflection</h2><p>${result.answered ? 'Here is what carried through in the choices you made. Getting to know someone and wanting to meet them can be different decisions.' : 'Make a few choices to see your reflection take shape.'}</p><p class="hint">${answerSets[exampleKey].private ? 'These examples use your supplied Dating Pool answers.' : 'This mockup uses fictional dating preferences.'} Your choices describe these examples, not every person you might meet.</p></section>${earlierPriorities()}${result.highlights.length ? `<section class="summary-block"><h2>Qualities That Stood Out</h2>${result.highlights.map(observation).join('')}<p class="hint">The Partners differed in another quality, too. These choices do not tell us that one quality alone made the difference.</p></section>` : ''}${result.boundaries.length ? `<section class="summary-block"><h2>Where You Made Room—and Where You Didn’t</h2>${result.boundaries.map(observation).join('')}</section>` : ''}${result.question ? `<section class="summary-block reflection-question"><h2>Something to Think About</h2><p>${esc(result.question)}</p></section>` : ''}<details><summary>What This Exercise Covered</summary><p>This short session selected ${pilot.selected.length} ${pilot.selected.length === 1 ? 'boundary' : 'boundaries'}. A boundary is tested only when a profile falls outside it; displaying a matching answer does not test it.</p><ul>${result.coverage.map((r) => `<li><strong>${esc(r.category)}:</strong> ${r.tested ? 'Tested' : esc(r.reason)}. Preference: ${esc(r.selection)}${r.exception ? ` · Exceptions: ${esc(r.exception)}` : ''}.</li>`).join('')}</ul><p>Range tests distinguish below-minimum and above-maximum examples where possible. A single example on one side is not a repeated pattern. These are pilot design rules, not validated thresholds.</p></details><details><summary>Look More Closely at Your Choices</summary><p>You answered ${result.answered} of ${result.total} comparisons. Each quality appears three times in the first twelve comparisons. Only those comparisons, with both Partners considered and one preferred for a meeting, count toward a quality observation. The final four comparisons are kept separate from quality observations, even when no eligible boundary is available. Three appearances do not guarantee three usable choices. This short exercise offers things to reflect on, not a personality label or a consistency score.</p>${review || '<p>No choices yet.</p>'}</details><nav class="nav" aria-label="Module navigation"><button class="back" data-action="back">Back</button><button class="continue" data-action="restart">Return to instructions</button></nav></section>`;
}

function stages() {
  return answerStages(answer(), partnerIds());
}

function restore(selector) {
  render(false);
  app.querySelector(selector)?.focus({ preventScroll: true });
}

app.addEventListener('click', (e) => {
  const b = e.target.closest('button');

  if (!b || b.disabled) return;

  if (b.dataset.meetSingle) {
    const a = answer();
    a.preference = singleMeetingAnswer(a.considered, b.dataset.meetSingle);
    restore(`[data-meet-single="${b.dataset.meetSingle}"]`);

    return;
  }

  if (b.dataset.person) {
    const a = answer(),
      side = b.dataset.person;

    const previous = selectedPeople(a, state.stage) ?? [];

    const selected = previous.includes(side)
      ? previous.filter((s) => s !== side)
      : [...previous, side];

    if (state.stage === 'consider') {
      a.considered = selected.length ? selected : null;
      a.preference = null;
      a.reasons = { A: [], B: [], C: [] };
    } else
      a.preference =
        partnerIds().length === 3
          ? selected.length
            ? selected
            : null
          : selected.length === 2
            ? 'Both'
            : (selected[0] ?? null);
    restore(`[data-person="${side}"]`);

    return;
  }

  if (b.dataset.choice) {
    const a = answer(),
      value = b.dataset.choice;

    if (state.stage === 'consider') {
      a.considered =
        value === 'Both' ? ['A', 'B'] : value === 'Neither' ? [] : [value];
      a.preference = null;
      a.reasons = { A: [], B: [], C: [] };
    } else a.preference = value;
    restore(`[data-choice="${value}"]`);

    return;
  }

  if (b.dataset.tab) {
    state.reasonTab = b.dataset.tab;
    restore(`[data-tab="${state.reasonTab}"]`);

    return;
  }

  if (b.dataset.reason) {
    const a = answer(),
      s = state.reasonTab,
      r = b.dataset.reason;

    a.reasons[s] = a.reasons[s].includes(r)
      ? a.reasons[s].filter((x) => x !== r)
      : r === 'Overall Combination'
        ? [r]
        : [...a.reasons[s].filter((x) => x !== 'Overall Combination'), r];
    restore(`[data-reason="${r}"]`);

    return;
  }

  if (b.dataset.edit !== undefined) {
    state.index = Number(b.dataset.edit);
    state.screen = 'comparison';
    state.stage = 'consider';
    render();

    return;
  }

  switch (b.dataset.action) {
    case 'begin':
      state.screen = 'comparison';
      state.index = 0;
      state.stage = 'consider';
      break;
    case 'restart':
      state.screen = 'intro';
      break;
    case 'continue': {
      const list = stages(),
        pos = list.indexOf(state.stage);

      if (pos < list.length - 1) state.stage = list[pos + 1];
      else if (state.index < comparisons.length - 1) {
        state.index++;
        state.stage = 'consider';
      } else state.screen = 'reflection';
      break;
    }

    case 'back':
      if (state.screen === 'reflection') {
        state.screen = 'comparison';
        state.index = comparisons.length - 1;
        state.stage = 'consider';
      } else {
        const list = stages(),
          pos = list.indexOf(state.stage);

        if (pos > 0) state.stage = list[pos - 1];
        else if (state.index > 0) {
          state.index--;
          state.stage = 'consider';
        } else state.screen = 'intro';
      }

      break;
    default:
      return;
  }

  render();
});

jump.addEventListener('change', () => {
  if (['intro', 'reflection'].includes(jump.value)) state.screen = jump.value;
  else {
    state.screen = 'comparison';
    state.index = Number(jump.value);
    state.stage = 'consider';
  }

  render();
});

document.querySelector('#home').addEventListener('click', (e) => {
  e.preventDefault();
  state.screen = 'intro';
  render();
});

render();

const exampleControl = document.querySelector('#example-answers');

exampleControl.innerHTML = Object.entries(answerSets)
  .map(([key, e]) => `<option value="${key}">${esc(e.label)}</option>`)
  .join('');

exampleControl.addEventListener('change', () => {
  exampleKey = exampleControl.value;
  pilot = buildPilot(
    answerSets[exampleKey].preferences,
    answerSets[exampleKey].seed ?? 'pilot',
  );
  comparisons = pilot.comparisons;
  state.answers = {};
  state.screen = 'intro';
  state.index = 0;
  state.stage = 'consider';
  render();
});

function updateSourceNote() {
  document.querySelector('#answer-source').textContent = answerSets[exampleKey]
    .private
    ? 'Your supplied answers · kept in this tab only'
    : 'Fictional answers · nothing is saved or scored';
}

exampleControl.addEventListener('change', updateSourceNote);

document
  .querySelector('#import-answer-button')
  .addEventListener('click', () =>
    document.querySelector('#import-answer-file').click(),
  );

document
  .querySelector('#import-answer-file')
  .addEventListener('change', async (e) => {
    const status = document.querySelector('#import-status');
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      const imported = parseAnswerFile(await file.text());
      answerSets.supplied = imported;
      exampleKey = 'supplied';
      pilot = imported.pilot;
      comparisons = pilot.comparisons;
      state.answers = {};
      state.screen = 'intro';
      state.index = 0;
      state.stage = 'consider';
      state.reasonTab = 'A';
      exampleControl.innerHTML = Object.entries(answerSets)
        .map(
          ([key, value]) =>
            `<option value="${key}">${esc(value.label)}</option>`,
        )
        .join('');
      exampleControl.value = 'supplied';
      updateSourceNote();
      render();
      status.textContent =
        'Your supplied answers are loaded. Reloading the page clears this import and the walkthrough choices.';
    } catch (error) {
      status.textContent = `The answer file could not be loaded. ${error.message} Your current walkthrough is unchanged.`;
    }

    e.target.value = '';
  });
