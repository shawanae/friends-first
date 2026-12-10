const stages = [
  { id: 'prototype', label: 'Prototype' },
  { id: 'built', label: 'Built so far' },
  { id: 'next', label: 'Next steps' },
];

const constraintCopy = {
  pool: {
    title: 'The pool is finite',
    body: 'A dating app can introduce people, but it cannot make every desired combination of qualities available in a particular place and moment.',
  },
  preferences: {
    title: 'Firm requirements narrow possibilities',
    body: 'Friends First asks users to separate boundaries from flexible preferences, so they can see which conditions they are asking a partner to meet.',
  },
  tradeoffs: {
    title: 'Choices reveal priorities',
    body: 'The survey presents partners with different strengths and asks what someone would choose when no option contains everything they want.',
  },
};

const signalCopy = {
  self: {
    title: 'Self-view',
    body: 'Look for alignment among answers about identity, values, and how a person describes themself.',
  },
  preferences: {
    title: 'Preferences',
    body: 'Compare points, essential qualities, firm boundaries, and flexible preferences.',
  },
  tradeoffs: {
    title: 'Trade-offs',
    body: 'Compare scenario choices with the qualities and boundaries a person named earlier.',
  },
};

const notes = [
  'I am interested in dating apps as human–digital systems. Friends First starts from the idea that dating is a constrained search. App design matters, but so do the people available, the requirements we set, and the trade-offs we make. This prototype helps people examine their own part of that search; it does not estimate the real dating pool.',
  'This is a working survey. I designed its visual direction in Canva and used AI to help implement and debug it. After people tried it and said it felt too long and repetitive, I shortened it and varied the question presentation. The live site now includes a guided flow, local progress saving, answer review, and a PDF download. The samples here are interactive but do not save answers.',
  'The scoring system is the next phase. I will combine signals from self-view, partner preferences, and scenario choices, then present a consistency-based score, a descriptive profile, and reflection prompts. I will test whether people understand that feedback and revise it. The score will not decide whether a person is ready or not ready for a relationship.',
];

const featureTemplates = {
  self: `
    <p class="sample-module">How You See Yourself</p>
    <h2>Which is more like you?</h2>
    <p class="sample-intro">The live survey uses paired descriptions to help people reflect on how they see themselves.</p>
    <div class="sample-choices" role="group" aria-label="Sample self-view choice">
      <button type="button" class="sample-choice" data-sample-choice="Consistent" aria-pressed="false">
        <strong>Consistent</strong>
        <span>I tend to prefer consistency, predictability, and dependable routines.</span>
      </button>
      <button type="button" class="sample-choice" data-sample-choice="Adaptable" aria-pressed="false">
        <strong>Adaptable</strong>
        <span>I tend to adjust readily and comfortably when circumstances change.</span>
      </button>
    </div>
    <p class="sample-feedback" id="sample-feedback">Choose an option to see the question interaction.</p>
  `,
  priorities: `
    <p class="sample-module">What Matters Most</p>
    <h2>Put 100 points toward what matters</h2>
    <p class="sample-intro">This short sample shows three of the eight qualities in the live survey. Try changing a value, then rebalance the total.</p>
    <div class="sample-allocation">
      <label class="allocation-row" for="points-kindness"><span>Kindness</span><input id="points-kindness" type="range" min="0" max="100" step="5" value="40" data-points="kindness" /><output for="points-kindness">40</output></label>
      <label class="allocation-row" for="points-reliability"><span>Reliability</span><input id="points-reliability" type="range" min="0" max="100" step="5" value="35" data-points="reliability" /><output for="points-reliability">35</output></label>
      <label class="allocation-row" for="points-communication"><span>Communication</span><input id="points-communication" type="range" min="0" max="100" step="5" value="25" data-points="communication" /><output for="points-communication">25</output></label>
    </div>
    <p class="allocation-total is-complete" id="allocation-total" aria-live="polite">100 / 100 points allocated</p>
  `,
  tradeoff: `
    <p class="sample-module">Who Would You Choose</p>
    <h2>Two good options. Different strengths.</h2>
    <p class="sample-intro">A shortened preview of a live partner scenario. Select one to see how the question asks for a trade-off.</p>
    <div class="partner-grid" role="group" aria-label="Sample partner trade-off">
      <button type="button" class="partner-choice" data-partner="A" aria-pressed="false"><strong>Partner A</strong><span>Follows through, feels emotionally secure, and communicates clearly.</span></button>
      <button type="button" class="partner-choice" data-partner="B" aria-pressed="false"><strong>Partner B</strong><span>Strong chemistry, memorable time together, and less predictable communication.</span></button>
    </div>
    <p class="sample-feedback" id="sample-feedback">The live survey asks which relationship you would pursue.</p>
  `,
  review: `
    <p class="sample-module">Review &amp; Complete</p>
    <h2>Responses stay in the user’s hands</h2>
    <p class="sample-intro">At the end of the live survey, people can check their answers before completing it.</p>
    <div class="sample-review">
      <div><strong>Resume</strong><span>Progress is saved on this device.</span></div>
      <div><strong>Review &amp; edit</strong><span>Return to a section and change an answer.</span></div>
      <div><strong>Download PDF</strong><span>Generate a copy of responses on this device.</span></div>
    </div>
    <p class="sample-feedback">This preview contains no personal responses. Open the full survey to try the complete flow.</p>
  `,
};

