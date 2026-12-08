'use client';

import { useMemo, useState } from 'react';
import {
  answerList,
  answerPoints,
  answerText,
  type Answers,
  type AnswerValue,
} from '@/lib/friends-first-answers';
import {
  speedPilot,
  speedConsidered,
  speedMeeting,
  speedKey,
  speedReasons,
  speedReasonOptions,
  speedReflection,
  profileSentence,
  speedProfile,
  type SpeedStage,
} from '@/lib/friends-first-speed-dating';

export function SpeedDating({
  answers,
  index,
  stage,
  intro = false,
  setAnswer,
}: {
  answers: Answers;
  index: number;
  stage: SpeedStage;
  intro?: boolean;
  setAnswer: (key: string, value: AnswerValue) => void;
}) {
  const pilot = useMemo(() => speedPilot(answers), [answers]);
  const trial = pilot.comparisons[index];
  const considered = speedConsidered(answers, index);
  const meeting = speedMeeting(answers, index);
  const [reasonTab, setReasonTab] = useState('A');

  const pick = (part: string, side: string) => {
    const list = part === 'consider' ? considered : meeting;
    setAnswer(
      speedKey(index, part),
      list?.includes(side)
        ? list.filter((s) => s !== side)
        : [...(list ?? []), side],
    );
  };

  const hint = (count: number) =>
    count === 3
      ? 'Select one, two, all three, or no one.'
      : 'Select one, both, or neither.';

  const profile = (side: string, part?: string) => {
    const p = speedProfile(trial, side);

    const selected = (part === 'consider' ? considered : meeting)?.includes(
      side,
    );

    return (
      <article
        className="ff-speed-profile"
        key={side}
        aria-label={`Partner ${side}`}
      >
        <h3>Partner {side}</h3>
        <p>{profileSentence(p)}</p>
        <ul>
          {p.traits.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
        {part && (
          <button
            type="button"
            className="ff-speed-choice ff-speed-profile-choice"
            aria-label={`${part === 'consider' ? 'Consider' : 'Meet'} Partner ${side}`}
            aria-pressed={!!selected}
            onClick={() => pick(part, side)}
          >
            {selected
              ? 'Selected'
              : `${part === 'consider' ? 'Consider' : 'Meet'} Partner ${side}`}
          </button>
        )}
      </article>
    );
  };

  const none = (part: string) => (
    <button
      type="button"
      className="ff-speed-choice ff-speed-none"
      aria-pressed={(part === 'consider' ? considered : meeting)?.length === 0}
      onClick={() => setAnswer(speedKey(index, part), [])}
    >
      {trial.partners.length === 3 ? 'No One' : 'Neither Partner'}
    </button>
  );

  if (intro)
    return (
      <section className="ff-strengths-frame ff-module-intro">
        <div className="ff-tradeoffs-copy">
          <h2>Speed Dating</h2>
          <p>
            You will meet two or three hypothetical potential partners at a
            time. Each person has qualities you may value. Some may fall outside
            the dating preferences you described.
          </p>
        </div>
      </section>
    );

  if (stage === 'reflection') {
    const result = speedReflection(answers);

    const points = Object.entries(answerPoints(answers.partnerPoints)).sort(
      (a, b) => b[1] - a[1],
    );

    const leading = points
      .filter(([, n]) => n > 0 && n >= (points[1]?.[1] ?? points[0]?.[1]))
      .map(([q]) => q);

    return (
      <section className="ff-strengths-frame ff-speed-reflection">
        <h3>Your Dating Reflection</h3>
        <p>
          These observations describe the choices you made in this exercise.
          Being open to getting to know someone and wanting to meet them can be
          different decisions.
        </p>
        {leading.length > 0 && (
          <section>
            <h4>Your Earlier Priorities</h4>
            <p>
              Your leading point allocations were {leading.join(', ')}.
              {answerText(answers.keep1) &&
                ` Your final retained quality was ${answerText(answers.keep1)}.`}
            </p>
          </section>
        )}
        {result.highlights.length > 0 && (
          <section>
            <h4>Qualities That Stood Out</h4>
            {result.highlights.map((r) => (
              <article key={r.title}>
                <h5>{r.title}</h5>
                <p>{r.text}</p>
              </article>
            ))}
            <p>
              The Partners also differed in another quality. These choices do
              not establish what caused your decision.
            </p>
          </section>
        )}
        {result.boundaries.length > 0 && (
          <section>
            <h4>Where You Made Room—and Where You Didn’t</h4>
            {result.boundaries.map((r, i) => (
              <article key={i}>
                <h5>{r.title}</h5>
                <p>{r.text}</p>
              </article>
            ))}
          </section>
        )}
        {!result.highlights.length && !result.boundaries.length && (
          <p>Your choices so far do not support a repeated observation.</p>
        )}
        {result.question && (
          <section>
            <h4>Something to Think About</h4>
            <p>{result.question}</p>
          </section>
        )}
        <details>
          <summary>What This Exercise Covered</summary>
          <p>
            The first twelve comparisons explore qualities. The final four are
            kept separate from quality observations and test up to two supplied
            boundaries. A single example is not a repeated pattern.
          </p>
          <ul>
            {pilot.coverage.map((r) => (
              <li key={r.category}>
                <strong>{r.category}:</strong> {r.selection}.{' '}
                {r.tested ? 'Tested in this session.' : r.reason + '.'}
              </li>
            ))}
          </ul>
          <p>No consistency score or personality label is assigned.</p>
        </details>
      </section>
    );
  }

  const rejected = speedReasons(answers, index, pilot);
  const side = rejected.includes(reasonTab) ? reasonTab : rejected[0];

  const currentReasons = side
    ? answerList(answers[speedKey(index, `reason${side}`)])
    : [];

  return (
    <section className="ff-strengths-frame ff-speed-screen ff-active-screen">
      <fieldset
        className={`ff-question${stage === 'consider' || (stage === 'meet' && considered?.length !== 1) ? ' ff-speed-has-instruction' : ''}`}
      >
        <legend className="ff-visually-hidden">
          {stage === 'consider'
            ? 'Which people would you be open to getting to know?'
            : stage === 'meet'
              ? considered?.length === 1
                ? 'Would you want to meet them?'
                : 'Which of these people would you want to meet?'
              : 'What ruled this person out for you?'}
        </legend>
        <h3>
          {stage === 'consider'
            ? 'Which people would you be open to getting to know?'
            : stage === 'meet'
              ? considered?.length === 1
                ? 'Would you want to meet them?'
                : 'Which of these people would you want to meet?'
              : 'What ruled this person out for you?'}
        </h3>
        {stage === 'consider' && (
          <>
            <p className="ff-hint">{hint(trial.partners.length)}</p>
            <div className="ff-speed-profiles">
              {trial.partners.map((s) => profile(s, 'consider'))}
            </div>
            {none('consider')}
          </>
        )}
        {stage === 'meet' &&
          (considered?.length === 1 ? (
            <>
              <div className="ff-speed-profiles">{profile(considered[0])}</div>
              <fieldset
                className="ff-speed-meeting"
                aria-label={`Meet Partner ${considered[0]}`}
              >
                {['Yes', 'No'].map((value) => (
                  <button
                    type="button"
                    className="ff-speed-choice"
                    aria-pressed={
                      meeting !== null &&
                      (value === 'Yes'
                        ? meeting.includes(considered[0])
                        : meeting.length === 0)
                    }
                    key={value}
                    onClick={() =>
                      setAnswer(
                        speedKey(index, 'meet'),
                        value === 'Yes' ? [considered[0]] : [],
                      )
                    }
                  >
                    {value}
                  </button>
                ))}
              </fieldset>
            </>
          ) : (
            <>
              <p className="ff-hint">{hint(considered?.length ?? 0)}</p>
              <div className="ff-speed-profiles">
                {considered?.map((s) => profile(s, 'meet'))}
              </div>
              {none('meet')}
            </>
          ))}
        {stage === 'reasons' && side && (
          <>
            {rejected.length > 1 && (
              <fieldset className="ff-speed-tabs" aria-label="Partner reasons">
                {rejected.map((s) => (
                  <button
                    type="button"
                    key={s}
                    aria-pressed={side === s}
                    onClick={() => setReasonTab(s)}
                  >
                    Partner {s}
                    {answerList(answers[speedKey(index, `reason${s}`)]).length
                      ? ' · Answered'
                      : ''}
                  </button>
                ))}
              </fieldset>
            )}
            {profile(side)}
            <p className="ff-hint">Select all that apply.</p>
            <fieldset
              className="ff-speed-reasons"
              aria-label={`Reasons for rejecting Partner ${side}`}
            >
              {speedReasonOptions(trial, side).map((reason) => (
                <button
                  type="button"
                  key={reason}
                  className="ff-speed-choice"
                  aria-pressed={currentReasons.includes(reason)}
                  disabled={
                    currentReasons.includes('Overall Combination') &&
                    reason !== 'Overall Combination'
                  }
                  onClick={() =>
                    setAnswer(
                      speedKey(index, `reason${side}`),
                      currentReasons.includes(reason)
                        ? currentReasons.filter((r) => r !== reason)
                        : reason === 'Overall Combination'
                          ? [reason]
                          : [
                              ...currentReasons.filter(
                                (r) => r !== 'Overall Combination',
                              ),
                              reason,
                            ],
                    )
                  }
                >
                  {reason}
                </button>
              ))}
            </fieldset>
          </>
        )}
      </fieldset>
    </section>
  );
}
