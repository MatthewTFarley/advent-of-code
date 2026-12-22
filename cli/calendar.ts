export const FIRST_YEAR = 2015;

/** Puzzles unlock at midnight in New York, which is 05:00 UTC in December. */
const unlock = (year: number, day: number) => Date.UTC(year, 11, day, 5);

export const isUnlocked = (year: number, day: number, now = Date.now()) =>
  now >= unlock(year, day);

export function latestYear(now = Date.now()): number {
  const year = new Date(now).getUTCFullYear();
  return isUnlocked(year, 1, now) ? year : year - 1;
}

/** Events had 25 days until 2025, and 12 since. */
export const lastDay = (year: number) => (year < 2025 ? 25 : 12);

export const daysOf = (year: number) =>
  Array.from({ length: lastDay(year) }, (_, index) => index + 1);

export const years = (now = Date.now()) =>
  Array.from(
    { length: latestYear(now) - FIRST_YEAR + 1 },
    (_, index) => FIRST_YEAR + index,
  );
