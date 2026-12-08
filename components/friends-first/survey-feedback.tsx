'use client';

import { Choices, Question } from '@/components/friends-first/survey-controls';
import { Textarea } from '@/components/ui/textarea';
import {
  answerText,
  type Answers,
  type AnswerValue,
} from '@/lib/friends-first-answers';
import { feedbackQuestions } from '@/lib/friends-first-feedback';

export function SurveyFeedback({
  answers,
  setAnswer,
}: {
  answers: Answers;
  setAnswer: (key: string, value: AnswerValue) => void;
}) {
  return (
    <div className="ff-stack ff-feedback">
      <p className="ff-feedback-note">
        All feedback is optional. It stays on this device and is included in
        your response PDF. Nothing is sent automatically.
      </p>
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
        <div className="ff-question ff-feedback-fields">
          <label htmlFor="ff-feedback-question">
            Which question? (Optional)
          </label>
          <select
            id="ff-feedback-question"
            value={answerText(answers.feedbackQuestion)}
            onChange={(event) =>
              setAnswer('feedbackQuestion', event.target.value)
            }
          >
            <option value="">Choose a question</option>
            {feedbackQuestions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <label htmlFor="ff-feedback-answer">
            Which answer seemed expected? (Optional)
          </label>
          <Textarea
            id="ff-feedback-answer"
            rows={2}
            maxLength={2000}
            value={answerText(answers.feedbackAnswer)}
            onChange={(event) =>
              setAnswer('feedbackAnswer', event.target.value)
            }
          />
          <label htmlFor="ff-feedback-reason">
            What made it seem expected? (Optional)
          </label>
          <Textarea
            id="ff-feedback-reason"
            rows={3}
            maxLength={2000}
            value={answerText(answers.feedbackReason)}
            onChange={(event) =>
              setAnswer('feedbackReason', event.target.value)
            }
          />
        </div>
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
