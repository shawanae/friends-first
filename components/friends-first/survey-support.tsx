'use client';

import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { type Answers, type AnswerValue } from '@/lib/friends-first-answers';
import { titleCaseAnswerCard } from '@/lib/friends-first-display';
import {
  flexibilityDetails,
  flexibilitySummary,
  valueText,
} from '@/lib/friends-first-flow';
import { shouldIncludeFriendsFirstPdfResponse } from '@/lib/friends-first-pdf';
import { prepareSummaryAnswers } from '@/lib/friends-first-review';
import { feedbackRows } from '@/lib/friends-first-feedback';
import { reviewSurveyModules } from '@/lib/friends-first-survey';

export function ReviewSummary({
  answers,
  printable = false,
  onEdit,
}: {
  answers: Answers;
  printable?: boolean;
  onEdit?: (sectionIndex: number) => void;
}) {
  const prepared = prepareSummaryAnswers(answers);

  return (
    <div className={printable ? 'ff-print-summary' : 'ff-review'}>
      {printable && (
        <div className="ff-print-title">
          <FriendsFirstLogo variant="print" />
          <p>
            Private response summary ·{' '}
            <span suppressHydrationWarning>
              {new Date().toLocaleDateString()}
            </span>
          </p>
        </div>
      )}
      {reviewSurveyModules.map((module, sectionIndex) => {
        const visibleRows = module.reviewRows.filter(({ key }) =>
          shouldIncludeFriendsFirstPdfResponse(key, answers),
        );

        const unanswered = visibleRows.filter(
          ({ key }) => valueText(prepared[key]) === 'Not answered',
        ).length;

        const answerList = (
          <dl>
            {visibleRows.map(({ key, label }) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{valueText(prepared[key])}</dd>
              </div>
            ))}
          </dl>
        );

        return (
          <section className="ff-review-section" key={module.id}>
            {onEdit ? (
              <>
                <div className="ff-review-section-heading">
                  <h3>{module.title}</h3>
                  <button
                    className="ff-review-edit"
                    type="button"
                    aria-label={`Edit ${module.title}`}
                    onClick={() => onEdit(sectionIndex)}
                  >
                    Edit
                  </button>
                </div>
                <p
                  className={`ff-review-status ${unanswered ? 'has-unanswered' : ''}`}
                >
                  {unanswered
                    ? `${unanswered} ${unanswered === 1 ? 'answer' : 'answers'} missing`
                    : `${visibleRows.length} ${visibleRows.length === 1 ? 'response' : 'responses'} recorded`}
                </p>
                <details className="ff-review-details">
                  <summary aria-label={`Review answers for ${module.title}`}>
                    View answers
                  </summary>
                  {answerList}
                </details>
              </>
            ) : (
              <>
                <h3>{module.title}</h3>
                {answerList}
              </>
            )}
          </section>
        );
      })}
      {feedbackRows(answers).length > 0 && (
        <section className="ff-review-section">
          <h3>Optional Survey Feedback</h3>
          <dl>
            {feedbackRows(answers).map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

export function FriendsFirstLogo({
  variant,
  className = '',
  heading = false,
}: {
  variant: 'hero' | 'compact' | 'card' | 'print';
  className?: string;
  heading?: boolean;
}) {
  const Wordmark = heading ? 'h1' : 'span';

  return (
    <div
      className={`ff-logo ff-logo--${variant} ${className}`.trim()}
      aria-label="Friends First"
    >
      <span className="ff-logo-arch" aria-hidden="true" />
      <Wordmark className="ff-logo-wordmark">
        <strong>Friends</strong> <span>First</span>
      </Wordmark>
    </div>
  );
}

export function FlexibilityChoices({
  options,
  value,
  onChange,
  ageFollowUp,
  ageRangeAnswered = false,
  requiredOption,
  requiredAnswer,
  revealAgeFollowUp = false,
}: {
  options: ReturnType<typeof flexibilityDetails>;
  value?: AnswerValue;
  onChange: (value: string[]) => void;
  ageFollowUp?: ReactNode;
  ageRangeAnswered?: boolean;
  requiredOption?: string;
  requiredAnswer?: string;
  revealAgeFollowUp?: boolean;
}) {
  const [ageRangeOpen, setAgeRangeOpen] = useState(ageRangeAnswered);
  const selected = Array.isArray(value) ? value : [];

  const choices = [
    ...(requiredOption ? [] : ['None of these']),
    ...options.map((item) => item.category),
  ];

  const context = new Map<string, string>(
    options.map((item) => [item.category, item.response]),
  );

  return (
    <div className="ff-choice-grid ff-single-column ff-selection-cards ff-flexibility-choices">
      {choices.map((option) => {
        const active = selected.includes(option);

        const noneSelected =
          choices.includes('None of these') &&
          selected.includes('None of these');

        const disabled = noneSelected && option !== 'None of these';
        const fullAnswer = context.get(option);
        const hasLongAnswer = fullAnswer && fullAnswer.length > 90;

        return (
          <div
            className={`ff-flexibility-choice ${active ? 'is-selected' : ''}`}
            key={option}
          >
            <label
              className={`ff-choice ${active ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`}
            >
              <Checkbox
                checked={active}
                disabled={disabled}
                onCheckedChange={() => {
                  if (active)
                    return onChange(selected.filter((item) => item !== option));

                  if (option === 'None of these') return onChange([option]);

                  if (option === 'Age' && ageFollowUp) setAgeRangeOpen(true);

                  onChange([
                    ...selected.filter((item) => item !== 'None of these'),
                    option,
                  ]);
                }}
              />
              <span className="ff-flexibility-option-copy">
                <strong>{titleCaseAnswerCard(option)}</strong>
                {active && (
                  <span className="ff-flexibility-selected">
                    <Check aria-hidden="true" /> Selected
                  </span>
                )}
                {option === requiredOption && !active && (
                  <small className="ff-flexibility-required">
                    Select this category to continue. You answered{' '}
                    {requiredAnswer} in Your Dating Pool.
                  </small>
                )}
                {option === 'None of these' && active && (
                  <small>Select again to change your answer.</small>
                )}
                {fullAnswer && (
                  <small
                    className={
                      hasLongAnswer ? 'ff-flexibility-preview' : undefined
                    }
                  >
                    {fullAnswer}
                  </small>
                )}
              </span>
            </label>
            {hasLongAnswer && (
              <details className="ff-flexibility-full-answer">
                <summary>View full {option.toLowerCase()} answer</summary>
                <p>{fullAnswer}</p>
              </details>
            )}
            {option === 'Age' && ageFollowUp && (
              <div className="ff-flexibility-age-entry">
                {revealAgeFollowUp ||
                ageRangeOpen ||
                ageRangeAnswered ||
                selected.includes('Age') ? (
                  ageFollowUp
                ) : (
                  <button
                    className="ff-flexibility-age-open"
                    type="button"
                    onClick={() => setAgeRangeOpen(true)}
                  >
                    Set widest age range <span>(required)</span>
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function FlexibilitySummary({
  answers,
  onEditFirm,
  onEditStrong,
}: {
  answers: Answers;
  onEditFirm: () => void;
  onEditStrong: () => void;
}) {
  const summary = flexibilitySummary(answers);

  const classifications = [
    {
      label: 'Firm',
      description: 'Unlikely or unwilling to compromise',
      onEdit: onEditFirm,
    },
    {
      label: 'Strong',
      description: 'Important, with room for exceptions',
      onEdit: onEditStrong,
    },
    {
      label: 'Flexible',
      description: 'Not selected as Firm or Strong',
      onEdit: undefined,
    },
  ] as const;

  return (
    <div className="ff-flexibility-summary">
      <header className="ff-flexibility-summary-heading">
        <span>Review your boundaries</span>
        <h3>How you classified your preferences</h3>
        <p>
          Firm and Strong show your selections. Other categories appear under
          Flexible when eligible. If you answered Depends about dating someone
          with existing children, that category is Flexible.
        </p>
      </header>
      {summary.some((item) => item.classification === 'Needs attention') && (
        <p className="ff-flexibility-summary-alert">
          Classify Existing Children as Firm or Strong before continuing.
          <button type="button" onClick={onEditStrong}>
            Change strong
          </button>
        </p>
      )}
      {classifications.map((classification) => {
        const items = summary.filter(
          (item) => item.classification === classification.label,
        );

        const includesAge = items.some((item) => item.category === 'Age');

        const includesChildren = items.some(
          (item) => item.category === 'Existing children',
        );

        return (
          <section
            className="ff-flexibility-summary-group"
            key={classification.label}
          >
            <div className="ff-flexibility-summary-group-heading">
              <div>
                <h4>{classification.label}</h4>
                <p>{classification.description}</p>
              </div>
              {classification.onEdit && (
                <button type="button" onClick={classification.onEdit}>
                  Change {classification.label.toLowerCase()}
                </button>
              )}
            </div>
            {items.length ? (
              <ul className="ff-flexibility-summary-categories">
                {items.map((item) => (
                  <li key={item.category}>{item.category}</li>
                ))}
              </ul>
            ) : (
              <p className="ff-flexibility-summary-empty">None selected</p>
            )}
            {(includesAge || includesChildren) && (
              <dl className="ff-flexibility-summary-key-facts">
                {includesAge && (
                  <div>
                    <dt>Dating Pool age range</dt>
                    <dd>
                      {valueText(answers.minAge)} to {valueText(answers.maxAge)}{' '}
                      years
                    </dd>
                  </div>
                )}
                {includesAge &&
                  classification.label !== 'Firm' &&
                  answers.flexMinAge &&
                  answers.flexMaxAge && (
                    <div>
                      <dt>Widest age range considered</dt>
                      <dd>
                        {valueText(answers.flexMinAge)} to{' '}
                        {valueText(answers.flexMaxAge)} years
                      </dd>
                    </div>
                  )}
                {includesChildren && (
                  <div>
                    <dt>Would date someone with children</dt>
                    <dd>{valueText(answers.dateChildren)}</dd>
                  </div>
                )}
              </dl>
            )}
            {items.length > 0 && (
              <details className="ff-flexibility-summary-details">
                <summary>View your Dating Pool answers</summary>
                <dl>
                  {items.map((item) => (
                    <div key={item.category}>
                      <dt>{item.category}</dt>
                      <dd>{item.response}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
          </section>
        );
      })}
    </div>
  );
}
