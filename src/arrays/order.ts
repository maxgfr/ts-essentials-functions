/**
 * Reorders an array based on a provided index mapping.
 *
 * @template T - The element type
 * @param a - The array to reorder
 * @param r - For each position of the result, the index to take in `a`,
 *   counted without its falsy values. A missing index takes the one of `r[0]`
 * @returns A new reordered array (does not mutate input)
 *
 * @example
 * ```typescript
 * orderArraySame(['a', 'b', 'c'], [2, 0, 1]); // ['c', 'a', 'b']
 * ```
 *
 * @remarks
 * - Does not mutate the input arrays
 * - Filters falsy values before reordering: the indices refer to the array
 *   that is left, and the result has its length
 */
export function orderArraySame<T>(a: T[], r: number[]): T[] {
  const result = a.filter(Boolean);
  return result.map((_, i) => result[r[i] ?? r[0]]);
}
