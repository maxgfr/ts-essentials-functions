/**
 * Creates the date whose UTC fields have the given values.
 *
 * Unlike Date.UTC, it does not read the years 0 to 99 as 1900 to 1999.
 */
export const asUtc = (
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  millisecond = 0,
): Date => {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  date.setUTCHours(hour, minute, second, millisecond);
  return date;
};
