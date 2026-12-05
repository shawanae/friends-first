'use client';

import type { Answers } from '@/lib/friends-first-answers';
import {
  alignmentExplanation,
  alignmentMethod,
  alignmentResultText,
  alignmentTitle,
  alignmentSubtitle,
  alignmentContext,
  priorityAlignmentHighlights,
  calculatePriorityAlignment,
} from '@/lib/friends-first-alignment';

export function PriorityAlignment({
  answers,
  standalone = false,
}: {
  answers: Answers;
  standalone?: boolean;
}) {
  const result = calculatePriorityAlignment(answers);
  const highlights = priorityAlignmentHighlights(result);

  const comparable =
    result.status === 'scored' || result.status === 'similar-priorities';

  return (
    <section
      className="ff-priority-alignment"
      aria-labelledby="priority-alignment-title"
    >
      {!standalone && <h2 id="priority-alignment-title">{alignmentTitle}</h2>}
      {!standalone && (
        <p>
          <em>{alignmentSubtitle}</em>
        </p>
      )}
      <p
        className={
          result.status === 'scored' ? 'ff-alignment-score' : undefined
        }
      >
        {alignmentResultText(result)}
      </p>
      {result.status === 'scored' && (
        <>
          <h3>What your percentage means</h3>
          <p>{alignmentExplanation}</p>
        </>
      )}
      {comparable && (
        <>
          <h3>Qualities you consistently prioritized</h3>
          <p>
            These qualities received points close to your highest allocation and
            stayed among your final three essentials.
          </p>
          {highlights.consistentlyHigh.length > 0 ? (
            <ul className="ff-alignment-quality-list">
              {highlights.consistentlyHigh.map((row) => (
                <li key={row.trait}>
                  <strong>{row.trait}</strong>
                  <p>
                    {row.points} points ·{' '}
                    {row.depth === 3
                      ? 'Your final choice'
                      : 'Kept among your final three'}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              No qualities met both conditions. Your highest point allocations
              and final three essentials emphasized different qualities.
            </p>
          )}
          <div className="ff-alignment-insight">
            <h3>What stayed important</h3>
            <p>{highlights.stayed}</p>
          </div>
        </>
      )}
      <p>{alignmentContext}</p>
      <details>
        <summary>How this percentage is calculated</summary>
        <p>{alignmentMethod}</p>
        <p>
          Identity, Dating Pool answers, scenarios, and other modules do not
          contribute to this percentage. No pass or fail threshold is applied.
        </p>
        <p>
          Question version: {result.questionVersion || 'Unrecorded'}.
          Calculation: {result.algorithmVersion}.
        </p>
        {result.inferredVersion && (
          <p>
            These earlier saved answers matched the current response format.
            Their question version was inferred, rather than recorded when
            answered.
          </p>
        )}
      </details>
    </section>
  );
}