const sections = [...document.querySelectorAll('[data-stage]')];
const backButton = document.getElementById('back-button');
const nextButton = document.getElementById('next-button');
const currentStep = document.getElementById('current-step');
const currentLabel = document.getElementById('current-label');
const progressFill = document.getElementById('stage-progress-fill');
const notesPanel = document.getElementById('presenter-notes');
const notesButton = document.getElementById('notes-button');
const notesCopy = document.getElementById('notes-copy');
const fullscreenButton = document.getElementById('fullscreen-button');
const preview = document.getElementById('survey-preview');

let stageIndex = Math.max(0, stages.findIndex((stage) => `#${stage.id}` === location.hash));

function updateStage(index, updateUrl = true, moveFocus = true) {
  stageIndex = Math.max(0, Math.min(stages.length - 1, index));

  sections.forEach((section, position) => {
    const active = position === stageIndex;
    section.hidden = !active;
    section.classList.toggle('is-active', active);
  });

  currentStep.textContent = String(stageIndex + 1).padStart(2, '0');
  currentLabel.textContent = stages[stageIndex].label;
  progressFill.style.width = `${((stageIndex + 1) / stages.length) * 100}%`;
  backButton.disabled = stageIndex === 0;
  nextButton.innerHTML = stageIndex === stages.length - 1 ? 'Start again <span aria-hidden="true">↺</span>' : 'Next <span aria-hidden="true">→</span>';
  notesCopy.textContent = notes[stageIndex];

  if (updateUrl) history.pushState({ stageIndex }, '', `#${stages[stageIndex].id}`);

  if (moveFocus) {
    const heading = sections[stageIndex].querySelector('h1');
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function setSelected(buttons, current, attribute) {
  buttons.forEach((button) => {
    const selected = button.dataset[attribute] === current;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

const constraintButtons = [...document.querySelectorAll('[data-constraint]')];

function showConstraint(key) {
  const item = constraintCopy[key];

  if (!item) return;
  setSelected(constraintButtons, key, 'constraint');
  document.getElementById('constraint-detail').innerHTML = `<strong>${item.title}</strong><p>${item.body}</p>`;
}

constraintButtons.forEach((button) => button.addEventListener('click', () => showConstraint(button.dataset.constraint)));

const featureButtons = [...document.querySelectorAll('[data-feature]')];

function showFeature(key) {
  if (!featureTemplates[key]) return;
  setSelected(featureButtons, key, 'feature');
  preview.innerHTML = featureTemplates[key];

  if (key === 'self') {
    const choices = [...preview.querySelectorAll('[data-sample-choice]')];
    choices.forEach((button) => button.addEventListener('click', () => {
      setSelected(choices, button.dataset.sampleChoice, 'sampleChoice');
      preview.querySelector('#sample-feedback').textContent = `${button.dataset.sampleChoice} selected for this sample only.`;
    }));
  }

  if (key === 'tradeoff') {
    const choices = [...preview.querySelectorAll('[data-partner]')];
    choices.forEach((button) => button.addEventListener('click', () => {
      setSelected(choices, button.dataset.partner, 'partner');
      preview.querySelector('#sample-feedback').textContent = `Partner ${button.dataset.partner} selected for this sample only.`;
    }));
  }

  if (key === 'priorities') {
    const sliders = [...preview.querySelectorAll('[data-points]')];
    const totalLabel = preview.querySelector('#allocation-total');

    const updateTotal = () => {
      const total = sliders.reduce((sum, slider) => sum + Number(slider.value), 0);
      sliders.forEach((slider) => {
        slider.nextElementSibling.textContent = slider.value;
      });
      totalLabel.textContent = `${total} / 100 points allocated`;
      totalLabel.classList.toggle('is-complete', total === 100);
    };

    sliders.forEach((slider) => slider.addEventListener('input', updateTotal));
    updateTotal();
  }
}

featureButtons.forEach((button) => button.addEventListener('click', () => showFeature(button.dataset.feature)));

const signalButtons = [...document.querySelectorAll('[data-signal]')];

function showSignal(key) {
  const item = signalCopy[key];

  if (!item) return;
  setSelected(signalButtons, key, 'signal');
  document.getElementById('signal-detail').innerHTML = `<strong>${item.title}</strong><p>${item.body}</p>`;
}

signalButtons.forEach((button) => button.addEventListener('click', () => showSignal(button.dataset.signal)));

function toggleNotes(force) {
  const open = force === true || force === false ? force : notesPanel.hidden;
  notesPanel.hidden = !open;
  notesButton.setAttribute('aria-expanded', String(open));

  if (open) document.getElementById('close-notes').focus();
  else notesButton.focus();
}

notesButton.addEventListener('click', () => toggleNotes());

document.getElementById('close-notes').addEventListener('click', () => toggleNotes(false));

backButton.addEventListener('click', () => updateStage(stageIndex - 1));

nextButton.addEventListener('click', () => updateStage(stageIndex === stages.length - 1 ? 0 : stageIndex + 1));

fullscreenButton.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    fullscreenButton.textContent = 'Full screen unavailable';
  }
});

document.addEventListener('fullscreenchange', () => {
  fullscreenButton.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
});

window.addEventListener('popstate', () => {
  const index = stages.findIndex((stage) => `#${stage.id}` === location.hash);
  updateStage(index < 0 ? 0 : index, false, false);
});

window.addEventListener('keydown', (event) => {
  const target = event.target;

  if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;

  if (event.altKey || event.ctrlKey || event.metaKey) return;

  if (event.key === 'ArrowRight' && stageIndex < stages.length - 1) {
    event.preventDefault();
    updateStage(stageIndex + 1);
  } else if (event.key === 'ArrowLeft' && stageIndex > 0) {
    event.preventDefault();
    updateStage(stageIndex - 1);
  } else if (event.key.toLowerCase() === 'n') {
    event.preventDefault();
    toggleNotes();
  } else if (event.key.toLowerCase() === 'f') {
    event.preventDefault();
    fullscreenButton.click();
  } else if (/^[1-3]$/.test(event.key)) {
    event.preventDefault();
    updateStage(Number(event.key) - 1);
  } else if (event.key === 'Escape' && !notesPanel.hidden) {
    toggleNotes(false);
  }
});

showConstraint('pool');

showFeature('self');

showSignal('self');

updateStage(stageIndex, false, false);
