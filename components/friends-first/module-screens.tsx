'use client';

import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Choices,
  HeightFields,
  NumberInput,
  Question,
  TradeoffScale,
} from '@/components/friends-first/survey-controls';
import {
  answerList,
  answerText,
  type Answers,
  type AnswerValue,
} from '@/lib/friends-first-answers';
import {
  ANY_POLITICAL_OUTLOOK,
  considerationPoliticalOptions,
  considerationRaceOptions,
  considerationReligionOptions,
  educationOptions,
  frequencyOptions,
  lifeValues,
  politicalOptions,
  raceOptions,
  religionOptions,
  selfQualities,
} from '@/lib/friends-first-options';
import {
  identityAnswerKey,
  identityDimensions,
  identityFrequencyPrompt,
  identityResponseOptions,
  questionDescription,
  questionPdfPrompt,
  questionPrompt,
  surveyModule,
} from '@/lib/friends-first-survey';

const validAge = (value: string) => {
  const age = Number(value);

  return Number.isInteger(age) && age >= 20 && age <= 100;
};

export function AboutYouScreen({
  index,
  answers,
  setAnswer,
}: {
  index: number;
  answers: Answers;
  setAnswer: (key: string, value: AnswerValue) => void;
}) {
  const age = answerText(answers.age) || '';
  const invalidAge = age !== '' && !validAge(age);

  const screens = [
    <Question key="age" title={questionPrompt('age')}>
      <NumberInput
        type="number"
        min="20"
        max="100"
        inputMode="numeric"
        value={age}
        aria-label="Age"
        aria-invalid={invalidAge}
        aria-describedby={invalidAge ? 'ff-age-error' : undefined}
        onChange={(event) => setAnswer('age', event.target.value)}
      />
      {invalidAge && (
        <p id="ff-age-error" className="ff-field-error" role="alert">
          {Number(age) < 20
            ? 'Enter an age from 20 to 100.'
            : Number(age) > 100
              ? 'Age must be 100 or younger.'
              : 'Enter your age as a whole number.'}
        </p>
      )}
    </Question>,
    <Question key="height" title={questionPrompt('height')}>
      <HeightFields prefix="height" answers={answers} setAnswer={setAnswer} />
    </Question>,
    <Question key="education" title={questionPrompt('education')}>
      <Choices
        options={educationOptions}
        value={answers.education}
        onChange={(value) => setAnswer('education', value)}
        singleColumn
      />
    </Question>,
    <div key="gender" className="ff-stack">
      <Question title={questionPrompt('gender')}>
        <Choices
          options={[
            'Woman',
            'Man',
            'Non-binary',
            'Prefer to Self-describe',
            'Prefer not to say',
          ]}
          value={answers.gender}
          onChange={(value) => setAnswer('gender', value)}
        />
      </Question>
      {answers.gender === 'Prefer to Self-describe' && (
        <div className="ff-follow-up">
          <Question title={questionPrompt('genderOther')}>
            <Input
              aria-label={questionPdfPrompt('genderOther')}
              value={answerText(answers.genderOther) || ''}
              onChange={(event) => setAnswer('genderOther', event.target.value)}
            />
          </Question>
        </div>
      )}
    </div>,
    <Question key="align" title={questionPrompt('genderAlign')}>
      <Choices
        options={['Yes', 'No', 'Prefer not to say']}
        value={answers.genderAlign}
        onChange={(value) => setAnswer('genderAlign', value)}
      />
    </Question>,
    <Question
      key="race"
      title={questionPrompt('race')}
      hint="Select all that apply."
    >
      <Choices
        options={raceOptions}
        value={answers.race}
        onChange={(value) => setAnswer('race', value)}
        multi
        singleColumn
      />
    </Question>,
    <div key="religion" className="ff-stack ff-religion-question">
      <Question title={questionPrompt('religion')}>
        <Choices
          options={religionOptions}
          value={answers.religion}
          onChange={(value) => setAnswer('religion', value)}
          twoColumn
        />
      </Question>
      {answers.religion === 'Other' && (
        <div className="ff-follow-up">
          <Question title={questionPrompt('religionOther')}>
            <Input
              aria-label={questionPdfPrompt('religionOther')}
              value={answerText(answers.religionOther) || ''}
              onChange={(event) =>
                setAnswer('religionOther', event.target.value)
              }
            />
          </Question>
        </div>
      )}
    </div>,
    <Question
      key="politics"
      title={questionPrompt('politics')}
      description={questionDescription('politics')}
    >
      <Choices
        options={politicalOptions}
        value={answers.politics}
        onChange={(value) => setAnswer('politics', value)}
        singleColumn
      />
    </Question>,
    <Question key="alcohol" title={questionPrompt('alcohol')}>
      <Choices
        options={[
          'Do not drink',
          'Occasionally drink',
          'Social drinker',
          'Frequent drinker',
        ]}
        value={answers.alcohol}
        onChange={(value) => setAnswer('alcohol', value)}
      />
    </Question>,
    <div key="nicotine" className="ff-stack">
      <Question title={questionPrompt('nicotine')}>
        <Choices
          options={frequencyOptions}
          value={answers.nicotine}
          onChange={(value) => setAnswer('nicotine', value)}
        />
      </Question>
      {answers.nicotine && answers.nicotine !== 'No' && (
        <div className="ff-follow-up">
          <Question
            title={questionPrompt('nicotineTypes')}
            hint="Select all that apply."
          >
            <Choices
              options={[
                'Cigarettes',
                'Cigars',
                'Vapes/E-cigarettes',
                'Hookah',
                'Other',
              ]}
              value={answers.nicotineTypes}
              onChange={(value) => setAnswer('nicotineTypes', value)}
              multi
              singleColumn
            />
          </Question>
        </div>
      )}
    </div>,
    <div key="cannabis" className="ff-stack">
      <Question title={questionPrompt('cannabis')}>
        <Choices
          options={frequencyOptions}
          value={answers.cannabis}
          onChange={(value) => setAnswer('cannabis', value)}
        />
      </Question>
      {answers.cannabis && answers.cannabis !== 'No' && (
        <div className="ff-follow-up">
          <Question
            title={questionPrompt('cannabisTypes')}
            hint="Select all that apply."
          >
            <Choices
              options={['Smoking', 'Vaping', 'Edibles', 'Other']}
              value={answers.cannabisTypes}
              onChange={(value) => setAnswer('cannabisTypes', value)}
              multi
            />
          </Question>
        </div>
      )}
    </div>,
    <Question key="exercise" title={questionPrompt('exercise')}>
      <Choices
        options={[
          'Rarely or never exercise',
          'Exercise 1–2 times per week',
          'Exercise 3–4 times per week',
          'Exercise 5+ times per week',
          'Competitive athlete',
        ]}
        value={answers.exercise}
        onChange={(value) => setAnswer('exercise', value)}
        singleColumn
      />
    </Question>,
    <Question
      key="life-values"
      title={questionPrompt('lifeValues')}
      description={questionDescription('lifeValues')}
      hint={`${(answerList(answers.lifeValues) || []).length} of 5 selected`}
    >
      <Choices
        options={lifeValues}
        value={answers.lifeValues}
        onChange={(value) => setAnswer('lifeValues', value)}
        multi
        max={5}
        twoColumn
      />
    </Question>,
    <Question key="children" title={questionPrompt('children')}>
      <Choices
        options={['Yes', 'No']}
        value={answers.children}
        onChange={(value) => setAnswer('children', value)}
      />
    </Question>,
    <Question key="future-children" title={questionPrompt('futureChildren')}>
      <Choices
        options={['Yes', 'No', 'Depends']}
        value={answers.futureChildren}
        onChange={(value) => setAnswer('futureChildren', value)}
      />
    </Question>,
    <div key="pets" className="ff-stack">
      <Question title={questionPrompt('pets')}>
        <Choices
          options={['Yes', 'No']}
          value={answers.pets}
          onChange={(value) => setAnswer('pets', value)}
        />
      </Question>
      {answers.pets === 'Yes' && (
        <div className="ff-follow-up">
          <Question
            title={questionPrompt('petTypes')}
            hint="Select all that apply."
          >
            <Choices
              options={[
                'Dog(s)',
                'Cat(s)',
                'Bird(s)',
                'Fish',
                'Reptile(s)',
                'Small mammals',
                'Other',
              ]}
              value={answers.petTypes}
              onChange={(value) => setAnswer('petTypes', value)}
              multi
              singleColumn
            />
          </Question>
          {(answerList(answers.petTypes) || []).includes('Other') && (
            <Question title={questionPrompt('petOther')}>
              <Input
                aria-label={questionPdfPrompt('petOther')}
                value={answerText(answers.petOther) || ''}
                onChange={(event) => setAnswer('petOther', event.target.value)}
              />
            </Question>
          )}
        </div>
      )}
    </div>,
  ];

  return screens[index];
}

