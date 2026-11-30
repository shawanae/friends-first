'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  answerList,
  answerText,
  isAnswers,
  type Answers,
  type AnswerValue,
} from '@/lib/friends-first-answers';
import {
  aboutScreenComplete,
  aboutScreenDefinitions,
  ageFlexibilityComplete,
  considerationScreenComplete,
  considerationScreenDefinitions,
  firstIncompleteLocation,
  flexibilityDetails,
  hasList,
  hasText,
  locationForModuleStep,
  moduleComplete,
  nextSurveyLocation,
  previousSurveyLocation,
  previewLocation,
  strengthScreenComplete,
  surveyLocationView,
} from '@/lib/friends-first-flow';
import type { SurveyLocation } from '@/lib/friends-first-navigation';
import {
  blankAnswers,
  migrateSavedAnswers,
  removeSavedResponseVersions,
  STORAGE_KEY,
} from '@/lib/friends-first-storage';
import { reviewSurveyModules } from '@/lib/friends-first-survey';

const datingPoolKeys = new Set([
  'minAge',
  'maxAge',
  'dateChildren',
  'partnerChildren',
  'heightPreference',
  'minHeightFeet',
  'minHeightInches',
  'maxHeightFeet',
  'maxHeightInches',
  'dateRace',
  'dateReligion',
  'datePolitics',
  'dateEducation',
  'dateAlcohol',
  'dateNicotine',
  'dateCannabis',
  'dateExercise',
  'datePets',
]);

const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

const focusCurrentQuestion = () =>
  requestAnimationFrame(() => {
    const question = document.querySelector('.ff-active-screen .ff-question');
    question?.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const control = question?.querySelector<HTMLElement>(
      'input, button, [tabindex="0"]',
    );

    control?.focus({ preventScroll: true });
  });

