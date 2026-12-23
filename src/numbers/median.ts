import { average } from './average';

/**
 * Calculates the median of an array of numbers.
 *
 * @param numbers - The array of numbers
 * @returns The middle value, or the average of the two middle values
 *
 * @example
 * ```typescript
 * median([3, 1, 2]); // 2
 * median([1, 2, 3, 10]); // 2.5
 * ```
 *
 * @throws {TypeError} When argument is not an array of numbers
 * @throws {RangeError} When the array is empty
 */
export function median(numbers: number[]): number {
  if (!Array.isArray(numbers)) {
    throw new TypeError('Argument must be an array');
  }
  if (numbers.length === 0) {
    throw new RangeError('Array must not be empty');
  }

  for (const n of numbers) {
    if (typeof n !== 'number' || isNaN(n)) {
      throw new TypeError('All elements must be valid numbers');
    }
  }

  const sorted = [...numbers].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 1
    ? sorted[middle]
    : average([sorted[middle - 1], sorted[middle]]);
}
