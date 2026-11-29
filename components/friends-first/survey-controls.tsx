'use client';

import {
  createContext,
  useContext,
  useId,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { Check, Info, Minus, Plus } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  answerText,
  isText,
  type Answers,
  type AnswerValue,
  type Points,
} from '@/lib/friends-first-answers';
import {
  AMERICAN_INDIAN_DESCRIPTION,
  AMERICAN_INDIAN_LABEL,
} from '@/lib/friends-first-survey';

const responseScale = [
  'Definitely Partner A',
  'Probably Partner A',
  'Slightly Prefer Partner A',
  'Equal Preference',
  'Slightly Prefer Partner B',
  'Probably Partner B',
  'Definitely Partner B',
];

const responseScaleLabels = [
  'Definitely',
  'Probably',
  'Slightly',
  'Equal preference',
  'Slightly',
  'Probably',
  'Definitely',
];

export function Question({
  title,
  description,
  descriptionId,
  hint,
  children,
}: {
  title: string;
  description?: ReactNode;
  descriptionId?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <fieldset
      className={`ff-question${description && hint ? ' ff-question-with-count-instruction' : ''}`}
    >
      <legend>{title}</legend>
      {description && (
        <div id={descriptionId} className="ff-question-description">
          {description}
        </div>
      )}
      {hint && <p className="ff-hint">{hint}</p>}
      <div className="ff-options">{children}</div>
    </fieldset>
  );
}

export function NumberInput(props: ComponentProps<typeof Input>) {
  return (
    <Input
      {...props}
      type="number"
      onWheel={(event) => {
        props.onWheel?.(event);

        if (!event.defaultPrevented) event.currentTarget.blur();
      }}
    />
  );
}

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- The focusable tooltip is inline inside an option label. */
function OptionLabel({ option }: { option: string }) {
  if (option !== AMERICAN_INDIAN_LABEL) return <span>{option}</span>;

  return (
    <span className="ff-option-copy">
      <span>{option}</span>
      <span
        className="ff-tooltip-trigger"
        role="button"
        tabIndex={0}
        aria-label={`${option}: ${AMERICAN_INDIAN_DESCRIPTION}`}
      >
        <Info aria-hidden="true" />
        <span className="ff-tooltip-bubble" role="tooltip">
          {AMERICAN_INDIAN_DESCRIPTION}
        </span>
      </span>
    </span>
  );
}
/* oxlint-enable jsx-a11y/prefer-tag-over-role */

export const AutoAdvanceContext = createContext<
  ((value: string) => void) | null
>(null);

export function Choices({
  options,
  value,
  onChange,
  multi = false,
  max,
  exclusive,
  singleColumn = false,
  twoColumn = false,
  cards = false,
}: {
  options: readonly string[];
  value?: AnswerValue;
  onChange: (value: string | string[]) => void;
  multi?: boolean;
  max?: number;
  exclusive?: string;
  singleColumn?: boolean;
  twoColumn?: boolean;
  cards?: boolean;
}) {
  const autoAdvance = useContext(AutoAdvanceContext);
  const idPrefix = useId();
  const selected = Array.isArray(value) ? value : [];
  const exclusiveSelected = Boolean(exclusive && selected.includes(exclusive));

  const isYesNo =
    !multi &&
    options.length === 2 &&
    options.includes('Yes') &&
    options.includes('No');

  const layoutClass = `ff-choice-grid ${singleColumn ? 'ff-single-column' : ''} ${twoColumn ? 'ff-two-column' : ''} ${isYesNo ? 'ff-yes-no' : ''} ${cards ? 'ff-selection-cards' : ''}`;

  if (multi)
    return (
      <div className={layoutClass}>
        {options.map((option, index) => {
          const active = selected.includes(option);
          const disabled = exclusiveSelected && option !== exclusive;

          return (
            <label
              htmlFor={`${idPrefix}-${index}`}
              className={`ff-choice ${active ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`}
              key={option}
            >
              <Checkbox
                id={`${idPrefix}-${index}`}
                checked={active}
                disabled={disabled}
                onCheckedChange={() => {
                  if (active)
                    return onChange(selected.filter((item) => item !== option));

                  if (exclusive && option === exclusive)
                    return onChange([option]);

                  const withoutExclusive = exclusive
                    ? selected.filter((item) => item !== exclusive)
                    : selected;

                  if (max && withoutExclusive.length >= max) return;
                  onChange([...withoutExclusive, option]);
                }}
              />
              <OptionLabel option={option} />
            </label>
          );
        })}
      </div>
    );

  return (
    <RadioGroup
      value={answerText(value)}
      onValueChange={(nextValue) => {
        onChange(nextValue);
        autoAdvance?.(nextValue);
      }}
      className={layoutClass}
    >
      {options.map((option, index) => (
        <label
          htmlFor={`${idPrefix}-${index}`}
          className={`ff-choice ${value === option ? 'is-selected' : ''}`}
          key={option}
        >
          <RadioGroupItem id={`${idPrefix}-${index}`} value={option} />
          <OptionLabel option={option} />
        </label>
      ))}
    </RadioGroup>
  );
}