export function ConsiderationScreen({
  index,
  answers,
  setAnswer,
}: {
  index: number;
  answers: Answers;
  setAnswer: (key: string, value: AnswerValue) => void;
}) {
  const minAge = answerText(answers.minAge) || '';
  const maxAge = answerText(answers.maxAge) || '';

  const invalidAgeRange =
    (minAge !== '' && !validAge(minAge)) ||
    (maxAge !== '' && !validAge(maxAge)) ||
    (minAge !== '' &&
      maxAge !== '' &&
      validAge(minAge) &&
      validAge(maxAge) &&
      Number(maxAge) < Number(minAge));

  const screens = [
    <Question
      key="age-range"
      title={questionPrompt('ageRange')}
      description="Enter ages from 20 to 100. The maximum must be at least the minimum."
      descriptionId="ff-age-range-guidance"
    >
      <div className="ff-inline-fields">
        <label htmlFor="consideration-min-age">
          <span>Minimum age</span>
          <NumberInput
            id="consideration-min-age"
            type="number"
            min="20"
            max="100"
            value={minAge}
            aria-invalid={invalidAgeRange}
            aria-describedby={
              invalidAgeRange
                ? 'ff-age-range-guidance ff-age-range-error'
                : 'ff-age-range-guidance'
            }
            onChange={(event) => setAnswer('minAge', event.target.value)}
          />
        </label>
        <label htmlFor="consideration-max-age">
          <span>Maximum age</span>
          <NumberInput
            id="consideration-max-age"
            type="number"
            min="20"
            max="100"
            value={maxAge}
            aria-invalid={invalidAgeRange}
            aria-describedby={
              invalidAgeRange
                ? 'ff-age-range-guidance ff-age-range-error'
                : 'ff-age-range-guidance'
            }
            onChange={(event) => setAnswer('maxAge', event.target.value)}
          />
        </label>
      </div>
      {invalidAgeRange && (
        <p id="ff-age-range-error" className="ff-field-error" role="alert">
          Enter ages from 20 to 100, with maximum at least minimum.
        </p>
      )}
    </Question>,
    <div key="height-range" className="ff-stack">
      <Question title={questionPrompt('heightPreference')}>
        <Choices
          options={['Yes', 'No']}
          value={answers.heightPreference}
          onChange={(value) => setAnswer('heightPreference', value)}
        />
      </Question>
      {answers.heightPreference === 'Yes' && (
        <div className="ff-follow-up">
          <Question title={questionPrompt('heightRange')}>
            <div className="ff-range-pair ff-height-range">
              <div>
                <strong>Minimum height</strong>
                <HeightFields
                  prefix="minHeight"
                  answers={answers}
                  setAnswer={setAnswer}
                  startAtZero
                />
              </div>
              <div>
                <strong>Maximum height</strong>
                <HeightFields
                  prefix="maxHeight"
                  answers={answers}
                  setAnswer={setAnswer}
                  startAtZero
                />
              </div>
            </div>
          </Question>
        </div>
      )}
    </div>,
    <div key="date-gender" className="ff-stack">
      <Question
        title={questionPrompt('dateGender')}
        hint="Select all that apply."
      >
        <Choices
          options={[
            'Women',
            'Men',
            'Non-binary people',
            'Self-described gender identities',
            'People of any gender identity',
            'Other',
          ]}
          value={answers.dateGender}
          onChange={(value) => setAnswer('dateGender', value)}
          multi
          exclusive="People of any gender identity"
          singleColumn
        />
      </Question>
      {(answerList(answers.dateGender) || []).includes('Other') && (
        <div className="ff-follow-up">
          <Question title={questionPrompt('dateGenderOther')}>
            <Input
              aria-label={questionPdfPrompt('dateGenderOther')}
              value={answerText(answers.dateGenderOther) || ''}
              onChange={(event) =>
                setAnswer('dateGenderOther', event.target.value)
              }
            />
          </Question>
        </div>
      )}
    </div>,
    <Question
      key="date-race"
      title={questionPrompt('dateRace')}
      hint="Select all that apply."
    >
      <Choices
        options={considerationRaceOptions}
        value={answers.dateRace}
        onChange={(value) => setAnswer('dateRace', value)}
        multi
        exclusive="People of any racial/ethnic group"
        singleColumn
      />
    </Question>,
    <Question
      key="date-religion"
      title={questionPrompt('dateReligion')}
      hint="Select all that apply."
    >
      <Choices
        options={considerationReligionOptions}
        value={answers.dateReligion}
        onChange={(value) => setAnswer('dateReligion', value)}
        multi
        exclusive="Any religion, spirituality, or worldview"
        twoColumn
      />
    </Question>,
    <div key="date-politics" className="ff-stack">
      <Question
        title={questionPrompt('datePolitics')}
        hint="Select all that apply."
      >
        <Choices
          options={considerationPoliticalOptions}
          value={answers.datePolitics}
          onChange={(value) => setAnswer('datePolitics', value)}
          multi
          exclusive={ANY_POLITICAL_OUTLOOK}
          singleColumn
        />
      </Question>
      {(answerList(answers.datePolitics) || []).includes('Other') && (
        <div className="ff-follow-up">
          <Question title={questionPrompt('datePoliticsOther')}>
            <Input
              aria-label={questionPdfPrompt('datePoliticsOther')}
              value={answerText(answers.datePoliticsOther) || ''}
              onChange={(event) =>
                setAnswer('datePoliticsOther', event.target.value)
              }
            />
          </Question>
        </div>
      )}
    </div>,
    <Question
      key="date-education"
      title={questionPrompt('dateEducation')}
      hint="Select all that apply."
    >
      <Choices
        options={[...educationOptions, 'Any education level']}
        value={answers.dateEducation}
        onChange={(value) => setAnswer('dateEducation', value)}
        multi
        exclusive="Any education level"
        singleColumn
      />
    </Question>,
    <Question key="date-children" title={questionPrompt('dateChildren')}>
      <Choices
        options={['Yes', 'No', 'Depends']}
        value={answers.dateChildren}
        onChange={(value) => setAnswer('dateChildren', value)}
      />
    </Question>,
    <Question key="partner-children" title={questionPrompt('partnerChildren')}>
      <Choices
        options={['Yes', 'No', 'No preference']}
        value={answers.partnerChildren}
        onChange={(value) => setAnswer('partnerChildren', value)}
      />
    </Question>,
    <Question
      key="date-alcohol"
      title={questionPrompt('dateAlcohol')}
      hint="Select all that apply."
    >
      <Choices
        options={[
          'Does not drink alcohol',
          'Occasionally drinks',
          'Social drinker',
          'Frequent drinker',
          'Any alcohol-use habit',
        ]}
        value={answers.dateAlcohol}
        onChange={(value) => setAnswer('dateAlcohol', value)}
        multi
        exclusive="Any alcohol-use habit"
        singleColumn
      />
    </Question>,
    <Question
      key="date-nicotine"
      title={questionPrompt('dateNicotine')}
      hint="Select all that apply."
    >
      <Choices
        options={[
          'Does not use nicotine',
          'Occasionally uses nicotine',
          'Regularly uses nicotine',
          'Vapes nicotine',
          'Cigarette smoker',
          'Cigar smoker',
          'Any nicotine-use habit',
        ]}
        value={answers.dateNicotine}
        onChange={(value) => setAnswer('dateNicotine', value)}
        multi
        exclusive="Any nicotine-use habit"
        singleColumn
      />
    </Question>,
    <Question
      key="date-cannabis"
      title={questionPrompt('dateCannabis')}
      hint="Select all that apply."
    >
      <Choices
        options={[
          'Does not use cannabis',
          'Occasionally uses cannabis',
          'Regularly uses cannabis',
          'Uses edibles',
          'Smokes cannabis',
          'Vapes cannabis',
          'Any cannabis-use habit',
        ]}
        value={answers.dateCannabis}
        onChange={(value) => setAnswer('dateCannabis', value)}
        multi
        exclusive="Any cannabis-use habit"
        singleColumn
      />
    </Question>,
    <Question
      key="date-exercise"
      title={questionPrompt('dateExercise')}
      hint="Select all that apply."
    >
      <Choices
        options={[
          'Rarely or never exercises',
          'Exercises 1–2 times per week',
          'Exercises 3–4 times per week',
          'Exercises 5+ times per week',
          'Competitive athlete',
          'Any exercise habit',
        ]}
        value={answers.dateExercise}
        onChange={(value) => setAnswer('dateExercise', value)}
        multi
        exclusive="Any exercise habit"
        singleColumn
      />
    </Question>,
    <Question
      key="date-pets"
      title={questionPrompt('datePets')}
      hint="Select all that apply."
    >
      <Choices
        options={[
          'No pets',
          'Dog owner',
          'Cat owner',
          'Bird owner',
          'Reptile owner',
          'Other pets',
          'Any pet ownership situation',
        ]}
        value={answers.datePets}
        onChange={(value) => setAnswer('datePets', value)}
        multi
        exclusive="Any pet ownership situation"
        singleColumn
      />
    </Question>,
  ];

  return screens[index];
}

