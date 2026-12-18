// Choices for the birth month and year pickers. Keep them neutral: every year
// is listed, nothing is preselected, and no text mentions an age.
export const BIRTH_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
].map((name, i) => ({ value: String(i + 1), name }));

/** Messages by field for someone entering another person's birth date. */
export const BIRTH_DATE_PROBLEMS = {
  birthMonth: 'Enter the student’s birth month.',
  birthYear: 'Enter a valid birth year for the student.',
};

const OLDEST = 120; // the server accepts birth years up to this many years ago

/** This year back to the oldest accepted year. */
export const birthYears = () => {
  const thisYear = new Date().getFullYear();
  return Array.from({ length: OLDEST + 1 }, (_, i) => String(thisYear - i));
};
