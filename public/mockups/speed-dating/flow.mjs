export function answerStages(answer, partners = ['A', 'B']) {
  const people = answer.considered;

  return [
    'consider',
    ...(people?.length > 0 ? ['prefer'] : []),
    ...(Array.isArray(people) && people.length < partners.length
      ? ['reasons']
      : []),
  ];
}

export function singleMeetingAnswer(people, response) {
  if (
    !Array.isArray(people) ||
    people.length !== 1 ||
    !['Yes', 'No'].includes(response)
  )
    throw Error('Confirm a meeting only for the single selected Partner.');

  return response === 'Yes' ? people[0] : 'Neither';
}

export function meetingPeople(answer) {
  if (Array.isArray(answer.preference)) return answer.preference;
  if (answer.preference === 'Both') return ['A', 'B'];
  if (['A', 'B', 'C'].includes(answer.preference)) return [answer.preference];
  return answer.preference === 'Neither' ? [] : null;
}

export function meetingSummary(answer) {
  if (!answer.considered?.length) return 'Not asked';

  if (answer.preference === null || answer.preference === undefined)
    return 'Not answered';

  if (answer.considered.length === 1)
    return answer.preference === 'Neither'
      ? 'No'
      : answer.preference === answer.considered[0]
        ? `Yes — Partner ${answer.preference}`
        : 'Not answered';

  if (Array.isArray(answer.preference))
    return answer.preference.length
      ? answer.preference.map((s) => `Partner ${s}`).join(', ')
      : 'No one';
  return (
    {
      A: 'Partner A',
      B: 'Partner B',
      C: 'Partner C',
      Both: 'Both Partners',
      Neither: 'Neither Partner',
    }[answer.preference] ?? 'Not answered'
  );
}
