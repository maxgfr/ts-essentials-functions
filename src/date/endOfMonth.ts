/**
 * Returns a new Date set to the end of the month (last day, 23:59:59.999).
 *
 * @param date - The date
 * @returns A new Date at the end of the month
 *
 * @example
 * ```typescript
 * endOfMonth(new Date('2025-02-15T14:30:00')); // 2025-02-28T23:59:59.999
 * ```
 *
 * @throws {TypeError} When argument is not a valid Date
 */
export function endOfMonth(date: Date): Date {
  if (!(date instanceof Date) || isNaN(date.getTime())) {
    throw new TypeError('First argument must be a valid Date');
  }

  const result = new Date(date);
  // Day 0 of the next month is the last day of this one
  result.setMonth(result.getMonth() + 1, 0);
  result.setHours(23, 59, 59, 999);
  return result;
}
