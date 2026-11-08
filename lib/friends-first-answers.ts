export type Points = Record<string, number>;

export type AnswerValue = string | string[] | Points;

export type Answers = Record<string, AnswerValue>;

export function isText(value: AnswerValue | undefined): value is string {
  return typeof value === 'string';
}

function isUnknownText(value: unknown): value is string {
  return typeof value === 'string';
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function answerText(value: AnswerValue | undefined): string {
  return isText(value) ? value : '';
}

export function answerList(value: AnswerValue | undefined): string[] {
  return Array.isArray(value) ? value : [];
}

export function answerPoints(value: AnswerValue | undefined): Points {
  return value && !isText(value) && !Array.isArray(value) ? value : {};
}

export function isAnswerValue(value: unknown): value is AnswerValue {
  if (isUnknownText(value)) return true;

  if (Array.isArray(value)) return value.every(isUnknownText);

  return (
    typeof value === 'object' &&
    value !== null &&
    Object.values(value).every(isFiniteNumber)
  );
}

export function isAnswers(value: unknown): value is Answers {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(isAnswerValue)
  );
}
