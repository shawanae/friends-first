'use client';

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
      {reviewSurveyModules.map((module, sectionIndex) => (
        <section className="ff-review-section" key={module.id}>
          {onEdit ? (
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
          ) : (
            <h3>{module.title}</h3>
          )}
          <dl>
            {module.reviewRows
              .filter(({ key }) =>
                shouldIncludeFriendsFirstPdfResponse(key, answers),
              )
              .map(({ key, label }) => (
                <div key={key}>
                  <dt>{label}</dt>
                  <dd>{valueText(prepared[key])}</dd>
                </div>
              ))}
          </dl>
        </section>
      ))}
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
}: {
  options: ReturnType<typeof flexibilityDetails>;
  value?: AnswerValue;
  onChange: (value: string[]) => void;
}) {
  const selected = Array.isArray(value) ? value : [];
  const choices = ['None of these', ...options.map((item) => item.category)];

  const context = new Map<string, string>(
    options.map((item) => [item.category, item.response]),
  );

  return (
    <div className="ff-choice-grid ff-single-column ff-selection-cards ff-flexibility-choices">
      {choices.map((option) => {
        const active = selected.includes(option);
        const noneSelected = selected.includes('None of these');
        const disabled = noneSelected && option !== 'None of these';

        return (
          <label
            className={`ff-choice ${active ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`}
            key={option}
          >
            <Checkbox
              checked={active}
              disabled={disabled}
              onCheckedChange={() => {
                if (active)
                  return onChange(selected.filter((item) => item !== option));

                if (option === 'None of these') return onChange([option]);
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
              {option === 'None of these' && active && (
                <small>Select again to change your answer.</small>
              )}
              {context.has(option) && <small>{context.get(option)}</small>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export function FlexibilitySummary({ answers }: { answers: Answers }) {
  const summary = flexibilitySummary(answers);

  return (
    <div className="ff-flexibility-summary">
      {(['Firm', 'Strong', 'Flexible'] as const).map((classification) => (
        <section key={classification}>
          <h3>{classification}</h3>
          <p className="ff-flex-definition">
            {classification === 'Firm'
              ? 'I am unlikely or unwilling to compromise on these.'
              : classification === 'Strong'
                ? 'These matter to me, but exceptions are possible.'
                : 'I would be willing to overlook these if someone strongly matched what I wanted elsewhere.'}
          </p>
          <div className="ff-flexibility-summary-list">
            {summary
              .filter((item) => item.classification === classification)
              .map((item) => (
                <article key={item.category}>
                  <strong>{item.category}</strong>
                  <span>{item.response}</span>
                  {item.category === 'Age' &&
                    answers.flexMinAge &&
                    answers.flexMaxAge &&
                    item.classification !== 'Firm' && (
                      <small>
                        Widest range considered: {valueText(answers.flexMinAge)}{' '}
                        to {valueText(answers.flexMaxAge)} years
                      </small>
                    )}
                  {item.isUnrestricted && <small>No preference selected</small>}
                </article>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
