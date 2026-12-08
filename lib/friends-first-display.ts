const lowercaseTitleWords = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'from',
  'in',
  'nor',
  'not',
  'of',
  'on',
  'or',
  'the',
  'to',
  'with',
]);

export function titleCaseAnswerCard(label: string) {
  const wordPattern = /\p{L}[\p{L}\p{N}]*(?:['’]\p{L}[\p{L}\p{N}]*)*/gu;
  const words = [...label.matchAll(wordPattern)];
  let wordIndex = 0;

  return label.replace(wordPattern, (word, offset: number) => {
    const index = wordIndex++;
    const lowercase = word.toLocaleLowerCase();
    const followsPunctuation = /[:.!?]\s*$/.test(label.slice(0, offset));

    if (
      index > 0 &&
      index < words.length - 1 &&
      !followsPunctuation &&
      lowercaseTitleWords.has(lowercase)
    )
      return lowercase;

    return word[0].toLocaleUpperCase() + word.slice(1);
  });
}

export function orderSelectionsAsPresented(
  selected: readonly string[],
  options: readonly string[],
) {
  return [
    ...options.filter((option) => selected.includes(option)),
    ...selected.filter((value) => !options.includes(value)),
  ];
}
