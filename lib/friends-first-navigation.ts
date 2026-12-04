import type { Answers } from '@/lib/friends-first-answers';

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
  | { kind: 'flexibility'; screen: 'intro' | 'firm' | 'strong' | 'summary' }
  | { kind: 'allocation'; screen: 'intro' | 'points' }
  | { kind: 'essentials'; screen: 'keep5' | 'keep3' | 'keep1' }
  | { kind: 'tradeoffs-intro' }
  | { kind: 'tradeoff'; challenge: number }
  | { kind: 'appeal' }
  | { kind: 'review' }
  | { kind: 'alignment' }
  | { kind: 'complete' };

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
const flexibilityScreens = ['intro', 'firm', 'strong', 'summary'] as const;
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
  hasText,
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

  const nextSurveyLocation = (location: SurveyLocation): SurveyLocation => {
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
        return { kind: 'flexibility', screen: 'intro' };
      case 'dating-question':
        return nextQuestionOrOverview(
          location,
          considerationScreenDefinitions,
          { kind: 'dating-overview' },
        );
      case 'flexibility': {
        const index = flexibilityScreens.indexOf(location.screen);

        return index < flexibilityScreens.length - 1
          ? { kind: 'flexibility', screen: flexibilityScreens[index + 1] }
          : { kind: 'allocation', screen: 'intro' };
      }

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
      case 'tradeoff':
        return location.challenge < scenariosLength - 1
          ? { kind: 'tradeoff', challenge: location.challenge + 1 }
          : { kind: 'appeal' };
      case 'appeal':
        return { kind: 'review' };
      case 'review':
      case 'complete':
      case 'alignment':
        return location;
    }
  };

  const previousSurveyLocation = (location: SurveyLocation): SurveyLocation => {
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
      case 'dating-question':
        return previousQuestionOrOverview(
          location,
          considerationScreenDefinitions,
          { kind: 'dating-overview' },
        );
      case 'flexibility': {
        const index = flexibilityScreens.indexOf(location.screen);

        return index > 0
          ? { kind: 'flexibility', screen: flexibilityScreens[index - 1] }
          : { kind: 'dating-overview' };
      }

      case 'allocation':
        return location.screen === 'points'
          ? { kind: 'allocation', screen: 'intro' }
          : { kind: 'flexibility', screen: 'summary' };
      case 'essentials': {
        const index = essentialScreens.indexOf(location.screen);

        return index > 0
          ? { kind: 'essentials', screen: essentialScreens[index - 1] }
          : { kind: 'allocation', screen: 'points' };
      }

      case 'tradeoffs-intro':
        return { kind: 'essentials', screen: 'keep1' };
      case 'tradeoff':
        return location.challenge > 0
          ? { kind: 'tradeoff', challenge: location.challenge - 1 }
          : { kind: 'tradeoffs-intro' };
      case 'appeal':
        return { kind: 'tradeoff', challenge: scenariosLength - 1 };
      case 'review':
        return { kind: 'appeal' };
      case 'complete':
        return { kind: 'review' };
      case 'alignment':
        return { kind: 'complete' };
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
      allocationIntro: false,
      tradeoffsIntro: false,
      completed: false,
      alignment: false,
      selfQuestion: 0,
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
      case 'flexibility':
        return {
          ...base,
          step: 4,
          substep: flexibilityScreens.indexOf(location.screen),
        };
      case 'allocation':
        return {
          ...base,
          step: 5,
          allocationIntro: location.screen === 'intro',
        };
      case 'essentials':
        return {
          ...base,
          step: 6,
          substep: essentialScreens.indexOf(location.screen),
        };
      case 'tradeoffs-intro':
        return { ...base, step: 7, tradeoffsIntro: true };
      case 'tradeoff':
        return { ...base, step: 7, substep: location.challenge };
      case 'appeal':
        return { ...base, step: 8 };
      case 'review':
        return { ...base, step: 9 };
      case 'complete':
        return { ...base, step: 9, completed: true };
      case 'alignment':
        return { ...base, step: 9, alignment: true };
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
        return {
          kind: 'flexibility',
          screen: flexibilityScreens[Math.min(3, Math.max(0, substep))],
        };
      case 5:
        return { kind: 'allocation', screen: 'points' };
      case 6:
        return {
          kind: 'essentials',
          screen: essentialScreens[Math.min(2, Math.max(0, substep))],
        };
      case 7:
        return {
          kind: 'tradeoff',
          challenge: Math.min(scenariosLength - 1, Math.max(0, substep)),
        };
      case 8:
        return { kind: 'appeal' };
      case 9:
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
        (screen) => !screen.isComplete(answers),
      );

      return questionLocation(
        'dating-question',
        considerationScreenDefinitions,
        index,
      );
    }

    if (incompleteModule === 4)
      return {
        kind: 'flexibility',
        screen: hasList(answers.flexFirm) ? 'strong' : 'firm',
      };

    if (incompleteModule === 5) return { kind: 'allocation', screen: 'points' };

    if (incompleteModule === 6)
      return {
        kind: 'essentials',
        screen: !hasList(answers.keep5, 5)
          ? 'keep5'
          : !hasList(answers.keep3, 3)
            ? 'keep3'
            : 'keep1',
      };

    if (incompleteModule === 7) {
      let challenge = 0;

      while (
        challenge < scenariosLength &&
        hasText(answers[`scenario${challenge}`])
      )
        challenge += 1;

      return {
        kind: 'tradeoff',
        challenge: Math.min(challenge, scenariosLength - 1),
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

    if (target === 'tradeoffs-intro') return { kind: 'tradeoffs-intro' };

    if (target.startsWith('challenge-'))
      return locationForModuleStep(7, Number(target.replace('challenge-', '')));

    if (target.startsWith('essentials-'))
      return locationForModuleStep(
        6,
        Number(target.replace('essentials-', '')),
      );

    if (target.startsWith('flexibility-'))
      return locationForModuleStep(
        4,
        Number(target.replace('flexibility-', '')),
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
