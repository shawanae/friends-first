'use client';

import { Check, FileDown, HeartHandshake, Trash2, Waves } from 'lucide-react';
import {
  Allocator,
  Choices,
  InstructionRow,
  Question,
} from '@/components/friends-first/survey-controls';
import {
  AboutYouScreen,
  ConsiderationFollowUpScreen,
  ConsiderationScreen,
  StrengthsScreen,
} from '@/components/friends-first/module-screens';
import {
  FriendsFirstLogo,
  ReviewSummary,
} from '@/components/friends-first/survey-support';
import { useFriendsFirstSurvey } from '@/hooks/use-friends-first-survey';
import { buildFriendsFirstPdf } from '@/lib/friends-first-pdf';
import { pdfSections } from '@/lib/friends-first-review';
import { answerList, answerPoints } from '@/lib/friends-first-answers';
import { boundaryComplete } from '@/lib/friends-first-boundaries';
import {
  aboutScreenComplete,
  aboutScreenDefinitions,
  aboutScreens,
  aboutSections,
  considerationScreenComplete,
  considerationScreenDefinitions,
  considerationScreens,
  considerationSections,
  hasText,
  moduleComplete,
  questionLocation,
} from '@/lib/friends-first-flow';
import {
  drawTraits,
  essentialTraits,
  partnerTraits,
} from '@/lib/friends-first-options';
import {
  questionPrompt,
  reviewSurveyModules,
  surveyModule,
} from '@/lib/friends-first-survey';
import { SpeedDating } from '@/components/friends-first/speed-dating';
import { SPEED_DATING_COUNT } from '@/lib/friends-first-speed-dating';
import { Button } from '@/components/ui/button';
import { PriorityAlignment } from '@/components/friends-first/priority-alignment';
import { SurveyFeedback } from '@/components/friends-first/survey-feedback';
import {
  alignmentTitle,
  alignmentSubtitle,
} from '@/lib/friends-first-alignment';

