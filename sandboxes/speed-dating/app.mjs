import {
  qualities,
  categories,
  classifications,
  defaultConfig,
  poolText,
  generateTrials,
  validateConfig,
  validAnswer,
  summarize,
  DESIGN_VERSION,
  selectQualityPlan,
} from './engine.mjs';
const app = document.querySelector('#app');
const state = {
  screen: 'setup',
  config: defaultConfig(),
  trials: [],
  answers: {},
  index: 0,
  createdAt: null,
  errors: [],
};
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );
const options = (xs, selected) =>
  xs
    .map(
      (x) => `<option ${selected === x ? 'selected' : ''}>${esc(x)}</option>`,
    )
    .join('');
const heading = (title, sub) =>
  `<h1 id="page-title" tabindex="-1">${title}</h1><p class="subtitle">${sub}</p>`;
const actions = (s) => `<div class="actions">${s}</div>`;
function focus() {
  document.querySelector('#page-title')?.focus();
  window.scrollTo(0, 0);
}
function earlierAnswersForm(c) {
  const input = c.earlierAnswers ?? {
    points: {},
    keep5: [],
    keep3: [],
    keep1: [],
  };
  return `<label>How should comparison qualities be selected?<select name="selection-mode"><option value="answers" ${c.selectionMode !== 'manual' ? 'selected' : ''}>Use earlier survey answers</option><option value="manual" ${c.selectionMode === 'manual' ? 'selected' : ''}>Choose manually for testing</option></select></label><fieldset id="earlier-answers" ${c.selectionMode === 'manual' ? 'hidden disabled' : ''}><legend>Earlier survey answers</legend><p>Enter the participant’s actual answers. This sandbox does not access the main survey’s saved responses.</p><h3>What Matters Most</h3><p>Enter the complete 100-point allocation. Zero means zero; a blank is an unanswered field.</p><div class="setup-grid">${Object.keys(
    qualities,
  )
    .map(
      (q) =>
        `<label>${q}<input type="number" name="points-${q}" min="0" max="100" step="1" required value="${esc(input.points[q] ?? '')}"></label>`,
    )
    .join('')}</div>${[
    ['keep5', 5, 'Round 1: five qualities'],
    ['keep3', 3, 'Round 2: three qualities'],
    ['keep1', 1, 'Final round: one quality'],
  ]
    .map(
      ([key, count, title]) =>
        `<fieldset><legend>${title}</legend><p>Enter exactly ${count}${key !== 'keep5' ? ' from the previous round' : ''}.</p><div class="setup-grid">${Object.keys(
          qualities,
        )
          .map(
            (q) =>
              `<label class="inline"><input type="checkbox" name="${key}" value="${q}" ${input[key].includes(q) ? 'checked' : ''}>${q}</label>`,
          )
          .join('')}</div></fieldset>`,
    )
    .join(
      '',
    )}<button class="secondary" type="button" data-action="preview-qualities">Show how qualities will be selected</button><div id="quality-explanation" role="status" tabindex="-1"></div></fieldset>`;
}
function readQualitySetup(form) {
  const c = state.config,
    f = new FormData(form);
  c.selectionMode = f.get('selection-mode');
  c.seed = f.get('seed').trim();
  if (c.selectionMode === 'manual') {
    c.qualityPlan = null;
    c.priorities = [f.get('quality-0'), f.get('quality-1')];
    return [];
  }
  c.earlierAnswers = {
    points: Object.fromEntries(
      Object.keys(qualities).map((q) => {
        const v = f.get(`points-${q}`);
        return [q, v === null || v.trim() === '' ? null : Number(v)];
      }),
    ),
    keep5: f.getAll('keep5'),
    keep3: f.getAll('keep3'),
    keep1: f.getAll('keep1'),
  };
  const selected = selectQualityPlan(c.earlierAnswers, c.seed);
  if (!selected.errors.length) {
    c.qualityPlan = selected;
    c.priorities = [
      ...new Set([...selected.focusPair, ...selected.boundaryPair]),
    ];
  }
  return selected.errors;
}
function qualityExplanation(plan) {
  return `<h3>How this session uses the answers</h3><p>Leading point allocations (including ties): <strong>${esc(plan.allocationTop.join(', '))}</strong>.</p><p>Also retained in the final three: <strong>${esc(plan.shared.join(', ') || 'No overlap')}</strong>. Final retained quality: <strong>${esc(plan.finalChoice)}</strong>.</p><p>Main four comparisons: <strong>${esc(plan.focusPair.join(' and '))}</strong>. Additional two: <strong>${esc(plan.boundaryPair.join(' and '))}</strong>.</p>${plan.notes.map((n) => `<p>${esc(n)}</p>`).join('')}<p>Lower allocations are not treated as unimportant. This selects examples to explore; it does not calculate a consistency score.</p>`;
}
function setup() {
  const c = state.config;
  app.innerHTML =
    heading(
      'Speed Dating',
      'Six fuller comparisons of preferences and relationship qualities.',
    ) +
    `<section class="panel"><h2>Researcher setup</h2><p>Your supplied Dating Pool answers are prefilled. Use their earlier partner-priority answers to select qualities, or choose two manually for testing. This sandbox does not import or change survey answers.</p><p>Four comparisons explore one main preference. Two explore other boundaries. Each person has four background details and two relationship descriptions. Outside-category examples are editable test stimuli.</p>${state.errors.length ? `<div class="error" role="alert">${state.errors.map(esc).join('<br>')}</div>` : ''}<form id="setup"><div class="setup-grid">${categories
      .map((key) => {
        const p = c.pool[key];
        return `<fieldset><legend>${key}</legend>${key === 'Height' || key === 'Age' ? `<div class="heights">${['min', 'max'].map((n) => `<label>${n === 'min' ? 'Minimum' : 'Maximum'} ${key === 'Height' ? '(total inches)' : 'age'}<input type="number" name="${key}-${n}" required min="${key === 'Height' ? 36 : 20}" max="${key === 'Height' ? 107 : 100}" value="${p[n]}"></label>`).join('')}</div>${key === 'Height' ? '<p class="small">69 inches = 5′9″; 76 inches = 6′4″.</p>' : ''}` : `<label>Levels or identities considered<textarea name="${key}-inside" required>${esc(p.inside.join('\n'))}</textarea></label><label>Outside-preference examples<textarea name="${key}-outside" required>${esc(p.outside.join('\n'))}</textarea></label><p class="small">One value per line. These labels do not determine relationship qualities.</p>`}<label>${key} classification<select name="${key}-classification">${options(classifications, p.classification)}</select></label></fieldset>`;
      })
      .join(
        '',
      )}</div><div class="setup-grid"><label>Main preference to explore<select name="target">${options(categories, c.target)}</select></label><label>Session seed<input name="seed" value="${esc(c.seed)}" required><span class="small">An identifier that fixes the comparison order.</span></label></div>${earlierAnswersForm(c)}<fieldset id="manual-qualities" ${c.selectionMode !== 'manual' ? 'hidden disabled' : ''}><legend>Manual test qualities</legend><div class="setup-grid">${[0, 1].map((i) => `<label>Previously prioritized quality ${i + 1}<select name="quality-${i}" required><option value="">Choose…</option>${options(Object.keys(qualities), c.priorities[i])}</select></label>`).join('')}</div></fieldset><p class="small">The classifications describe stated boundaries; the two qualities provide context. No numerical importance weights are invented.</p>${actions('<button class="primary" type="submit">Prepare comparisons</button>')}</form></section>`;
  app
    .querySelector('[name="selection-mode"]')
    .addEventListener('change', (e) => {
      const manual = e.target.value === 'manual';
      for (const [id, off] of [
        ['earlier-answers', manual],
        ['manual-qualities', !manual],
      ]) {
        const el = app.querySelector('#' + id);
        el.hidden = off;
        el.disabled = off;
      }
    });
  app.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    c.target = f.get('target');
    c.seed = f.get('seed').trim();
    const qualityErrors = readQualitySetup(e.target);
    for (const key of categories) {
      const p = c.pool[key];
      p.classification = f.get(`${key}-classification`);
      if (key === 'Height' || key === 'Age') {
        p.min = Number(f.get(`${key}-min`));
        p.max = Number(f.get(`${key}-max`));
      } else
        for (const type of ['inside', 'outside'])
          p[type] = [
            ...new Set(
              f
                .get(`${key}-${type}`)
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
            ),
          ];
    }
    state.errors = [
      ...qualityErrors,
      ...(qualityErrors.length ? [] : validateConfig(c)),
    ];
    if (state.errors.length) {
      setup();
      app.querySelector('[role="alert"]').focus?.();
      return;
    }
    state.trials = generateTrials(c);
    state.answers = {};
    state.index = 0;
    state.createdAt = new Date().toISOString();
    state.screen = 'instructions';
    render();
    focus();
  });
}
function profile(side, p) {
  return `<article class="profile" aria-label="Partner ${side}"><h2>Partner ${side}</h2><dl>${categories.map((k) => `<dt>${k}</dt><dd>${esc(p.fields[k].text)}</dd>`).join('')}</dl><ul class="behaviors">${p.behaviors.map((b) => `<li>${esc(b.text)}</li>`).join('')}</ul></article>`;
}
function reasonForm(a, side = '') {
  const r = side ? a.partners[side] : a;
  const maximum = side ? Infinity : 2;
  return `<div class="reason-panel"><h2>${side ? `What ruled out Partner ${side}?` : 'What most influenced your choice?'}</h2><p>${side ? 'Select all the reasons that apply to this person.' : 'Select up to two reasons.'}</p><div class="reason-grid" role="group" aria-label="${side ? `Reasons for ruling out Partner ${side}` : 'Reasons for your choice'}">${[...categories, ...state.trials[state.index].A.behaviors.map((b) => b.quality), 'Overall combination', 'Something else'].map((v) => `<button class="response" data-reason="${esc(v)}" data-side="${side}" aria-pressed="${r.reasons.includes(v)}" ${r.reasons.length >= maximum && !r.reasons.includes(v) ? 'disabled' : ''}>${esc(v)}</button>`).join('')}</div><p class="small" role="status">${r.reasons.length} reason${r.reasons.length === 1 ? '' : 's'} selected</p>${r.reasons.includes('Something else') ? `<label>Please describe${side ? ` for Partner ${side}` : ''}<input data-note="${side}" value="${esc(r.note)}" required maxlength="500"></label>` : ''}</div>`;
}
function trial() {
  const t = state.trials[state.index],
    a = state.answers[t.id] ?? { choice: '', reasons: [], note: '' };
  app.innerHTML =
    heading(
      'Speed Dating',
      'Imagine meeting each person and deciding whom you would like to know better.',
    ) +
    `<p class="progress-copy">Comparison ${state.index + 1} of 6</p><progress aria-label="Comparison progress" max="6" value="${state.index + 1}"></progress><section class="panel"><div class="profiles">${profile('A', t.A)}${profile('B', t.B)}</div><h2 class="choice-prompt">Who would you consider getting to know?</h2><div class="responses" role="group" aria-label="People you would consider">${[
      ['A', 'Only Partner A'],
      ['B', 'Only Partner B'],
      ['Both', 'Both people'],
      ['Neither', 'Neither person'],
    ]
      .map(
        ([v, l]) =>
          `<button class="response" data-choice="${v}" aria-pressed="${a.choice === v}">${l}</button>`,
      )
      .join(
        '',
      )}</div>${a.choice === 'Neither' ? `<p class="choice-prompt">You can rule out each person for different reasons. Tell us about them separately.</p><div class="profiles">${reasonForm(a, 'A')}${reasonForm(a, 'B')}</div>` : a.choice ? reasonForm(a) : ''}${actions(`<button class="secondary" data-action="back">Back</button><button class="primary" data-action="next" ${validAnswer(a, state.config) ? '' : 'disabled'}>${state.index === 5 ? 'See reflection' : 'Continue'}</button>`)}</section>`;
  for (const input of app.querySelectorAll('[data-note]'))
    input.addEventListener('input', (e) => {
      const r = e.target.dataset.note ? a.partners[e.target.dataset.note] : a;
      r.note = e.target.value;
      app.querySelector('[data-action="next"]').disabled = !validAnswer(
        a,
        state.config,
      );
    });
}
function reasonReview(a) {
  return a.choice === 'Neither'
    ? ['A', 'B']
        .map(
          (side) =>
            `<p><strong>Why you ruled out Partner ${side}:</strong> ${esc(a.partners[side].reasons.join(', '))}. ${esc(a.partners[side].note)}</p>`,
        )
        .join('')
    : `<p>What mattered: ${esc(a.reasons.join(', '))}. ${esc(a.note)}</p>`;
}
function results() {
  const rows = summarize(state.config, state.trials, state.answers);
  app.innerHTML =
    heading(
      'What Mattered to You',
      'A look back at the people you chose and the reasons you gave.',
    ) +
    `<section class="panel"><p>This is a summary of your choices here, not a score or a judgment. A person may have appealed to you—or put you off—for several reasons.</p>${rows
      .filter((r) => r.opportunities)
      .map(
        (r) =>
          `<section class="observation"><h2>${esc(r.category)}</h2><p>At the start, you said you would consider <strong>${esc(r.preference)}</strong>. You marked this <strong>${r.classification.toLowerCase()}</strong>.</p>${r.onlyInside ? `<p>${r.opportunities === 1 ? 'In this pair,' : `In ${r.onlyInside} of ${r.opportunities} pairs,`} you wanted to get to know only the person who matched this preference.</p>` : ''}${r.onlyOutside ? `<p>${r.opportunities === 1 ? 'In this pair,' : `In ${r.onlyOutside} of ${r.opportunities} pairs,`} you wanted to get to know only the person who did not match this preference.</p>` : ''}${r.both ? `<p>${r.opportunities === 1 ? 'In this pair,' : `In ${r.both} of ${r.opportunities} pairs,`} you were open to both people, including someone who did not match this preference.</p>` : ''}${r.neither ? `<p>${r.opportunities === 1 ? 'In this pair,' : `In ${r.neither} of ${r.opportunities} pairs,`} you ruled out both people. They may have been ruled out for different reasons; your separate explanations are saved below.</p>` : ''}<p>${r.opportunities === 1 ? `You ${r.reasonMentions ? 'mentioned' : 'did not mention'} ${esc(r.category.toLowerCase())} as a reason for this choice.` : `You mentioned ${esc(r.category.toLowerCase())} as a reason in ${r.reasonMentions} of these ${r.opportunities} pairs.`}</p>${r.pattern === 'worth-revisiting' ? `<p><strong>Something to think about:</strong> You called ${esc(r.category.toLowerCase())} flexible, but usually chose only someone who matched it and often named it as a reason. Does “flexible” still feel right?</p>` : `<p>${r.opportunities < 4 ? 'We only explored this once, so there is not enough here to describe a pattern.' : 'There is no clear reason from this short exercise to say you should change how you described this preference.'}</p>`}</section>`,
      )
      .join(
        '',
      )}<h2>What this cannot tell you</h2><p>These were imagined people. Your choices in real life may be different. These answers do not tell us exactly why any one detail mattered.</p>${
      rows.some((r) => !r.opportunities)
        ? `<p>We did not test what happens when someone falls outside your ${rows
            .filter((r) => !r.opportunities)
            .map((r) => esc(r.category.toLowerCase()))
            .join(', ')} preference.</p>`
        : ''
    }<details><summary>Look back at your choices and reasons</summary>${state.trials
      .map((t, i) => {
        const a = state.answers[t.id];
        return `<div><h3>Pair ${i + 1}</h3><div class="profiles">${profile('A', t.A)}${profile('B', t.B)}</div><p>You chose: ${esc({ A: 'Only Partner A', B: 'Only Partner B', Both: 'Both people', Neither: 'Neither person' }[a.choice])}.</p>${reasonReview(a)}<button class="secondary" data-edit="${i}">Edit comparison ${i + 1}</button></div>`;
      })
      .join(
        '',
      )}</details><details><summary>Detailed counts for testing</summary><div>${rows
      .filter((r) => r.opportunities)
      .map(
        (r) =>
          `<p><strong>${esc(r.category)}:</strong> ${r.opportunities} pairs. Only matching: ${r.onlyInside}; only not matching: ${r.onlyOutside}; both: ${r.both}; neither: ${r.neither}. Mentioned as a reason: ${r.reasonMentions}. Stronger first-listed relationship quality description with nonmatching person: ${r.competingOpportunities} pairs; only matching person chosen in ${r.insideDespiteQuality}. ${r.below + r.above ? `Outside range: ${r.below} below, ${r.above} above.` : ''}</p>`,
      )
      .join(
        '',
      )}<p>The reflection question about flexibility appears only after four answered pairs, at least three choices of only a matching person, and at least three mentions of the category as a reason. These are provisional testing rules, not validated cutoffs. Reasons given separately for two rejected people count once per pair in these totals; the download retains each person's reasons.</p></div></details>${actions('<button class="primary" data-action="download">Download test session</button><button class="secondary" data-action="setup">Edit setup</button>')}</section>`;
}
function render() {
  if (state.screen === 'setup') setup();
  else if (state.screen === 'trial') trial();
  else if (state.screen === 'results') results();
  else
    app.innerHTML =
      heading('Speed Dating', 'Who would you consider getting to know?') +
      `<section class="panel">${state.config.qualityPlan ? `<details><summary>Researcher: why these qualities were selected</summary><div>${qualityExplanation(state.config.qualityPlan)}</div></details>` : ''}<h2>Before you begin</h2><p>You will see six different partner pairs. Assume both people are equally interested in you and that unlisted details are equally acceptable.</p><p>Choose one person, both, or neither. Then tell us what influenced your choice. If you choose neither, give separate reasons for each person. There are no right or wrong answers.</p><p>Use only the information shown. Choosing both does not mean equal preference. You can go back and change a response.</p>${actions('<button class="secondary" data-action="setup">Back to setup</button><button class="primary" data-action="begin">Begin comparisons</button>')}</section>`;
}
app.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const t = state.trials[state.index];
  if (b.dataset.action === 'preview-qualities') {
    const errors = readQualitySetup(app.querySelector('form'));
    const box = app.querySelector('#quality-explanation');
    box.innerHTML = errors.length
      ? `<p>${errors.map(esc).join('<br>')}</p>`
      : qualityExplanation(state.config.qualityPlan);
    box.focus();
    return;
  }
  if (b.dataset.choice) {
    state.answers[t.id] = {
      choice: b.dataset.choice,
      reasons: [],
      note: '',
      partners: { A: { reasons: [], note: '' }, B: { reasons: [], note: '' } },
    };
    trial();
    app
      .querySelector(`[data-choice="${b.dataset.choice}"]`)
      .focus({ preventScroll: true });
    return;
  }
  if (b.dataset.reason) {
    const a = state.answers[t.id],
      r = b.dataset.reason,
      side = b.dataset.side,
      bundle = side ? a.partners[side] : a;
    bundle.reasons = bundle.reasons.includes(r)
      ? bundle.reasons.filter((v) => v !== r)
      : [...bundle.reasons, r];
    if (!bundle.reasons.includes('Something else')) bundle.note = '';
    trial();
    app
      .querySelector(`[data-reason="${r}"][data-side="${side}"]`)
      .focus({ preventScroll: true });
    return;
  }
  if (b.dataset.edit !== undefined) {
    state.index = Number(b.dataset.edit);
    state.screen = 'trial';
  } else if (!b.dataset.action) return;
  else
    switch (b.dataset.action) {
      case 'setup':
        state.screen = 'setup';
        break;
      case 'begin':
        state.screen = 'trial';
        break;
      case 'back':
        if (state.index) state.index--;
        else state.screen = 'instructions';
        break;
      case 'next':
        if (!validAnswer(state.answers[t.id], state.config)) return;
        if (state.index === 5) state.screen = 'results';
        else state.index++;
        break;
      case 'download': {
        const payload = {
          schemaVersion: 5,
          design: DESIGN_VERSION,
          createdAt: state.createdAt,
          exportedAt: new Date().toISOString(),
          config: state.config,
          trials: state.trials,
          answers: state.answers,
          observations: summarize(state.config, state.trials, state.answers),
        };
        const url = URL.createObjectURL(
          new Blob([JSON.stringify(payload, null, 2)], {
            type: 'application/json',
          }),
        );
        const a = document.createElement('a');
        a.href = url;
        a.download = 'friends-first-speed-dating-test.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
      }
    }
  render();
  focus();
});
render();
