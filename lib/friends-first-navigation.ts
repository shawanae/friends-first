import { feedbackComplete } from '@/lib/friends-first-feedback';
import {
  speedPilot,
  speedStages,
  speedStageComplete,
  speedTrialComplete,
  type SpeedStage,
} from '@/lib/friends-first-speed-dating';
import type { Answers } from '@/lib/friends-first-answers';
import {
  boundaryRelevant,
  boundaryComplete,
} from '@/lib/friends-first-boundaries';

export type SurveyScreenDefinition = {
  id: string;
  section: string;
  isComplete: (answers: Answers) => boolean;
  revealsFollowUp?: (value: string) => boolean;
};

export type SurveyLocation =
  | { kind: 'home' }
  | { kind: 'privacy' }
  | { kind: 'about-overview' }
  | { kind: 'about-question'; screenId: string }
  | {
      kind: 'self';
      screen: 'intro' | 'comparisons' | 'defining';
      question?: number;
    }
  | { kind: 'dating-intro' }
  | { kind: 'dating-overview' }
  | { kind: 'dating-question'; screenId: string }
  | { kind: 'dating-follow-up'; screenId: string }
  | { kind: 'allocation'; screen: 'intro' | 'points' }
  | { kind: 'essentials'; screen: 'keep5' | 'keep3' | 'keep1' }
  | { kind: 'tradeoffs-intro' }
  | { kind: 'tradeoff'; challenge: number; stage?: SpeedStage }
  | { kind: 'appeal' }
  | { kind: 'review' }
  | { kind: 'alignment' }
  | { kind: 'complete' }
  | { kind: 'feedback' };

type NavigationDependencies = {
  aboutScreenDefinitions: SurveyScreenDefinition[];
  considerationScreenDefinitions: SurveyScreenDefinition[];
  scenariosLength: number;
  strengthQuestionCount: number;
  surveyModuleSteps: readonly number[];
  moduleComplete: (module: number, answers: Answers) => boolean;
  strengthScreenComplete: (
    index: number,
    answers: Answers,
    question?: number,
  ) => boolean;
  hasList: (value: Answers[string] | undefined, count?: number) => boolean;
  hasText: (value: Answers[string] | undefined) => boolean;
};

const selfScreens = ['intro', 'comparisons', 'defining'] as const;
const essentialScreens = ['keep5', 'keep3', 'keep1'] as const;