export function useFriendsFirstSurvey() {
  const [location, setLocation] = useState<SurveyLocation>({ kind: 'home' });
  const [answers, setAnswers] = useState<Answers>(blankAnswers);
  const [loaded, setLoaded] = useState(false);

  const [saveStatus, setSaveStatus] = useState<
    'loading' | 'ready' | 'saved' | 'load-failed' | 'failed' | 'clear-failed'
  >('loading');

  const [hasResponses, setHasResponses] = useState(false);

  const [showValidation, setShowValidation] = useState(false);
  const [editingFromReview, setEditingFromReview] = useState(false);
  const [showPreviewNavigation, setShowPreviewNavigation] = useState(false);
  const continueForwardRef = useRef<() => void>(() => {});
  const autoAdvanceTimer = useRef<number | undefined>(undefined);

  const view = surveyLocationView(location);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;

      try {
        removeSavedResponseVersions();
        const saved = localStorage.getItem(STORAGE_KEY);
        setSaveStatus('ready');

        if (saved) {
          const parsed = JSON.parse(saved);

          if (isAnswers(parsed)) {
            setHasResponses(true);
            setSaveStatus('saved');
            setAnswers({
              ...blankAnswers,
              ...migrateSavedAnswers(parsed),
            });
          }
        }
      } catch {
        setSaveStatus('load-failed');
      }

      setLoaded(true);
      setShowPreviewNavigation(
        window.location.hostname === 'localhost' ||
          window.location.hostname === '127.0.0.1',
      );
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded || !hasResponses) return;

    let active = true;

    queueMicrotask(() => {
      if (!active) return;

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
        setSaveStatus('saved');
      } catch {
        setSaveStatus('failed');
      }
    });

    return () => {
      active = false;
    };
  }, [answers, hasResponses, loaded]);

  useEffect(() => () => window.clearTimeout(autoAdvanceTimer.current), []);

  const setAnswer = (key: string, value: AnswerValue) => {
    setHasResponses(true);
    setShowValidation(false);
    setAnswers((previous) => {
      const next = { ...previous, [key]: value };

      const clear = (...keys: string[]) =>
        keys.forEach((item) => delete next[item]);

      if (key === 'gender' && value !== 'Prefer to Self-describe')
        clear('genderOther');

      if (key === 'religion' && value !== 'Other') clear('religionOther');

      if (key === 'nicotine' && value === 'No') clear('nicotineTypes');

      if (key === 'cannabis' && value === 'No') clear('cannabisTypes');

      if (key === 'pets' && value === 'No') clear('petTypes', 'petOther');

      if (key === 'petTypes' && !answerList(value).includes('Other'))
        clear('petOther');

      if (key === 'dateGender' && !answerList(value).includes('Other'))
        clear('dateGenderOther');

      if (key === 'datePolitics' && !answerList(value).includes('Other'))
        clear('datePoliticsOther');

      if (key === 'heightPreference' && value === 'No') {
        next.heightNoPreference = 'No preference';
        clear(
          'minHeightFeet',
          'minHeightInches',
          'maxHeightFeet',
          'maxHeightInches',
        );
      }

      if (key === 'heightPreference' && value === 'Yes')
        clear('heightNoPreference');

      if (datingPoolKeys.has(key))
        clear('flexFirm', 'flexStrong', 'flexMinAge', 'flexMaxAge');

      if (key === 'flexFirm') {
        if (answerList(value).includes('Age'))
          clear('flexMinAge', 'flexMaxAge');

        const firm = answerList(value).filter(
          (item) => item !== 'None of these',
        );

        const strong = answerList(next.flexStrong).filter(
          (item) => item === 'None of these' || !firm.includes(item),
        );

        if (strong.length > 0) next.flexStrong = strong;
        else clear('flexStrong');
      }

      if (key === 'keep5') {
        const keep3 = answerList(next.keep3).filter((item) =>
          answerList(value).includes(item),
        );

        next.keep3 = keep3;

        if (!keep3.includes(answerText(next.keep1))) clear('keep1');
      }

      if (
        key === 'keep3' &&
        !answerList(value).includes(answerText(next.keep1))
      )
        clear('keep1');

      return next;
    });
  };

  const canContinue = useMemo(() => {
    const {
      step,
      substep,
      aboutOverview,
      considerationIntro,
      considerationOverview,
      allocationIntro,
      tradeoffsIntro,
    } = view;

    if (step === 0) return true;

    if (step === 1)
      return aboutOverview
        ? moduleComplete(1, answers)
        : aboutScreenComplete(substep, answers);

    if (step === 2) return strengthScreenComplete(substep, answers);

    if (step === 3) {
      if (considerationIntro) return true;

      return considerationOverview
        ? moduleComplete(3, answers)
        : considerationScreenComplete(substep, answers);
    }

    if (step === 4) {
      const constrained = flexibilityDetails(answers).filter(
        (item) => !item.isUnrestricted,
      );

      if (substep === 1)
        return constrained.length === 0 || hasList(answers.flexFirm);

      if (substep === 2)
        return (
          (constrained.length === 0 || hasList(answers.flexStrong)) &&
          ageFlexibilityComplete(answers)
        );

      return true;
    }

    if (step === 5) return allocationIntro || moduleComplete(5, answers);

    if (step === 6) {
      if (substep === 0)
        return (
          hasList(answers.keep5, 5) && answerList(answers.keep5).length === 5
        );

      if (substep === 1)
        return (
          hasList(answers.keep3, 3) && answerList(answers.keep3).length === 3
        );

      return (
        hasText(answers.keep1) &&
        answerList(answers.keep3).includes(answerText(answers.keep1))
      );
    }

    if (step === 7)
      return tradeoffsIntro || hasText(answers[`scenario${substep}`]);

    if (step === 8) return moduleComplete(step, answers);

    return true;
  }, [answers, view]);

  const navigateTo = (destination: SurveyLocation) => {
    window.clearTimeout(autoAdvanceTimer.current);
    autoAdvanceTimer.current = undefined;
    setShowValidation(false);
    setLocation(destination);
    scrollToTop();
  };

  const continueForward = () => {
    window.clearTimeout(autoAdvanceTimer.current);
    autoAdvanceTimer.current = undefined;

    if (!canContinue) {
      setShowValidation(true);

      if (
        !(view.step === 1 && view.aboutOverview) &&
        !(view.step === 3 && view.considerationOverview)
      )
        focusCurrentQuestion();

      return;
    }

    navigateTo(nextSurveyLocation(location));
  };

  useEffect(() => {
    continueForwardRef.current = continueForward;
  });

  const handleSingleChoiceSelection = (value: string) => {
    window.clearTimeout(autoAdvanceTimer.current);
    autoAdvanceTimer.current = undefined;

    const screenDefinition =
      view.step === 1
        ? aboutScreenDefinitions[view.substep]
        : view.step === 3
          ? considerationScreenDefinitions[view.substep]
          : undefined;

    if (screenDefinition?.revealsFollowUp?.(value)) return;

    autoAdvanceTimer.current = window.setTimeout(
      () => continueForwardRef.current(),
      250,
    );
  };

  const handleTradeoffSelection = (value: string) => {
    setAnswer(`scenario${view.substep}`, value);
  };

  const goBack = () => navigateTo(previousSurveyLocation(location));

  const editReviewSection = (sectionIndex: number) => {
    const destination = reviewSurveyModules[sectionIndex];

    if (!destination) return;
    setEditingFromReview(true);
    navigateTo(
      locationForModuleStep(destination.step, destination.editSubstep ?? 0),
    );
  };

  const returnToReview = () => {
    setEditingFromReview(false);
    navigateTo({ kind: 'review' });
  };

  const completeSurvey = () => {
    const incompleteLocation = firstIncompleteLocation(answers);

    if (incompleteLocation) {
      navigateTo(incompleteLocation);
      setShowValidation(true);
      focusCurrentQuestion();

      return;
    }

    navigateTo({ kind: 'complete' });
  };

  const clearResponses = () => {
    if (
      !window.confirm(
        'Clear every saved response from this device? This cannot be undone.',
      )
    )
      return;

    try {
      removeSavedResponseVersions(true);
    } catch {
      setSaveStatus('clear-failed');

      return;
    }

    setHasResponses(false);
    setAnswers(blankAnswers);
    setSaveStatus('ready');

    setEditingFromReview(false);
    navigateTo({ kind: 'home' });
  };

  const jumpToPreviewTarget = (target: string) => {
    const destination = previewLocation(target);

    if (!destination) return;
    setEditingFromReview(false);
    navigateTo(destination);
  };

  return {
    ...view,
    answers,
    canContinue,
    clearResponses,
    completeSurvey,
    continueForward,
    editingFromReview,
    editReviewSection,
    goBack,
    handleSingleChoiceSelection,
    handleTradeoffSelection,
    hasResponses,
    jumpToPreviewTarget,
    loaded,
    navigateTo,
    returnToReview,
    saveStatus,
    setAnswer,
    showPreviewNavigation,
    showValidation,
  };
}