export function TradeoffScale({
  value,
  onChange,
}: {
  value?: AnswerValue;
  onChange: (value: string) => void;
}) {
  const selectedIndex = isText(value) ? responseScale.indexOf(value) : -1;
  const sliderValue = selectedIndex >= 0 ? selectedIndex : 3;

  return (
    <fieldset className="ff-tradeoff-response">
      <legend className="ff-visually-hidden">
        Choose the response that most closely reflects what you would do.
      </legend>
      <div className="ff-slider-control">
        <div className="ff-slider-wrap">
          <div className="ff-slider-dots" aria-hidden="true">
            {responseScale.map((option, index) => (
              <span
                className={selectedIndex === index ? 'is-selected' : ''}
                key={option}
              />
            ))}
          </div>
          <input
            className={`ff-decision-slider ${selectedIndex >= 0 ? 'has-value' : ''}`}
            type="range"
            min="0"
            max="6"
            step="1"
            value={sliderValue}
            aria-label="Partner preference"
            aria-valuetext={
              selectedIndex >= 0
                ? responseScale[selectedIndex]
                : 'No choice selected'
            }
            onChange={(event) =>
              onChange(responseScale[Number(event.currentTarget.value)])
            }
          />
        </div>
        <div className="ff-slider-labels">
          {responseScale.map((option, index) => (
            <button
              type="button"
              className={selectedIndex === index ? 'is-selected' : ''}
              key={option}
              onClick={() => onChange(option)}
            >
              <span className="ff-slider-label-short">
                {responseScaleLabels[index]}
              </span>
              <span className="ff-slider-label-full">{option}</span>
            </button>
          ))}
        </div>
      </div>
    </fieldset>
  );
}

export function HeightFields({
  prefix,
  answers,
  setAnswer,
  startAtZero = false,
  disabled = false,
}: {
  prefix: string;
  answers: Answers;
  setAnswer: (key: string, value: AnswerValue) => void;
  startAtZero?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="ff-inline-fields">
      <label htmlFor={`${prefix}-feet`}>
        <span>Feet</span>
        <NumberInput
          id={`${prefix}-feet`}
          type="number"
          min="3"
          max="8"
          inputMode="numeric"
          disabled={disabled}
          value={answerText(answers[`${prefix}Feet`])}
          onChange={(event) => setAnswer(`${prefix}Feet`, event.target.value)}
          placeholder={startAtZero ? '0' : undefined}
        />
      </label>
      <label htmlFor={`${prefix}-inches`}>
        <span>Inches</span>
        <NumberInput
          id={`${prefix}-inches`}
          type="number"
          min="0"
          max="11"
          inputMode="numeric"
          disabled={disabled}
          value={answerText(answers[`${prefix}Inches`])}
          onChange={(event) => setAnswer(`${prefix}Inches`, event.target.value)}
          placeholder={startAtZero ? '0' : undefined}
        />
      </label>
    </div>
  );
}

export function Allocator({
  items,
  value,
  onChange,
  cardLayout = false,
  compact = false,
}: {
  items: string[];
  value: Points;
  onChange: (value: Points) => void;
  cardLayout?: boolean;
  compact?: boolean;
}) {
  const total = items.reduce((sum, item) => sum + (value[item] ?? 0), 0);

  const changeItem = (item: string, change: number) => {
    const next = { ...value };
    const current = next[item] ?? 0;
    const maximum = 100 - (total - current);
    const nextValue = Math.max(0, Math.min(maximum, current + change));

    if (nextValue === 0) delete next[item];
    else next[item] = nextValue;
    onChange(next);
  };

  const setItemPoints = (item: string, input: string) => {
    const next = { ...value };

    if (input === '') {
      delete next[item];
      onChange(next);

      return;
    }

    const amount = Number(input);

    if (!Number.isInteger(amount) || amount < 0) return;

    const maximum = Math.max(0, 100 - (total - (value[item] ?? 0)));
    const nextValue = Math.min(maximum, amount);

    if (nextValue === 0) delete next[item];
    else next[item] = nextValue;
    onChange(next);
  };

  return (
    <div
      className={`ff-allocator ${cardLayout ? 'ff-allocator-cards' : ''} ${compact ? 'ff-allocator-compact' : ''}`}
    >
      <div
        className={`ff-points ${total === 100 ? 'is-complete' : total > 100 ? 'is-over' : ''}`}
        aria-live="polite"
      >
        {compact && (
          <span
            className="ff-points-fill"
            style={{ width: `${Math.min(100, total)}%` }}
            aria-hidden="true"
          />
        )}
        <strong>
          {total === 100 && <Check aria-hidden="true" />}
          {total}/100 points allocated · {Math.max(0, 100 - total)} points
          remaining
        </strong>
      </div>
      {compact && total === 100 && (
        <p className="ff-allocation-hint">
          To change your allocation, remove points from one quality before
          adding them to another.
        </p>
      )}
      {items.map((item) => (
        <div className="ff-trait" key={item}>
          <span className="ff-trait-name">{item}</span>
          <div className="ff-point-controls">
            <button
              type="button"
              aria-label={`Remove one point from ${item}`}
              onClick={() => changeItem(item, -1)}
              disabled={(value[item] ?? 0) === 0}
            >
              <Minus aria-hidden="true" />
            </button>
            <NumberInput
              aria-label={`${item} points`}
              className="ff-point-value"
              inputMode="numeric"
              min={0}
              max={Math.max(0, 100 - (total - (value[item] ?? 0)))}
              step={1}
              placeholder="0"
              value={value[item] ?? ''}
              onChange={(event) => setItemPoints(item, event.target.value)}
            />
            <button
              type="button"
              aria-label={`Add one point to ${item}`}
              onClick={() => changeItem(item, 1)}
              disabled={total >= 100}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