export function createSurveyNavigation({
  aboutScreenDefinitions,
  considerationScreenDefinitions,
  scenariosLength,
  strengthQuestionCount,
  surveyModuleSteps,
  moduleComplete,
  strengthScreenComplete,
  hasList,
}: NavigationDependencies) {
  const screenIndex = (
    definitions: SurveyScreenDefinition[],
    screenId: string,
  ) => definitions.findIndex(({ id }) => id === screenId);

  const questionLocation = (
    kind: 'about-question' | 'dating-question',
    definitions: SurveyScreenDefinition[],
    index: number,
  ): SurveyLocation => {
    const screenId = definitions[index]?.id ?? definitions[0].id;

    return { kind, screenId };
  };

  const nextQuestionOrOverview = (
    location: Extract<
      SurveyLocation,
      { kind: 'about-question' | 'dating-question' }
    >,
    definitions: SurveyScreenDefinition[],
    overview: SurveyLocation,
  ) => {
    const currentIndex = screenIndex(definitions, location.screenId);

    if (currentIndex < 0) return overview;

    const nextIndex = definitions.findIndex(
      (screen, index) =>
        index > currentIndex &&
        screen.section === definitions[currentIndex].section,
    );

    if (nextIndex < 0) return overview;

    return questionLocation(location.kind, definitions, nextIndex);
  };

  const previousQuestionOrOverview = (
    location: Extract<
      SurveyLocation,
      { kind: 'about-question' | 'dating-question' }
    >,
    definitions: SurveyScreenDefinition[],
    overview: SurveyLocation,
  ) => {
    const currentIndex = screenIndex(definitions, location.screenId);

    if (currentIndex < 0) return overview;

    const previousIndex = definitions.findLastIndex(
      (screen, index) =>
        index < currentIndex &&
        screen.section === definitions[currentIndex].section,
    );

    if (previousIndex < 0) return overview;

    return questionLocation(location.kind, definitions, previousIndex);
  };

  const nextSurveyLocation = (
    location: SurveyLocation,
    answers: Answers = {},
  ): SurveyLocation => {
    switch (location.kind) {
      case 'home':
        return { kind: 'privacy' };
      case 'privacy':
        return { kind: 'about-overview' };
      case 'about-overview':
        return { kind: 'self', screen: 'intro' };
      case 'about-question':
        return nextQuestionOrOverview(location, aboutScreenDefinitions, {
          kind: 'about-overview',
        });
      case 'self': {
        if (
          location.screen === 'comparisons' &&
          (location.question ?? 0) < strengthQuestionCount - 1
        )
          return {
            kind: 'self',
            screen: 'comparisons',
            question: (location.question ?? 0) + 1,
          };

        const index = selfScreens.indexOf(location.screen);

        return index < selfScreens.length - 1
          ? { kind: 'self', screen: selfScreens[index + 1] }
          : { kind: 'dating-intro' };
      }

      case 'dating-intro':
        return { kind: 'dating-overview' };
      case 'dating-overview':
        return { kind: 'allocation', screen: 'intro' };
      case 'dating-question':
        if (boundaryRelevant(location.screenId, answers))
          return { kind: 'dating-follow-up', screenId: location.screenId };

        return nextQuestionOrOverview(
          location,
          considerationScreenDefinitions,
          { kind: 'dating-overview' },
        );
      case 'dating-follow-up':
        return nextQuestionOrOverview(
          { kind: 'dating-question', screenId: location.screenId },
          considerationScreenDefinitions,
          { kind: 'dating-overview' },
        );

      case 'allocation':
        return location.screen === 'intro'
          ? { kind: 'allocation', screen: 'points' }
          : { kind: 'essentials', screen: 'keep5' };
      case 'essentials': {
        const index = essentialScreens.indexOf(location.screen);

        return index < essentialScreens.length - 1
          ? { kind: 'essentials', screen: essentialScreens[index + 1] }
          : { kind: 'tradeoffs-intro' };
      }

      case 'tradeoffs-intro':
        return { kind: 'tradeoff', challenge: 0 };
      case 'tradeoff': {
        if (location.stage === 'reflection') return { kind: 'appeal' };
        const stages = speedStages(answers, location.challenge);
        const pos = stages.indexOf(location.stage ?? 'consider');

        if (pos < stages.length - 1)
          return { ...location, stage: stages[pos + 1] };

        return location.challenge < scenariosLength - 1
          ? { kind: 'tradeoff', challenge: location.challenge + 1 }
          : { kind: 'appeal' };
      }

      case 'appeal':
        return { kind: 'review' };
      case 'feedback':
        return feedbackComplete(answers) ? { kind: 'alignment' } : location;
      case 'review':
      case 'complete':
      case 'alignment':
        return location;
    }
  };

  const previousSurveyLocation = (
    location: SurveyLocation,
    answers: Answers = {},
  ): SurveyLocation => {
    switch (location.kind) {
      case 'home':
        return location;
      case 'privacy':
        return { kind: 'home' };
      case 'about-overview':
        return { kind: 'privacy' };
      case 'about-question':
        return previousQuestionOrOverview(location, aboutScreenDefinitions, {
          kind: 'about-overview',
        });
      case 'self': {
        if (location.screen === 'defining')
          return {
            kind: 'self',
            screen: 'comparisons',
            question: strengthQuestionCount - 1,
          };

        if (location.screen === 'comparisons' && (location.question ?? 0) > 0)
          return {
            kind: 'self',
            screen: 'comparisons',
            question: (location.question ?? 0) - 1,
          };

        const index = selfScreens.indexOf(location.screen);

        return index > 0
          ? { kind: 'self', screen: selfScreens[index - 1] }
          : { kind: 'about-overview' };
      }

      case 'dating-intro':
        return { kind: 'self', screen: 'defining' };
      case 'dating-overview':
        return { kind: 'dating-intro' };
      case 'dating-question': {
        const previous = previousQuestionOrOverview(
          location,
          considerationScreenDefinitions,
          { kind: 'dating-overview' },
        );

        return previous.kind === 'dating-question' &&
          boundaryRelevant(previous.screenId, answers)
          ? { kind: 'dating-follow-up', screenId: previous.screenId }
          : previous;
      }

      case 'dating-follow-up':
        return { kind: 'dating-question', screenId: location.screenId };

      case 'allocation':
        return location.screen === 'points'
          ? { kind: 'allocation', screen: 'intro' }
          : { kind: 'dating-overview' };
      case 'essentials': {
        const index = essentialScreens.indexOf(location.screen);

        return index > 0
          ? { kind: 'essentials', screen: essentialScreens[index - 1] }
          : { kind: 'allocation', screen: 'points' };
      }

      case 'tradeoffs-intro':
        return { kind: 'essentials', screen: 'keep1' };
      case 'tradeoff': {
        const stages = speedStages(answers, location.challenge);

        if (location.stage === 'reflection')
          return { ...location, stage: stages[stages.length - 1] };
        const pos = stages.indexOf(location.stage ?? 'consider');

        if (pos > 0) return { ...location, stage: stages[pos - 1] };

        if (location.challenge > 0) {
          const previous = location.challenge - 1;
          const previousStages = speedStages(answers, previous);

          return {
            kind: 'tradeoff',
            challenge: previous,
            stage: previousStages[previousStages.length - 1],
          };
        }

        return { kind: 'tradeoffs-intro' };
      }

      case 'appeal':
        return {
          kind: 'tradeoff',
          challenge: scenariosLength - 1,
          stage: speedStages(answers, scenariosLength - 1).at(-1),
        };
      case 'review':
        return { kind: 'appeal' };
      case 'feedback':
        return { kind: 'review' };
      case 'complete':
        return { kind: 'feedback' };
      case 'alignment':
        return { kind: 'feedback' };
    }
  };

  const surveyLocationView = (location: SurveyLocation) => {
    const base = {
      showHome: false,
      step: 0,
      substep: 0,
      aboutOverview: false,
      considerationIntro: false,
      considerationOverview: false,
      datingFollowUp: false,
      allocationIntro: false,
      tradeoffsIntro: false,
      completed: false,
      alignment: false,
      feedback: false,
      selfQuestion: 0,
      // SAFETY: The initial stage is one of the declared SpeedStage literals.
      speedStage: 'consider' as SpeedStage,
    };

    switch (location.kind) {
      case 'home':
        return { ...base, showHome: true };
      case 'privacy':
        return base;
      case 'about-overview':
        return { ...base, step: 1, aboutOverview: true };
      case 'about-question':
        return {
          ...base,
          step: 1,
          substep: Math.max(
            0,
            screenIndex(aboutScreenDefinitions, location.screenId),
          ),
        };
      case 'self':
        return {
          ...base,
          step: 2,
          substep: selfScreens.indexOf(location.screen),
          selfQuestion: Math.min(
            strengthQuestionCount - 1,
            Math.max(0, location.question ?? 0),
          ),
        };
      case 'dating-intro':
        return { ...base, step: 3, considerationIntro: true };
      case 'dating-overview':
        return { ...base, step: 3, considerationOverview: true };
      case 'dating-question':
        return {
          ...base,
          step: 3,
          substep: Math.max(
            0,
            screenIndex(considerationScreenDefinitions, location.screenId),
          ),
        };
      case 'dating-follow-up':
        return {
          ...base,
          step: 3,
          datingFollowUp: true,
          substep: Math.max(
            0,
            screenIndex(considerationScreenDefinitions, location.screenId),
          ),
        };
      case 'allocation':
        return {
          ...base,
          step: 4,
          allocationIntro: location.screen === 'intro',
        };
      case 'essentials':
        return {
          ...base,
          step: 5,
          substep: essentialScreens.indexOf(location.screen),
        };
      case 'tradeoffs-intro':
        return { ...base, step: 6, tradeoffsIntro: true };
      case 'tradeoff':
        return {
          ...base,
          step: 6,
          substep: location.challenge,
          speedStage: location.stage ?? 'consider',
        };
      case 'appeal':
        return { ...base, step: 7 };
      case 'review':
        return { ...base, step: 8 };
      case 'feedback':
        return { ...base, step: 8, feedback: true };
      case 'complete':
        return { ...base, step: 8, completed: true };
      case 'alignment':
        return { ...base, step: 8, alignment: true };
    }
  };

  const locationForModuleStep = (step: number, substep = 0): SurveyLocation => {
    switch (step) {
      case 1:
        return questionLocation(
          'about-question',
          aboutScreenDefinitions,
          substep,
        );
      case 2:
        return {
          kind: 'self',
          screen: selfScreens[Math.min(2, Math.max(0, substep))],
        };
      case 3:
        return questionLocation(
          'dating-question',
          considerationScreenDefinitions,
          substep,
        );
      case 4:
        return { kind: 'allocation', screen: 'points' };
      case 5:
        return {
          kind: 'essentials',
          screen: essentialScreens[Math.min(2, Math.max(0, substep))],
        };
      case 6:
        return {
          kind: 'tradeoff',
          challenge: Math.min(scenariosLength - 1, Math.max(0, substep)),
        };
      case 7:
        return { kind: 'appeal' };
      case 8:
        return { kind: 'review' };
      default:
        return { kind: 'privacy' };
    }
  };

  const firstIncompleteLocation = (
    answers: Answers,
  ): SurveyLocation | undefined => {
    const incompleteModule = surveyModuleSteps.find(
      (module) => !moduleComplete(module, answers),
    );

    if (!incompleteModule) return undefined;

    if (incompleteModule === 1) {
      const index = aboutScreenDefinitions.findIndex(
        (screen) => !screen.isComplete(answers),
      );

      return questionLocation('about-question', aboutScreenDefinitions, index);
    }

    if (incompleteModule === 2) {
      const question = Array.from(
        { length: strengthQuestionCount },
        (_, index) => index,
      ).find((index) => !strengthScreenComplete(1, answers, index));

      return {
        kind: 'self',
        screen: question === undefined ? 'defining' : 'comparisons',
        question,
      };
    }

    if (incompleteModule === 3) {
      const index = considerationScreenDefinitions.findIndex(
        (screen) =>
          !screen.isComplete(answers) || !boundaryComplete(screen.id, answers),
      );

      const screen = considerationScreenDefinitions[index];

      if (screen?.isComplete(answers) && !boundaryComplete(screen.id, answers))
        return { kind: 'dating-follow-up', screenId: screen.id };

      return questionLocation(
        'dating-question',
        considerationScreenDefinitions,
        index,
      );
    }

    if (incompleteModule === 4) return { kind: 'allocation', screen: 'points' };

    if (incompleteModule === 5)
      return {
        kind: 'essentials',
        screen: !hasList(answers.keep5, 5)
          ? 'keep5'
          : !hasList(answers.keep3, 3)
            ? 'keep3'
            : 'keep1',
      };

    if (incompleteModule === 6) {
      const pilot = speedPilot(answers);

      const challenge = pilot.comparisons.findIndex(
        (_, i) => !speedTrialComplete(answers, i, pilot),
      );

      const index = Math.max(0, challenge);

      return {
        kind: 'tradeoff',
        challenge: index,
        stage:
          speedStages(answers, index, pilot).find(
            (stage) => !speedStageComplete(answers, index, stage, pilot),
          ) ?? 'consider',
      };
    }

    return { kind: 'appeal' };
  };

  const sectionPreviewLocation = (
    kind: 'about-question' | 'dating-question',
    definitions: SurveyScreenDefinition[],
    sectionSlug: string,
  ): SurveyLocation => {
    const index = definitions.findIndex(
      ({ section }) =>
        section.toLowerCase().replaceAll(' & ', '-') === sectionSlug,
    );

    return questionLocation(kind, definitions, Math.max(0, index));
  };

  const previewLocation = (target: string): SurveyLocation | undefined => {
    if (target === 'feedback') return { kind: 'feedback' };

    if (target === 'alignment') return { kind: 'alignment' };

    if (target === 'complete') return { kind: 'complete' };

    if (target === 'home') return { kind: 'home' };

    if (target === 'privacy') return { kind: 'privacy' };

    if (target === 'about-overview') return { kind: 'about-overview' };

    if (target.startsWith('about-'))
      return sectionPreviewLocation(
        'about-question',
        aboutScreenDefinitions,
        target.replace('about-', ''),
      );

    if (target === 'self-intro') return { kind: 'self', screen: 'intro' };

    if (target === 'strengths-section-1')
      return { kind: 'self', screen: 'comparisons' };

    if (target === 'strengths-section-2')
      return { kind: 'self', screen: 'defining' };

    if (target === 'pool-intro') return { kind: 'dating-intro' };

    if (target === 'pool-overview') return { kind: 'dating-overview' };

    if (target.startsWith('pool-'))
      return sectionPreviewLocation(
        'dating-question',
        considerationScreenDefinitions,
        target.replace('pool-', ''),
      );

    if (target === 'allocation-intro')
      return { kind: 'allocation', screen: 'intro' };

    if (target === 'speed-reflection') return { kind: 'alignment' };

    if (target === 'tradeoffs-intro') return { kind: 'tradeoffs-intro' };

    if (target.startsWith('challenge-'))
      return locationForModuleStep(6, Number(target.replace('challenge-', '')));

    if (target.startsWith('essentials-'))
      return locationForModuleStep(
        5,
        Number(target.replace('essentials-', '')),
      );

    if (target.startsWith('module-'))
      return locationForModuleStep(Number(target.replace('module-', '')));

    return undefined;
  };

  return {
    firstIncompleteLocation,
    locationForModuleStep,
    nextSurveyLocation,
    previousSurveyLocation,
    previewLocation,
    questionLocation,
    surveyLocationView,
  };
}