export function StrengthsScreen({
  index,
  questionIndex = 0,
  answers,
  setAnswer,
}: {
  index: number;
  questionIndex?: number;
  answers: Answers;
  setAnswer: (key: string, value: AnswerValue) => void;
}) {
  if (index === 0)
    return (
      <section className="ff-strengths-frame ff-self-intro ff-module-intro">
        <header className="ff-about-heading ff-consideration-heading">
          <h2>{surveyModule(2)?.title}</h2>
          <p>People often express their strengths in different ways.</p>
          <p>
            The next questions explore both how you tend to move through the
            world and the qualities that feel most central to who you are.
            Choose the responses that feel most familiar.
          </p>
        </header>
      </section>
    );

  if (index === 1)
    return (
      <section className="ff-strengths-frame ff-strength-rating-screen">
        <fieldset className="ff-question ff-strength-comparison-question">
          <legend>How would you describe your usual tendencies?</legend>
          <p className="ff-question-description">
            Think about your usual behavior across everyday situations. For each
            pair, choose how strongly either description fits. You can choose
            Both equally, Neither describes me, or It depends on the situation.
            The questions about change and familiar experiences ask how often
            each statement describes you.
          </p>
          <div className="ff-strength-self-cards">
            {identityDimensions
              .slice(questionIndex, questionIndex + 1)
              .map((dimension) => {
                const answerKey = identityAnswerKey(dimension);

                const frequencyPrompt = identityFrequencyPrompt(dimension);

                const prompt =
                  frequencyPrompt ??
                  `Which feels more like you: ${dimension.first} or ${dimension.second}?`;

                const options = identityResponseOptions(dimension);

                return (
                  <fieldset
                    className="ff-strength-self-card"
                    key={dimension.key}
                  >
                    <legend>{prompt}</legend>
                    {!frequencyPrompt && (
                      <div className="ff-identity-profiles">
                        <article aria-label={dimension.first}>
                          <h3>{dimension.first}</h3>
                          <p>{dimension.firstDescription}</p>
                        </article>
                        <article aria-label={dimension.second}>
                          <h3>{dimension.second}</h3>
                          <p>{dimension.secondDescription}</p>
                        </article>
                      </div>
                    )}
                    {!frequencyPrompt && (
                      <TradeoffScale
                        value={answers[answerKey]}
                        onChange={(value) => setAnswer(answerKey, value)}
                        options={options.slice(0, 7)}
                        labels={[
                          'Definitely',
                          'Mostly',
                          'Slightly',
                          'Both equally',
                          'Slightly',
                          'Mostly',
                          'Definitely',
                        ]}
                        accessibleLabel={prompt}
                      />
                    )}
                    <RadioGroup
                      aria-label={prompt}
                      value={answerText(answers[answerKey])}
                      onValueChange={(value) => {
                        setAnswer(answerKey, value);
                      }}
                      className="ff-strength-self-options ff-identity-scale"
                    >
                      {(frequencyPrompt ? options : options.slice(7)).map(
                        (option, optionIndex) => {
                          const id = `${answerKey}-${optionIndex + 1}`;
                          const selected = answers[answerKey] === option;

                          return (
                            <label
                              htmlFor={id}
                              className={selected ? 'is-selected' : ''}
                              key={option}
                            >
                              <RadioGroupItem id={id} value={option} />
                              <span>{option}</span>
                            </label>
                          );
                        },
                      )}
                    </RadioGroup>
                  </fieldset>
                );
              })}
          </div>
        </fieldset>
      </section>
    );

  return (
    <Question
      title={questionPrompt('definingQualities')}
      description={questionDescription('definingQualities')}
      hint={`${(answerList(answers.definingQualities) || []).length} of 3 selected`}
    >
      <div className="ff-defining-quality-options">
        <Choices
          options={selfQualities}
          value={answers.definingQualities}
          onChange={(value) => setAnswer('definingQualities', value)}
          multi
          max={3}
          twoColumn
          cards
        />
      </div>
    </Question>
  );
}
