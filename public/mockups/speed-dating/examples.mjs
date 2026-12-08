// Fictional inputs only. Missing answers and exception classifications are never inferred.
export const examples = {
  heightNicotine: {
    label: 'Height & Nicotine',
    preferences: [
      { category: 'Age', range: { min: 27, max: 34 } },
      { category: 'Height', range: { min: 69, max: 76 }, exception: 'No' },
      {
        category: 'Education',
        inside: ['bachelor’s degree', 'master’s degree'],
      },
      {
        category: 'Nicotine',
        inside: ['Does not use nicotine'],
        outside: ['Occasionally uses nicotine'],
        exception: 'Maybe',
      },
    ],
  },
  educationReligion: {
    label: 'Education & Worldview',
    preferences: [
      { category: 'Age', range: { min: 26, max: 35 } },
      { category: 'Height', unrestricted: true },
      {
        category: 'Education',
        inside: ['bachelor’s degree', 'master’s degree'],
        outside: ['high school diploma'],
        exception: 'No',
      },
      {
        category: 'Religion/Worldview',
        inside: ['Christian'],
        outside: ['Agnostic', 'Buddhist'],
        exception: 'Yes',
      },
      { category: 'Pets', unrestricted: true },
    ],
  },
  agePets: {
    label: 'Age & Pets',
    preferences: [
      { category: 'Age', range: { min: 27, max: 31 }, exception: 'No' },
      { category: 'Height', range: { min: 66, max: 76 } },
      { category: 'Education', inside: ['master’s degree'] },
      {
        category: 'Pets',
        inside: ['No pets'],
        outside: ['Cat owner', 'Dog owner'],
        exception: 'Maybe',
      },
    ],
  },
  noBoundaries: {
    label: 'No Restricted Preferences',
    preferences: [
      {
        category: 'Age',
        range: { min: 20, max: 100 },
        exception: 'Yes',
        wideMin: 20,
        wideMax: 100,
      },
      { category: 'Height', unrestricted: true },
      { category: 'Education', unrestricted: true },
      { category: 'Nicotine', unrestricted: true },
    ],
  },
};
