'use client';

import { useEffect, useRef } from 'react';
import { Choices, Question } from '@/components/friends-first/survey-controls';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  answerText,
  type Answers,
  type AnswerValue,
} from '@/lib/friends-first-answers';
import {
  feedbackQuestions,
  feedbackExamples,
  feedbackExampleKey,
} from '@/lib/friends-first-feedback';

export function SurveyFeedback({
  answers,
  setAnswer,
}: {
  answers: Answers;
  setAnswer: (key: string, value: AnswerValue) => void;
}) {
  const entries = feedbackExamples(answers);
  const entryKey = entries.map((entry) => entry.id).join('|');
  const pendingFocus = useRef<string | null>(null);
  useEffect(() => {
    if (pendingFocus.current) {
      document.getElementById(pendingFocus.current)?.focus();
      pendingFocus.current = null;
    }
  }, [entryKey]);

  return (
    <div className="ff-stack ff-feedback">
      <Question
        title="Did any question make one answer seem more socially acceptable or expected than another?"
        hint="Think about what seemed expected, separately from the answer that described you."
      >
        <Choices
          options={['Yes', 'No', 'Not sure']}
          value={answers.feedbackExpected}
          onChange={(value) => setAnswer('feedbackExpected', value)}
        />
      </Question>
      {answers.feedbackExpected === 'Yes' && (
        <>
          <output className="ff-visually-hidden" aria-live="polite">
            {entries.length} feedback examples
          </output>
          {entries.map((entry, index) => (
            <section
              key={entry.id}
              className="ff-question ff-feedback-fields"
              aria-labelledby={`ff-feedback-${entry.id}-heading`}
            >
              <h3 id={`ff-feedback-${entry.id}-heading`}>
                Example {index + 1}
              </h3>
              <label htmlFor={`ff-feedback-${entry.id}-question`}>
                Which question? (Optional)
              </label>
              <select
                id={`ff-feedback-${entry.id}-question`}
                value={entry.question}
                onChange={(event) =>
                  setAnswer(
                    feedbackExampleKey(entry.id, 'question'),
                    event.target.value,
                  )
                }
              >
                <option value="">Choose a question</option>
                {feedbackQuestions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <label htmlFor={`ff-feedback-${entry.id}-question-detail`}>
                Which specific question was it? (Optional)
              </label>
              <Textarea
                id={`ff-feedback-${entry.id}-question-detail`}
                rows={2}
                maxLength={500}
                value={entry.questionDetail}
                onChange={(event) =>
                  setAnswer(
                    feedbackExampleKey(entry.id, 'questionDetail'),
                    event.target.value,
                  )
                }
                placeholder="Add its wording or where you saw it."
              />
              <label htmlFor={`ff-feedback-${entry.id}-answer`}>
                Which answer seemed expected? (Optional)
              </label>
              <Textarea
                id={`ff-feedback-${entry.id}-answer`}
                rows={2}
                maxLength={2000}
                value={entry.answer}
                onChange={(event) =>
                  setAnswer(
                    feedbackExampleKey(entry.id, 'answer'),
                    event.target.value,
                  )
                }
              />
              <label htmlFor={`ff-feedback-${entry.id}-reason`}>
                What made it seem expected? (Optional)
              </label>
              <Textarea
                id={`ff-feedback-${entry.id}-reason`}
                rows={3}
                maxLength={2000}
                value={entry.reason}
                onChange={(event) =>
                  setAnswer(
                    feedbackExampleKey(entry.id, 'reason'),
                    event.target.value,
                  )
                }
              />
              <Button
                variant="outline"
                className="ff-feedback-remove"
                aria-label={`Remove example ${index + 1}`}
                onClick={() => {
                  const remaining = entries.filter(
                    (item) => item.id !== entry.id,
                  );

                  const next = remaining[index] ?? remaining[index - 1];
                  pendingFocus.current = next
                    ? `ff-feedback-${next.id}-question`
                    : 'ff-feedback-add';
                  setAnswer(
                    'feedbackEntries',
                    remaining.map((item) => item.id),
                  );
                }}
              >
                Remove example
              </Button>
            </section>
          ))}
          <Button
            id="ff-feedback-add"
            variant="outline"
            className="ff-feedback-add"
            onClick={() => {
              const id = crypto.randomUUID();
              pendingFocus.current = `ff-feedback-${id}-question`;
              setAnswer('feedbackEntries', [
                ...entries.map((entry) => entry.id),
                id,
              ]);
            }}
          >
            Add another question
          </Button>
        </>
      )}
      <div className="ff-question ff-feedback-fields">
        <label htmlFor="ff-feedback-notes">
          Was anything unclear, repetitive, or difficult to answer? (Optional)
        </label>
        <Textarea
          id="ff-feedback-notes"
          rows={3}
          maxLength={2000}
          value={answerText(answers.feedbackNotes)}
          onChange={(event) => setAnswer('feedbackNotes', event.target.value)}
        />
      </div>
    </div>
  );
}