export default function FriendsFirst() {
  const {
    aboutOverview,
    allocationIntro,
    alignment,
    answers,
    canContinue,
    clearResponses,
    completeSurvey,
    continueForward,
    completed,
    feedback,
    considerationIntro,
    considerationOverview,
    datingFollowUp,
    editingFromReview,
    editReviewSection,
    goBack,
    hasResponses,
    jumpToPreviewTarget,
    navigateTo,
    returnToReview,
    saveStatus,
    setAnswer,
    showHome,
    showPreviewNavigation,
    showValidation,
    step,
    substep,
    selfQuestion,
    tradeoffsIntro,
    speedStage,
  } = useFriendsFirstSurvey();

  const downloadPdf = () => {
    const bytes = buildFriendsFirstPdf(pdfSections(answers));

    const blob = new Blob([Uint8Array.from(bytes)], {
      type: 'application/pdf',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'friends-first-responses.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const previewNavigation = showPreviewNavigation ? (
    <details className="ff-preview-navigation">
      <summary>Preview navigation</summary>
      <label>
        <span className="ff-visually-hidden">Preview navigation</span>
        <select
          defaultValue=""
          onChange={(event) => {
            if (event.currentTarget.value)
              jumpToPreviewTarget(event.currentTarget.value);
            event.currentTarget.value = '';
            const panel = event.currentTarget.closest('details');

            if (panel) panel.open = false;
          }}
        >
          <option value="" disabled>
            Jump to…
          </option>
          <option value="home">Homepage</option>
          <option value="privacy">{surveyModule(0)?.title}</option>
          <option value="about-overview">
            {surveyModule(1)?.title}: Sections
          </option>
          <option value="about-basics">{surveyModule(1)?.title}: Basics</option>
          <option value="about-identity">
            {surveyModule(1)?.title}: Identity
          </option>
          <option value="about-lifestyle">
            {surveyModule(1)?.title}: Lifestyle
          </option>
          <option value="about-family-pets">
            {surveyModule(1)?.title}: Family &amp; Pets
          </option>
          <option value="self-intro">
            {surveyModule(2)?.title}: Introduction
          </option>
          <option value="strengths-section-1">
            {surveyModule(2)?.title}: Section 1
          </option>
          <option value="strengths-section-2">
            {surveyModule(2)?.title}: Section 2
          </option>
          <option value="pool-intro">
            {surveyModule(3)?.title}: Introduction
          </option>
          <option value="pool-overview">
            {surveyModule(3)?.title}: Sections
          </option>
          <option value="pool-basics">{surveyModule(3)?.title}: Basics</option>
          <option value="pool-identity">
            {surveyModule(3)?.title}: Identity
          </option>
          <option value="pool-lifestyle">
            {surveyModule(3)?.title}: Lifestyle
          </option>
          <option value="pool-family-pets">
            {surveyModule(3)?.title}: Family &amp; Pets
          </option>
          <option value="allocation-intro">
            {surveyModule(4)?.title}: Introduction
          </option>
          <option value="module-4">{surveyModule(4)?.title}: Allocation</option>
          <option value="essentials-0">
            {surveyModule(5)?.title}: Round 1
          </option>
          <option value="essentials-1">
            {surveyModule(5)?.title}: Round 2
          </option>
          <option value="essentials-2">
            {surveyModule(5)?.title}: Round 3
          </option>
          <option value="tradeoffs-intro">
            {surveyModule(6)?.title}: Intro
          </option>
          {Array.from({ length: SPEED_DATING_COUNT }, (_, index) => (
            <option key={index} value={`challenge-${index}`}>
              {surveyModule(6)?.title}: Comparison {index + 1}
            </option>
          ))}
          <option value="speed-reflection">Speed Dating: Reflection</option>
          <option value="module-7">{surveyModule(7)?.title}</option>
          <option value="module-8">{surveyModule(8)?.title}</option>
          <option value="feedback">Optional survey feedback</option>
          <option value="complete">Reflection complete</option>
          <option value="alignment">{alignmentTitle}</option>
        </select>
      </label>
    </details>
  ) : null;

  const screenSections =
    step === 1 ? aboutScreens : step === 3 ? considerationScreens : null;

  const currentSection = screenSections?.[substep];

  const currentSectionScreens = currentSection
    ? screenSections?.flatMap((section, index) =>
        section === currentSection ? [index] : [],
      ) || []
    : [];

  const currentSectionQuestion = currentSectionScreens.indexOf(substep) + 1;

  const aboutSectionProgress = aboutSections.map((section) => {
    const screens = aboutScreens.flatMap((screen, index) =>
      screen === section ? [index] : [],
    );

    const completedScreens = screens.filter((index) =>
      aboutScreenComplete(index, answers),
    );

    return {
      section,
      screens,
      completed: completedScreens.length,
      status:
        completedScreens.length === screens.length
          ? 'Complete'
          : completedScreens.length > 0
            ? 'In progress'
            : 'Not started',
    };
  });

  const considerationSectionProgress = considerationSections.map((section) => {
    const screens = considerationScreens.flatMap((screen, index) =>
      screen === section ? [index] : [],
    );

    const completedScreens = screens.filter((index) =>
      considerationScreenComplete(index, answers),
    );

    return {
      section,
      screens,
      completed: completedScreens.length,
      status:
        completedScreens.length === screens.length
          ? 'Complete'
          : completedScreens.length > 0
            ? 'In progress'
            : 'Not started',
    };
  });

  const completedProgressSteps = [
    step !== 0,
    ...reviewSurveyModules.map((module) =>
      moduleComplete(module.step, answers),
    ),
  ];

  const moduleIntroVisible =
    (step === 2 && substep === 0) ||
    (step === 4 && allocationIntro) ||
    (step === 6 && tradeoffsIntro);

  const currentModule = surveyModule(step);

  if (showHome)
    return (
      <>
        {previewNavigation}
        <main className="ff-home" tabIndex={-1}>
          <FriendsFirstLogo variant="hero" className="ff-home-brand" heading />
          <Button
            size="lg"
            variant="outline"
            onClick={() => navigateTo({ kind: 'privacy' })}
          >
            Start
          </Button>
        </main>
      </>
    );

  if (alignment)
    return (
      <main
        className="ff-shell ff-about-theme ff-strengths-theme"
        tabIndex={-1}
      >
        {previewNavigation}
        <section className="ff-main">
          <FriendsFirstLogo variant="compact" />
          <div className="ff-form">
            <header className="ff-heading">
              <h2 id="priority-alignment-title">{alignmentTitle}</h2>
              <p className="ff-section-subheading">{alignmentSubtitle}</p>
            </header>
            <PriorityAlignment answers={answers} standalone />
            <footer className="ff-footer">
              <Button
                className="ff-back-button"
                variant="outline"
                size="lg"
                onClick={goBack}
              >
                Back
              </Button>
              <Button
                variant="outline"
                onClick={() => navigateTo({ kind: 'review' })}
              >
                Review responses
              </Button>
              <Button
                className="ff-continue-button"
                size="lg"
                onClick={downloadPdf}
              >
                <FileDown /> Download responses as PDF
              </Button>
            </footer>
          </div>
        </section>
      </main>
    );

  if (feedback)
    return (
      <main
        className="ff-shell ff-about-theme ff-strengths-theme"
        tabIndex={-1}
      >
        {previewNavigation}
        <section className="ff-main">
          <FriendsFirstLogo variant="compact" />
          <div className="ff-form">
            <header className="ff-heading">
              <h2>Survey Feedback</h2>
              <p className="ff-section-subheading">
                Help us improve the questions.
              </p>
            </header>
            <SurveyFeedback answers={answers} setAnswer={setAnswer} />
            <footer className="ff-footer">
              <Button
                className="ff-back-button"
                variant="outline"
                size="lg"
                onClick={goBack}
              >
                Back to review
              </Button>
              <Button
                className="ff-continue-button"
                size="lg"
                onClick={() => navigateTo({ kind: 'complete' })}
              >
                Finish
              </Button>
              <output className="ff-feedback-note">
                {saveStatus === 'saved'
                  ? 'Saved on this device'
                  : saveStatus === 'failed' || saveStatus === 'load-failed'
                    ? 'Browser saving is unavailable. Download your PDF after finishing.'
                    : 'Feedback is optional; you can finish without answering.'}
              </output>
            </footer>
          </div>
        </section>
      </main>
    );

  if (completed)
    return (
      <main className="ff-success" tabIndex={-1}>
        {previewNavigation}
        <ReviewSummary answers={answers} printable />
        <div className="ff-success-card">
          <div className="ff-success-mark">
            <HeartHandshake />
          </div>
          <FriendsFirstLogo variant="card" className="ff-success-logo" />
          <h1>Your reflection is complete.</h1>
          <p
            className={
              saveStatus === 'saved' ? undefined : 'ff-success-save-warning'
            }
            role={saveStatus === 'saved' ? undefined : 'alert'}
          >
            {saveStatus === 'saved'
              ? 'Your responses are saved on this device.'
              : saveStatus === 'clear-failed'
                ? 'Saved responses could not be cleared from this browser.'
                : saveStatus === 'failed'
                  ? 'Your responses could not be saved in this browser. Download the PDF before leaving.'
                  : 'We could not confirm that your responses were saved in this browser. Download the PDF before leaving.'}{' '}
            Nothing was sent to or stored on a server.
          </p>
          <div className="ff-success-actions">
            <Button size="lg" onClick={() => navigateTo({ kind: 'feedback' })}>
              Edit optional feedback
            </Button>
            <Button size="lg" onClick={() => navigateTo({ kind: 'alignment' })}>
              View my alignment
            </Button>
            <Button size="lg" onClick={downloadPdf}>
              <FileDown /> Download responses as PDF
            </Button>
          </div>
          <button
            className="ff-clear-link"
            type="button"
            onClick={clearResponses}
          >
            <Trash2 /> Clear saved responses
          </button>
        </div>
      </main>
    );

  return (
    <main
      className={`ff-shell ${step === 0 ? 'ff-privacy-theme' : step >= 1 && step <= 8 ? 'ff-about-theme' : ''} ${step === 2 ? 'ff-self-view-theme' : ''} ${step === 3 ? 'ff-consideration-theme' : ''} ${step >= 2 && step <= 8 ? 'ff-strengths-theme' : ''} ${step === 8 ? 'ff-review-theme' : ''} ${step === 6 ? 'ff-speed-theme' : ''} ${!moduleIntroVisible && step >= 2 && step <= 7 && !(step === 6 && speedStage === 'reflection') ? 'ff-question-page' : ''}`}
      tabIndex={-1}
    >
      {previewNavigation}
      <ReviewSummary answers={answers} printable />
      <section className="ff-main" id="friends-first-top">
        <div className="ff-progress">
          <div className="ff-progress-meta">
            <FriendsFirstLogo variant="compact" />
            <span className="ff-progress-section">
              {currentModule?.title ?? 'Friends First'}
            </span>
          </div>
          <ol className="ff-progress-steps" aria-label="Survey progress">
            <li
              className={`ff-progress-step ${step === 0 ? 'is-current' : 'is-complete'}`}
              aria-label={`Privacy notice ${step === 0 ? 'current' : 'complete'}`}
              aria-current={step === 0 ? 'step' : undefined}
            >
              <span className="ff-progress-dot">
                {step === 0 ? (
                  <span aria-hidden="true">P</span>
                ) : (
                  <Check aria-hidden="true" />
                )}
              </span>
            </li>
            {reviewSurveyModules.map((module, index) => {
              const current = step === module.step;
              const complete = completedProgressSteps[index + 1];

              const status = current
                ? 'current'
                : complete
                  ? 'complete'
                  : 'upcoming';

              const connected = complete && completedProgressSteps[index];

              return (
                <li
                  className={`ff-progress-step is-${status}${connected ? ' is-connected' : ''}`}
                  aria-label={`Module ${index + 1} of ${reviewSurveyModules.length}: ${module.title}, ${status}${current && complete ? ' and complete' : ''}`}
                  aria-current={current ? 'step' : undefined}
                  key={module.id}
                >
                  <span className="ff-progress-dot">
                    <span aria-hidden="true">{index + 1}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="ff-form">
          {step !== 0 && step !== 1 && step !== 3 && !moduleIntroVisible && (
            <header className="ff-heading">
              <h2>{currentModule?.title}</h2>
              {currentModule?.subtitle && (
                <p className="ff-section-subheading">
                  {currentModule.subtitle}
                </p>
              )}
            </header>
          )}

          {step === 0 && (
            <section className="ff-privacy-frame">
              <header className="ff-privacy-heading">
                <h2>{currentModule?.title}</h2>
              </header>
              <div className="ff-welcome">
                <h3>Your answers stay with you.</h3>
                <p>
                  Responses are saved only in this browser on this device. They
                  are never sent to or stored on a server.
                </p>
              </div>
            </section>
          )}

          {step === 1 && aboutOverview && (
            <section
              className="ff-selection-screen"
              aria-label={`${currentModule?.title} sections`}
            >
              <header className="ff-about-heading">
                <h2>{currentModule?.title}</h2>
                <p className="ff-section-subheading">
                  Choose a section. You can complete them in any order.
                </p>
              </header>
              <div className="ff-about-frame ff-selection-box">
                <div className="ff-about-overview">
                  <div className="ff-about-section-grid">
                    {aboutSectionProgress.map(
                      ({ section, screens, status }) => (
                        <button
                          className={`ff-about-section is-${status.toLowerCase().replaceAll(' ', '-')}`}
                          type="button"
                          key={section}
                          onClick={() => {
                            const firstIncomplete = screens.find(
                              (index) => !aboutScreenComplete(index, answers),
                            );

                            navigateTo(
                              questionLocation(
                                'about-question',
                                aboutScreenDefinitions,
                                firstIncomplete ?? screens[0],
                              ),
                            );
                          }}
                        >
                          <span className="ff-about-section-title">
                            {section}
                          </span>
                          <span className="ff-about-section-status">
                            {showValidation && status !== 'Complete'
                              ? 'Needs attention'
                              : status}
                          </span>
                        </button>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {step === 1 && !aboutOverview && (
            <div
              className={`ff-active-screen ${showValidation ? 'has-error' : ''}`}
            >
              <AboutYouScreen
                index={substep}
                answers={answers}
                setAnswer={setAnswer}
              />
            </div>
          )}

          {step === 2 && (
            <div
              className={`ff-active-screen ${showValidation ? 'has-error' : ''}`}
            >
              <StrengthsScreen
                key={`${substep}-${selfQuestion}`}
                index={substep}
                questionIndex={selfQuestion}
                answers={answers}
                setAnswer={setAnswer}
              />
            </div>
          )}

          {step === 3 && considerationIntro && (
            <section className="ff-about-frame ff-consideration-intro ff-pool-frame ff-module-intro">
              <header className="ff-about-heading ff-consideration-heading">
                <h2>{currentModule?.title}</h2>
                <p>
                  Start with the preferences you would have in a dating partner.
                </p>
                <p>
                  Select the options you prefer, or choose the available
                  no-preference option.
                </p>
                <p>
                  After some answers, you’ll be asked separately whether you
                  would consider someone outside those preferences. A preference
                  does not have to be a boundary.
                </p>
              </header>
              <Waves className="ff-pool-mark" aria-hidden="true" />
            </section>
          )}

          {step === 3 && considerationOverview && (
            <section
              className="ff-selection-screen"
              aria-label={`${currentModule?.title} sections`}
            >
              <header className="ff-about-heading ff-consideration-heading">
                <h2>{currentModule?.title}</h2>
                <p className="ff-section-subheading">
                  Choose a section. You can complete them in any order.
                </p>
              </header>
              <div className="ff-about-frame ff-consideration-frame ff-pool-frame ff-selection-box">
                <div className="ff-about-overview">
                  <div className="ff-about-section-grid">
                    {considerationSectionProgress.map(
                      ({ section, screens, status }) => (
                        <button
                          className={`ff-about-section is-${status.toLowerCase().replaceAll(' ', '-')}`}
                          type="button"
                          key={section}
                          onClick={() => {
                            const firstIncomplete = screens.find(
                              (index) =>
                                !considerationScreenComplete(index, answers),
                            );

                            const target = firstIncomplete ?? screens[0];

                            const screen =
                              considerationScreenDefinitions[target];

                            navigateTo(
                              screen?.isComplete(answers) &&
                                !boundaryComplete(screen.id, answers)
                                ? {
                                    kind: 'dating-follow-up',
                                    screenId: screen.id,
                                  }
                                : questionLocation(
                                    'dating-question',
                                    considerationScreenDefinitions,
                                    target,
                                  ),
                            );
                          }}
                        >
                          <span className="ff-about-section-title">
                            {section}
                          </span>
                          <span className="ff-about-section-status">
                            {showValidation && status !== 'Complete'
                              ? 'Needs attention'
                              : status}
                          </span>
                        </button>
                      ),
                    )}
                  </div>
                </div>
                <Waves className="ff-pool-mark" aria-hidden="true" />
              </div>
            </section>
          )}

          {step === 3 && !considerationIntro && !considerationOverview && (
            <div
              className={`ff-active-screen ${showValidation ? 'has-error' : ''}`}
            >
              {datingFollowUp ? (
                <ConsiderationFollowUpScreen
                  screenId={considerationScreenDefinitions[substep].id}
                  answers={answers}
                  setAnswer={setAnswer}
                  showValidation={showValidation}
                />
              ) : (
                <ConsiderationScreen
                  index={substep}
                  answers={answers}
                  setAnswer={setAnswer}
                />
              )}
            </div>
          )}

          {step === 4 && allocationIntro && (
            <section className="ff-strengths-frame ff-allocation-intro ff-module-intro">
              <div className="ff-allocation-intro-copy">
                <h2>{currentModule?.title}</h2>
                <p>
                  Imagine your ideal long-term partner. Distribute{' '}
                  <strong>100 points</strong> across the qualities below based
                  on how important each quality is to you.
                </p>
                <ul>
                  <li>Give more points to qualities that matter most.</li>
                  <li>Give fewer points to qualities that matter less.</li>
                  <li>
                    You may assign 0 points to a quality if it is not important
                    to you.
                  </li>
                </ul>
              </div>
            </section>
          )}
          {step === 4 && !allocationIntro && (
            <section className="ff-strengths-frame">
              <Allocator
                items={partnerTraits}
                value={answerPoints(answers.partnerPoints)}
                onChange={(value) => setAnswer('partnerPoints', value)}
                compact
                showDefinitions
              />
            </section>
          )}
          {step === 6 && (
            <SpeedDating
              key={`${substep}-${speedStage}`}
              answers={answers}
              index={substep}
              stage={speedStage}
              intro={tradeoffsIntro}
              setAnswer={setAnswer}
            />
          )}
          {step === 5 && (
            <section
              className={`ff-strengths-frame ff-priority-frame ff-priority-round-${substep + 1} ff-active-screen`}
            >
              {substep === 0 && (
                <Question
                  title={questionPrompt('keep5')}
                  description={
                    <div className="ff-round-instruction">
                      <p>
                        Imagine you can guarantee only <strong>five</strong> of
                        the following qualities in a future partner. Select the{' '}
                        <strong>five</strong> qualities you would keep.
                      </p>
                    </div>
                  }
                >
                  <Choices
                    options={essentialTraits}
                    value={answers.keep5}
                    onChange={(value) => setAnswer('keep5', value)}
                    multi
                    max={5}
                    twoColumn
                    cards
                  />
                </Question>
              )}
              {substep === 1 && (
                <Question
                  title={questionPrompt('keep3')}
                  description={
                    <p className="ff-round-instruction">
                      Now imagine you can guarantee only <strong>three</strong>{' '}
                      of the qualities you selected in the previous round.
                      Choose the <strong>three</strong> qualities that would be
                      hardest to give up.
                    </p>
                  }
                  hint={`${(answerList(answers.keep3) || []).length} of 3 selected`}
                >
                  <Choices
                    options={essentialTraits.filter((trait) =>
                      (answerList(answers.keep5) || []).includes(trait),
                    )}
                    value={answers.keep3}
                    onChange={(value) => setAnswer('keep3', value)}
                    multi
                    max={3}
                    singleColumn
                    cards
                  />
                </Question>
              )}
              {substep === 2 && (
                <Question
                  title={questionPrompt('keep1')}
                  description={
                    <div className="ff-round-instruction">
                      <p>One final decision.</p>
                      <p>
                        Select the single quality you would keep if all others
                        were uncertain.
                      </p>
                    </div>
                  }
                  hint={`${hasText(answers.keep1) ? 1 : 0} of 1 selected`}
                >
                  <Choices
                    options={essentialTraits.filter((trait) =>
                      (answerList(answers.keep3) || []).includes(trait),
                    )}
                    value={answers.keep1}
                    onChange={(value) => setAnswer('keep1', value)}
                    cards
                  />
                </Question>
              )}
            </section>
          )}
          {step === 7 && (
            <section className="ff-strengths-frame ff-reciprocal-frame ff-draws-frame">
              <fieldset
                className={`ff-question ${showValidation ? 'has-error' : ''}`}
              >
                <legend className="ff-visually-hidden">
                  {questionPrompt('chooseMe')}
                </legend>
                <InstructionRow
                  count={`${(answerList(answers.chooseMe) || []).length} of 3 selected`}
                >
                  <p className="ff-reciprocal-instruction">
                    {questionPrompt('chooseMe')}
                  </p>
                </InstructionRow>
                <Choices
                  options={drawTraits}
                  label={questionPrompt('chooseMe')}
                  value={answers.chooseMe}
                  onChange={(value) => setAnswer('chooseMe', value)}
                  multi
                  max={3}
                  twoColumn
                />
              </fieldset>
            </section>
          )}
          {step === 8 && (
            <section className="ff-strengths-frame ff-review-wrap">
              <ReviewSummary answers={answers} onEdit={editReviewSection} />
            </section>
          )}

          <footer className="ff-footer ff-survey-footer">
            <div className="ff-footer-actions">
              {step < 8 && (
                <Button
                  className="ff-back-button"
                  variant="outline"
                  size="lg"
                  onClick={goBack}
                >
                  {(step === 1 &&
                    !aboutOverview &&
                    currentSectionQuestion === 1) ||
                  (step === 3 &&
                    !considerationIntro &&
                    !considerationOverview &&
                    !datingFollowUp &&
                    currentSectionQuestion === 1)
                    ? 'Back to sections'
                    : 'Back'}
                </Button>
              )}
              {step < 8 &&
              (canContinue ||
                (step === 1 && !aboutOverview && substep === 0)) ? (
                <Button
                  className="ff-continue-button"
                  size="lg"
                  onClick={continueForward}
                >
                  Continue
                </Button>
              ) : step === 8 ? (
                <Button size="lg" onClick={completeSurvey}>
                  Complete survey
                </Button>
              ) : null}
              {saveStatus === 'failed' && hasResponses && (
                <Button
                  className="ff-recovery-download"
                  variant="outline"
                  onClick={downloadPdf}
                >
                  <FileDown aria-hidden="true" /> Download current responses as
                  PDF
                </Button>
              )}
              {editingFromReview && step < 8 && (
                <Button
                  className="ff-return-review-button"
                  variant="outline"
                  size="lg"
                  onClick={returnToReview}
                >
                  Return to review
                </Button>
              )}
            </div>
            <div className="ff-footer-meta">
              <output
                className="ff-save-note"
                data-state={saveStatus}
                aria-live="polite"
              >
                {saveStatus === 'saved' && <Check aria-hidden="true" />}
                {saveStatus === 'loading' && 'Loading responses'}
                {saveStatus === 'ready' && 'No answers saved yet'}
                {saveStatus === 'saved' && 'Saved on this device'}
                {saveStatus === 'load-failed' &&
                  'Saved responses could not be read in this browser'}
                {saveStatus === 'failed' &&
                  'Answers could not be saved in this browser. Download your current responses before leaving.'}
                {saveStatus === 'clear-failed' &&
                  'Saved answers could not be cleared in this browser'}
              </output>
              {hasResponses && (
                <button
                  className="ff-clear-link ff-clear-in-progress"
                  type="button"
                  onClick={clearResponses}
                >
                  <Trash2 aria-hidden="true" /> Clear saved responses
                </button>
              )}
            </div>
            {showValidation && !canContinue && step > 0 && (
              <p className="ff-validation">
                {(step === 1 && aboutOverview) ||
                (step === 3 && considerationOverview)
                  ? `Complete each ${currentModule?.title} section before continuing. Choose a section marked Needs attention.`
                  : 'Complete this question before continuing. We moved focus to the response that needs attention.'}
              </p>
            )}
          </footer>
        </div>
      </section>
    </main>
  );
}
