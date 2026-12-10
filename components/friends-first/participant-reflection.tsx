import type { Answers } from '@/lib/friends-first-answers';
import {
  participantReflection,
  reflectionContexts,
} from '@/lib/friends-first-reflection';

export function ParticipantReflection({ answers }: { answers: Answers }) {
  const { priorities, choices } = participantReflection(answers);

  return (
    <div className="ff-participant-reflection">
      <section aria-labelledby="reflection-priorities">
        <h3 id="reflection-priorities">What You Prioritized</h3>
        <p>{reflectionContexts.priorities}</p>
        <dl className="ff-reflection-priorities">
          {priorities.map((row) => (
            <div key={row.title}>
              <dt>{row.title}</dt>
              <dd>{row.text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="reflection-choices">
        <h3 id="reflection-choices">How You Chose</h3>
        <p>{reflectionContexts.choices}</p>
        {choices.highlights.map((row) => (
          <article key={row.title}>
            <h4>{row.title}</h4>
            <p>{row.text}</p>
          </article>
        ))}
        {choices.boundaries.length > 0 && (
          <div>
            <h4>Your Dating Preferences</h4>
            {choices.boundaries.map((row, index) => (
              <p key={index}>
                <strong>{row.title}</strong> {row.text}
              </p>
            ))}
          </div>
        )}
        {!!choices.reasons?.length && (
          <div>
            <h4>Reasons You Selected</h4>
            <p>
              These are the reasons you reported for Partners you did not
              consider.
            </p>
            <ul>
              {choices.reasons.map((row) => (
                <li key={row.title}>
                  <strong>{row.title}:</strong> {row.text}
                </li>
              ))}
            </ul>
          </div>
        )}
        {!choices.highlights.length && !choices.boundaries.length && (
          <p>Complete the Speed Dating comparisons to see your choices here.</p>
        )}
        {choices.highlights.length > 0 && (
          <p className="ff-reflection-context">
            These observations describe your choices in the comparisons shown.
            Each profile combined several characteristics.
          </p>
        )}
      </section>
    </div>
  );
}
